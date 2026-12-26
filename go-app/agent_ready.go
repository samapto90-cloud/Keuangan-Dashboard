package main

import (
	"encoding/json"
	"io"
	"net/http"
	"strings"
)

const (
	siteOrigin     = "https://sakubijak.com"
	siteName       = "Sakubijak SIPKEU"
	orgName        = "Dinas Pendidikan Kota Batam"
	orgEmail       = "disdik@batam.go.id"
	orgPhone       = "+62-778-322569"
	orgPhoneAlt    = "+62-778-326189"
	orgStreet      = "Jl. Pramuka, Komp. Perkantoran Sekupang"
	orgCity        = "Batam"
	orgRegion      = "Kepulauan Riau"
	orgCountry     = "ID"
	mcpEndpoint    = siteOrigin + "/mcp"
	mcpServerName  = "sakubijak-sipkeu"
	mcpServerTitle = "Sakubijak SIPKEU MCP"
	mcpVersion     = "1.0.0"
)

var publicPages = []struct {
	Path  string
	Title string
}{
	{"/", "Beranda Sakubijak SIPKEU"},
	{"/tentang", "Tentang Sakubijak"},
	{"/kontak", "Kontak"},
	{"/syarat", "Syarat penggunaan"},
	{"/privasi", "Kebijakan privasi"},
}

func registerAgentReady(mux *http.ServeMux) {
	mux.HandleFunc("/robots.txt", serveRobotsTxt)
	mux.HandleFunc("/sitemap.xml", serveSitemapXML)
	mux.HandleFunc("/llms.txt", serveLlmsTxt)
	mux.HandleFunc("/index.md", serveHomeMarkdown)
	mux.HandleFunc("/tentang", serveAboutPage)
	mux.HandleFunc("/kontak", serveContactPage)
	mux.HandleFunc("/syarat", serveTermsPage)
	mux.HandleFunc("/privasi", servePrivacyPage)
	mux.HandleFunc("/.well-known/mcp/server-card.json", serveMCPServerCard)
	mux.HandleFunc("/.well-known/mcp.json", serveMCPServerCard)
	mux.HandleFunc("/mcp", serveMCP)
	mux.HandleFunc("/assets/sipkeu.css", serveSipkeuCSS)
	mux.HandleFunc("/assets/sipkeu.js", serveSipkeuJS)
}

func serveRobotsTxt(w http.ResponseWriter, r *http.Request) {
	writeDiscovery(w, r, "text/plain; charset=utf-8", robotsTxtBody)
}

func serveSitemapXML(w http.ResponseWriter, r *http.Request) {
	writeDiscovery(w, r, "application/xml; charset=utf-8", sitemapXMLBody)
}

func serveLlmsTxt(w http.ResponseWriter, r *http.Request) {
	writeDiscovery(w, r, "text/plain; charset=utf-8", llmsTxtBody)
}

func serveHomeMarkdown(w http.ResponseWriter, r *http.Request) {
	writeDiscovery(w, r, "text/markdown; charset=utf-8", homeMarkdownBody)
}

func serveAboutPage(w http.ResponseWriter, r *http.Request) {
	servePublicHTML(w, r, "Tentang Sakubijak", "/tentang", aboutPageBody)
}

func serveContactPage(w http.ResponseWriter, r *http.Request) {
	servePublicHTML(w, r, "Kontak", "/kontak", contactPageBody)
}

func serveTermsPage(w http.ResponseWriter, r *http.Request) {
	servePublicHTML(w, r, "Syarat penggunaan", "/syarat", termsPageBody)
}

func servePrivacyPage(w http.ResponseWriter, r *http.Request) {
	servePublicHTML(w, r, "Kebijakan privasi", "/privasi", privacyPageBody)
}

func writeDiscovery(w http.ResponseWriter, r *http.Request, contentType, body string) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
		return
	}
	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Cache-Control", "public, max-age=300")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	if r.Method == http.MethodHead {
		w.WriteHeader(http.StatusOK)
		return
	}
	_, _ = io.WriteString(w, body)
}

