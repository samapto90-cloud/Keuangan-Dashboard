package main

import (
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestAgentDiscoveryEndpoints(t *testing.T) {
	initIndexCache()
	mux := http.NewServeMux()
	registerAgentReady(mux)
	mux.HandleFunc("/", serveIndexHTML)

	cases := []struct {
		path        string
		contentType string
		contains    string
	}{
		{"/robots.txt", "text/plain", "Sitemap: https://sakubijak.com/sitemap.xml"},
		{"/robots.txt", "text/plain", "Content-Signal:"},
		{"/sitemap.xml", "application/xml", "<urlset"},
		{"/llms.txt", "text/plain", "# Sakubijak SIPKEU"},
		{"/.well-known/mcp/server-card.json", "application/json", `"name":"sakubijak-sipkeu"`},
		{"/tentang", "text/html", "<h1>Tentang Sakubijak</h1>"},
		{"/kontak", "text/html", "mailto:disdik@batam.go.id"},
		{"/syarat", "text/html", "<h1>Syarat penggunaan</h1>"},
		{"/privasi", "text/html", "<h1>Kebijakan privasi</h1>"},
	}
	for _, tc := range cases {
		req := httptest.NewRequest(http.MethodGet, tc.path, nil)
		rec := httptest.NewRecorder()
		mux.ServeHTTP(rec, req)
		if rec.Code != http.StatusOK {
			t.Fatalf("%s status %d", tc.path, rec.Code)
		}
		if ct := rec.Header().Get("Content-Type"); !strings.Contains(ct, tc.contentType) {
			t.Fatalf("%s content-type %q", tc.path, ct)
		}
		if !strings.Contains(rec.Body.String(), tc.contains) {
			t.Fatalf("%s missing %q", tc.path, tc.contains)
		}
	}
}

func TestHomepageAgentSignals(t *testing.T) {
	initIndexCache()
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	rec := httptest.NewRecorder()
	serveIndexHTML(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("status %d", rec.Code)
	}
	body := rec.Body.String()
	for _, needle := range []string{
		`name="description"`,
		`rel="canonical"`,
		`application/ld+json`,
		`"Organization"`,
		`"sameAs"`,
		`<h1`,
		`mailto:disdik@batam.go.id`,
		`tel:+62778322569`,
		`href="/tentang"`,
		`href="/kontak"`,
		`href="/syarat"`,
		`registerTool`,
		`modelContext`,
	} {
		if !strings.Contains(body, needle) {
			t.Fatalf("homepage missing %s", needle)
		}
	}
	if rec.Header().Get("Link") == "" {
		t.Fatal("missing Link header")
	}
	if len(body) > 400000 {
		t.Fatalf("homepage html still too large: %d", len(body))
	}
}

func TestMarkdownNegotiationAnd404(t *testing.T) {
	initIndexCache()
	req := httptest.NewRequest(http.MethodGet, "/", nil)
	req.Header.Set("Accept", "text/markdown")
	rec := httptest.NewRecorder()
	serveIndexHTML(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("markdown status %d", rec.Code)
	}
	if ct := rec.Header().Get("Content-Type"); !strings.Contains(ct, "text/markdown") {
		t.Fatalf("markdown content-type %q", ct)
	}
	if !strings.HasPrefix(strings.TrimSpace(rec.Body.String()), "# ") {
		t.Fatal("markdown body missing heading")
	}

	req = httptest.NewRequest(http.MethodGet, "/halaman-tidak-ada", nil)
	rec = httptest.NewRecorder()
	serveIndexHTML(rec, req)
	if rec.Code != http.StatusNotFound {
		t.Fatalf("expected 404, got %d", rec.Code)
	}

	req = httptest.NewRequest(http.MethodGet, "/tentang", nil)
	req.Header.Set("Accept", "text/markdown")
	rec = httptest.NewRecorder()
	serveAboutPage(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("public markdown status %d", rec.Code)
	}
	if ct := rec.Header().Get("Content-Type"); !strings.Contains(ct, "text/markdown") {
		t.Fatalf("public markdown content-type %q", ct)
	}
	if vary := rec.Header().Get("Vary"); !strings.Contains(vary, "Accept") {
		t.Fatalf("public markdown missing Vary: Accept, got %q", vary)
	}
}

func TestMCPTools(t *testing.T) {
	body := `{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"get_contact"}}`
	req := httptest.NewRequest(http.MethodPost, "/mcp", strings.NewReader(body))
	rec := httptest.NewRecorder()
	serveMCP(rec, req)
	if rec.Code != http.StatusOK {
		t.Fatalf("status %d", rec.Code)
	}
	raw, _ := io.ReadAll(rec.Body)
	var payload map[string]any
	if err := json.Unmarshal(raw, &payload); err != nil {
		t.Fatal(err)
	}
	if payload["result"] == nil {
		t.Fatalf("missing result: %s", raw)
	}

	req = httptest.NewRequest(http.MethodGet, "/mcp", nil)
	rec = httptest.NewRecorder()
	serveMCP(rec, req)
	if rec.Code != http.StatusMethodNotAllowed {
		t.Fatalf("GET /mcp status %d, want 405", rec.Code)
	}
}
