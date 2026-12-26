package main

import (
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"encoding/hex"
	"net/http"
	"strings"
)

var (
	indexETag     string
	indexHTMLGzip []byte
	indexHTMLLive []byte
	assetVersion  string
)

func initIndexCache() {
	sumCSS := sha256.Sum256(sipkeuCSS)
	sumJS := sha256.Sum256(sipkeuJS)
	assetVersion = hex.EncodeToString(sumCSS[:4]) + hex.EncodeToString(sumJS[:4])
	indexHTMLLive = []byte(strings.ReplaceAll(string(indexHTML), "__SIPKEU_ASSET_V__", assetVersion))

	sum := sha256.Sum256(indexHTMLLive)
	indexETag = `"` + hex.EncodeToString(sum[:8]) + `"`

	var buf bytes.Buffer
	gw := gzip.NewWriter(&buf)
	_, _ = gw.Write(indexHTMLLive)
	_ = gw.Close()
	indexHTMLGzip = buf.Bytes()
}

func serveIndexHTML(w http.ResponseWriter, r *http.Request) {
	if r.URL.Path != "/" && r.URL.Path != "/index.html" {
		serveNotFound(w, r)
		return
	}
	if prefersMarkdown(r) {
		setAgentLinkHeaders(w)
		writeDiscovery(w, r, "text/markdown; charset=utf-8", homeMarkdownBody)
		return
	}
	setAgentLinkHeaders(w)
	if inm := strings.TrimSpace(r.Header.Get("If-None-Match")); inm == indexETag {
		w.WriteHeader(http.StatusNotModified)
		return
	}
	w.Header().Set("Content-Type", "text/html; charset=utf-8")
	w.Header().Set("ETag", indexETag)
	w.Header().Set("Cache-Control", "no-cache, no-store, must-revalidate")
	w.Header().Set("Pragma", "no-cache")
	w.Header().Set("Expires", "0")
	body := indexHTMLLive
	if len(body) == 0 {
		body = indexHTML
	}
	if strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") && len(indexHTMLGzip) > 0 {
		w.Header().Set("Content-Encoding", "gzip")
		w.Header().Add("Vary", "Accept-Encoding")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(indexHTMLGzip)
		return
	}
	w.WriteHeader(http.StatusOK)
	_, _ = w.Write(body)
}

func withStaticCache(h http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "public, max-age=604800, immutable")
		h.ServeHTTP(w, r)
	})
}