func servePublicHTML(w http.ResponseWriter, r *http.Request, title, path, body string) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
		return
	}
	if prefersMarkdown(r) {
		writeDiscovery(w, r, "text/markdown; charset=utf-8", publicMarkdown(title, path, body))
		return
	}
	html := publicPageHTML(title, path, body)
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-cache")
	setAgentLinkHeaders(w)
	if r.Method == http.MethodHead {
		w.WriteHeader(http.StatusOK)
		return
	}
	_, _ = io.WriteString(w, html)
}

func serveNotFound(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("Cache-Control", "no-store")
	w.WriteHeader(http.StatusNotFound)
	if r.Method == http.MethodHead {
		return
	}
	_, _ = io.WriteString(w, notFoundHTML)
}

func prefersMarkdown(r *http.Request) bool {
	accept := strings.ToLower(r.Header.Get("Accept"))
	if !strings.Contains(accept, "text/markdown") {
		return false
	}
	md := strings.Index(accept, "text/markdown")
	html := strings.Index(accept, "text/html")
	return html == -1 || md < html
}

func setAgentLinkHeaders(w http.ResponseWriter) {
	w.Header().Add("Link", `</llms.txt>; rel="llms-txt"; type="text/plain"`)
	w.Header().Add("Link", `</index.md>; rel="alternate"; type="text/markdown"`)
	w.Header().Add("Link", `</sitemap.xml>; rel="sitemap"; type="application/xml"`)
	w.Header().Add("Link", `</.well-known/mcp/server-card.json>; rel="mcp-server-card"; type="application/json"`)
	w.Header().Add("Vary", "Accept")
}

func serveMCPServerCard(w http.ResponseWriter, r *http.Request) {
	if r.Method == http.MethodOptions {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, HEAD, OPTIONS")
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
		return
	}
	card := mcpServerCard()
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Cache-Control", "public, max-age=300")
	if r.Method == http.MethodHead {
		w.WriteHeader(http.StatusOK)
		return
	}
	enc := json.NewEncoder(w)
	enc.SetEscapeHTML(false)
	_ = enc.Encode(card)
}

func mcpServerCard() map[string]any {
	return map[string]any{
		"$schema":         "https://static.modelcontextprotocol.io/schemas/mcp-server-card/v1.json",
		"version":         "1.0",
		"protocolVersion": "2025-06-18",
		"name":            mcpServerName,
		"serverInfo": map[string]any{
			"name":    mcpServerName,
			"title":   mcpServerTitle,
			"version": mcpVersion,
		},
		"description": "Server MCP publik Sakubijak SIPKEU. Menyediakan informasi situs, daftar halaman publik, dan kontak resmi. Data keuangan operasional tidak diekspos.",
		"endpoint":    mcpEndpoint,
		"transport": map[string]any{
			"type":     "streamable-http",
			"endpoint": mcpEndpoint,
		},
		"transports": []map[string]any{
			{"type": "streamable-http", "endpoint": mcpEndpoint},
		},
		"capabilities": map[string]any{
			"tools": map[string]any{"listChanged": false},
		},
		"authentication": map[string]any{
			"required": false,
		},
		"tools": []string{"get_site_info", "list_public_pages", "get_contact"},
	}
}

type mcpRequest struct {
	JSONRPC string          `json:"jsonrpc"`
	ID      any             `json:"id"`
	Method  string          `json:"method"`
	Params  json.RawMessage `json:"params"`
}

func serveMCP(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Access-Control-Allow-Origin", "*")
	w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Accept, MCP-Protocol-Version")
	w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
	if r.Method == http.MethodOptions {
		w.WriteHeader(http.StatusNoContent)
		return
	}
	if r.Method == http.MethodGet {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"name":     mcpServerName,
			"version":  mcpVersion,
			"endpoint": mcpEndpoint,
			"tools":    []string{"get_site_info", "list_public_pages", "get_contact"},
		})
		return
	}
	if r.Method != http.MethodPost {
		http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
		return
	}
	var req mcpRequest
	if err := json.NewDecoder(io.LimitReader(r.Body, 1<<20)).Decode(&req); err != nil {
		writeMCPError(w, nil, -32700, "Parse error")
		return
	}
	switch req.Method {
	case "initialize":
		writeMCPResult(w, req.ID, map[string]any{
			"protocolVersion": "2025-06-18",
			"serverInfo": map[string]any{
				"name":    mcpServerName,
				"title":   mcpServerTitle,
				"version": mcpVersion,
			},
			"capabilities": map[string]any{
				"tools": map[string]any{"listChanged": false},
			},
			"instructions": "Gunakan tools publik untuk membaca identitas situs, halaman, dan kontak. Jangan meminta data transaksi.",
		})
	case "notifications/initialized", "initialized":
		w.WriteHeader(http.StatusAccepted)
	case "ping":
		writeMCPResult(w, req.ID, map[string]any{})
	case "tools/list":
		writeMCPResult(w, req.ID, map[string]any{"tools": mcpTools()})
	case "tools/call":
		handleMCPToolCall(w, req)
	default:
		writeMCPError(w, req.ID, -32601, "Method not found")
	}
}

func mcpTools() []map[string]any {
	empty := map[string]any{"type": "object", "properties": map[string]any{}}
	return []map[string]any{
		{
			"name":        "get_site_info",
			"description": "Mengembalikan identitas Sakubijak SIPKEU dan pengelolanya.",
			"inputSchema": empty,
		},
		{
			"name":        "list_public_pages",
			"description": "Mencantumkan halaman publik yang boleh dibaca agen.",
			"inputSchema": empty,
		},
		{
			"name":        "get_contact",
			"description": "Mengembalikan kontak resmi Dinas Pendidikan Kota Batam.",
			"inputSchema": empty,
		},
	}
}

func handleMCPToolCall(w http.ResponseWriter, req mcpRequest) {
	var params struct {
		Name string `json:"name"`
	}
	_ = json.Unmarshal(req.Params, &params)
	var payload any
	switch params.Name {
	case "get_site_info":
		payload = map[string]any{
			"name":        siteName,
			"url":         siteOrigin + "/",
			"publisher":   orgName,
			"description": "Portal penatausahaan keuangan Dinas Pendidikan Kota Batam.",
		}
	case "list_public_pages":
		pages := make([]map[string]string, 0, len(publicPages))
		for _, p := range publicPages {
			pages = append(pages, map[string]string{
				"title": p.Title,
				"url":   siteOrigin + p.Path,
			})
		}
		payload = pages
	case "get_contact":
		payload = map[string]any{
			"organization": orgName,
			"email":        orgEmail,
			"telephone":    []string{orgPhone, orgPhoneAlt},
			"address":      orgStreet + ", " + orgCity + ", " + orgRegion + ", Indonesia",
			"website":      "https://disdik.batam.go.id/",
		}
	default:
		writeMCPError(w, req.ID, -32602, "Unknown tool")
		return
	}
	text, _ := json.Marshal(payload)
	writeMCPResult(w, req.ID, map[string]any{
		"content": []map[string]string{
			{"type": "text", "text": string(text)},
		},
	})
}

func writeMCPResult(w http.ResponseWriter, id any, result any) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	_ = json.NewEncoder(w).Encode(map[string]any{
		"jsonrpc": "2.0",
		"id":      id,
		"result":  result,
	})
}

func writeMCPError(w http.ResponseWriter, id any, code int, message string) {
	w.Header().Set("Content-Type", "application/json; charset=utf-8")
	w.WriteHeader(http.StatusOK)
	_ = json.NewEncoder(w).Encode(map[string]any{
		"jsonrpc": "2.0",
		"id":      id,
		"error":   map[string]any{"code": code, "message": message},
	})
}

func serveSipkeuCSS(w http.ResponseWriter, r *http.Request) {
	serveEmbeddedAsset(w, r, "text/css; charset=utf-8", sipkeuCSS)
}

func serveSipkeuJS(w http.ResponseWriter, r *http.Request) {
	serveEmbeddedAsset(w, r, "application/javascript; charset=utf-8", sipkeuJS)
}

func serveEmbeddedAsset(w http.ResponseWriter, r *http.Request, contentType string, body []byte) {
	if r.Method != http.MethodGet && r.Method != http.MethodHead {
		http.Error(w, "Method Not Allowed", http.StatusMethodNotAllowed)
		return
	}
	w.Header().Set("Content-Type", contentType)
	w.Header().Set("Cache-Control", "public, max-age=604800, immutable")
	if r.Method == http.MethodHead {
		w.WriteHeader(http.StatusOK)
		return
	}
	_, _ = w.Write(body)
}
