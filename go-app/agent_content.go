package main

const robotsTxtBody = `User-agent: *
Allow: /
Disallow: /data/
Content-Signal: search=yes, ai-input=yes, ai-train=no

Sitemap: https://sakubijak.com/sitemap.xml
`

const sitemapXMLBody = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://sakubijak.com/</loc>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>https://sakubijak.com/tentang</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://sakubijak.com/kontak</loc>
    <changefreq>monthly</changefreq>
    <priority>0.8</priority>
  </url>
  <url>
    <loc>https://sakubijak.com/syarat</loc>
    <changefreq>yearly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://sakubijak.com/privasi</loc>
    <changefreq>yearly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>https://sakubijak.com/llms.txt</loc>
    <changefreq>monthly</changefreq>
    <priority>0.4</priority>
  </url>
</urlset>
`

const llmsTxtBody = `# Sakubijak SIPKEU

> Sakubijak adalah Sistem Informasi Penatausahaan Keuangan (SIPKEU) Dinas Pendidikan Kota Batam untuk Tahun Anggaran 2026. Portal ini dipakai operator resmi untuk mengelola transaksi, anggaran kas, dan gaji ASN. Data keuangan operasional tidak dibuka untuk publik.

Base URL: https://sakubijak.com/

Sakubijak diterbitkan oleh Keuangan Dinas Pendidikan Kota Batam. Halaman publik menjelaskan layanan, kontak, syarat penggunaan, dan kebijakan privasi. Modul SIPKEU sendiri memerlukan akun yang disetujui.

## Halaman utama

- [Beranda Sakubijak SIPKEU](https://sakubijak.com/): Portal modul penatausahaan keuangan Disdik Batam
- [Tentang Sakubijak](https://sakubijak.com/tentang): Tujuan, pengelola, dan ruang lingkup sistem
- [Kontak](https://sakubijak.com/kontak): Alamat, telepon, dan email resmi Disdik Batam
- [Syarat penggunaan](https://sakubijak.com/syarat): Ketentuan akses untuk operator dan pengunjung
- [Kebijakan privasi](https://sakubijak.com/privasi): Cara data akun dan data kerja diperlakukan

## Untuk agen

- [Versi Markdown beranda](https://sakubijak.com/index.md): Ringkasan beranda dalam Markdown
- [Kartu server MCP](https://sakubijak.com/.well-known/mcp/server-card.json): Metadata server MCP publik
- [Sitemap](https://sakubijak.com/sitemap.xml): Daftar URL publik

## Kontak

- Email: [disdik@batam.go.id](mailto:disdik@batam.go.id)
- Telepon: [(0778) 322569](tel:+62778322569)
- Situs instansi: [Dinas Pendidikan Kota Batam](https://disdik.batam.go.id/)
`

const homeMarkdownBody = `# Sakubijak SIPKEU — Dinas Pendidikan Kota Batam

> Portal resmi Sistem Informasi Penatausahaan Keuangan (SIPKEU) Dinas Pendidikan Kota Batam, Tahun Anggaran 2026.

Sakubijak membantu operator Disdik Batam menatausahakan keuangan Sekretariat, PAUD dan Kesetaraan, Sekolah Dasar, SMP, anggaran kas belanja, serta gaji dan tunjangan ASN.

## Modul

- SIPKEU Sekretariat
- SIPKEU PAUD dan Kesetaraan
- SIPKEU Sekolah Dasar
- SIPKEU Sekolah Menengah Pertama
- Realisasi Anggaran Kas Belanja
- Gaji dan Tunjangan ASN
- Pusat Perintah Sistem untuk Super Admin

Akses modul memerlukan akun yang disetujui. Ringkasan publik tersedia tanpa login.

## Halaman publik

- [Tentang](https://sakubijak.com/tentang)
- [Kontak](https://sakubijak.com/kontak)
- [Syarat penggunaan](https://sakubijak.com/syarat)
- [Kebijakan privasi](https://sakubijak.com/privasi)

## Kontak

- Email: [disdik@batam.go.id](mailto:disdik@batam.go.id)
- Telepon: [(0778) 322569](tel:+62778322569) / (0778) 326189
- Alamat: Jl. Pramuka, Komp. Perkantoran Sekupang, Kota Batam, Kepulauan Riau, Indonesia
- Situs instansi: [https://disdik.batam.go.id/](https://disdik.batam.go.id/)
`

const aboutPageBody = `
    <h1>Tentang Sakubijak</h1>
    <p>Sakubijak SIPKEU adalah portal penatausahaan keuangan Dinas Pendidikan Kota Batam. Sistem ini dipakai untuk mencatat transaksi, memantau realisasi anggaran, mengelola kas belanja, dan menata gaji serta tunjangan ASN pada Tahun Anggaran 2026.</p>
    <h2>Pengelola</h2>
    <p>Layanan ini dikelola oleh Keuangan Dinas Pendidikan Kota Batam. Situs instansi: <a href="https://disdik.batam.go.id/">disdik.batam.go.id</a>.</p>
    <h2>Siapa yang dapat masuk</h2>
    <p>Modul SIPKEU hanya untuk operator dan pejabat yang akunnya telah disetujui. Pengunjung umum dapat membaca halaman tentang, kontak, syarat, dan privasi.</p>
    <h2>Modul</h2>
    <ul>
      <li>SIPKEU Sekretariat</li>
      <li>SIPKEU PAUD dan Kesetaraan</li>
      <li>SIPKEU Sekolah Dasar</li>
      <li>SIPKEU Sekolah Menengah Pertama</li>
      <li>Realisasi Anggaran Kas Belanja</li>
      <li>Gaji dan Tunjangan ASN</li>
    </ul>
`

const contactPageBody = `
    <h1>Kontak</h1>
    <p>Hubungi Dinas Pendidikan Kota Batam untuk pertanyaan layanan publik. Akses operator SIPKEU tetap melalui akun yang terdaftar.</p>
    <ul>
      <li>Alamat: Jl. Pramuka, Komp. Perkantoran Sekupang, Kota Batam, Kepulauan Riau, Indonesia</li>
      <li>Telepon: <a href="tel:+62778322569">(0778) 322569</a> / <a href="tel:+62778326189">(0778) 326189</a></li>
      <li>Email: <a href="mailto:disdik@batam.go.id">disdik@batam.go.id</a></li>
      <li>Situs: <a href="https://disdik.batam.go.id/kontak/">disdik.batam.go.id/kontak</a></li>
    </ul>
    <form id="kontak-form" toolname="kirim_pesan_kontak" tooldescription="Menyiapkan pesan email ke Dinas Pendidikan Kota Batam" action="mailto:disdik@batam.go.id" method="get">
      <p>
        <label for="kontak-nama">Nama</label><br />
        <input id="kontak-nama" name="subject" type="text" required />
      </p>
      <p>
        <label for="kontak-pesan">Pesan</label><br />
        <textarea id="kontak-pesan" name="body" rows="5" required></textarea>
      </p>
      <button type="submit">Kirim email</button>
    </form>
`

const termsPageBody = `
    <h1>Syarat penggunaan</h1>
    <p>Dengan membuka Sakubijak, Anda memahami bahwa portal ini adalah sistem kerja internal Dinas Pendidikan Kota Batam.</p>
    <h2>Akses</h2>
    <p>Hanya pengguna yang diberi wewenang yang boleh masuk ke modul SIPKEU. Dilarang mencoba mengakses data, akun, atau fungsi yang bukan hak Anda.</p>
    <h2>Penggunaan data</h2>
    <p>Data transaksi, anggaran, dan kepegawaian hanya boleh dipakai untuk tugas penatausahaan keuangan dinas. Dilarang menyalin atau menyebarluaskan data tersebut tanpa izin pejabat yang berwenang.</p>
    <h2>Ketersediaan</h2>
    <p>Layanan dapat dihentikan sementara untuk pemeliharaan. Halaman publik di situs ini menjelaskan identitas layanan dan cara menghubungi pengelola.</p>
`

const privacyPageBody = `
    <h1>Kebijakan privasi</h1>
    <p>Sakubijak memproses data akun operator dan data kerja penatausahaan keuangan untuk menjalankan tugas Dinas Pendidikan Kota Batam.</p>
    <h2>Data yang diproses</h2>
    <p>Sistem dapat menyimpan identitas akun, peran, jejak masuk, serta data transaksi dan anggaran yang diinput operator. Halaman publik tidak menampilkan data keuangan operasional.</p>
    <h2>Tujuan</h2>
    <p>Data dipakai untuk autentikasi, audit kerja, dan pelaporan internal dinas. Data tidak dijual dan tidak dipakai untuk pelatihan model kecerdasan buatan.</p>
    <h2>Kontak privasi</h2>
    <p>Pertanyaan tentang data dapat dikirim ke <a href="mailto:disdik@batam.go.id">disdik@batam.go.id</a>.</p>
`

func publicPageHTML(title, path, body string) string {
	canonical := siteOrigin + path
	return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>` + title + ` — Sakubijak SIPKEU</title>
  <meta name="description" content="` + title + ` Sakubijak SIPKEU, portal penatausahaan keuangan Dinas Pendidikan Kota Batam." />
  <link rel="canonical" href="` + canonical + `" />
  <link rel="alternate" type="text/markdown" href="` + canonical + `" />
  <script type="application/ld+json">` + organizationJSONLD(canonical, title) + `</script>
  <style>
    body{margin:0;font-family:"Plus Jakarta Sans",system-ui,sans-serif;background:#080D1C;color:#e2e8f0;line-height:1.6}
    header,main,footer{max-width:46rem;margin:0 auto;padding:1.25rem}
    nav a{margin-right:0.9rem}
    a{color:#7dd3fc}
    h1{font-size:1.8rem;margin-bottom:0.6rem;color:#f8fafc}
    h2{color:#f8fafc}
    form{margin-top:1.5rem;padding:1rem;background:#0f172a;border:1px solid #334155;border-radius:12px}
    input,textarea{width:100%;max-width:28rem;padding:0.4rem;background:#020617;color:#e2e8f0;border:1px solid #334155}
    button{background:#2563eb;color:#fff;border:0;border-radius:8px;padding:0.5rem 0.9rem}
  </style>
</head>
<body>
  <header>
    <p><a href="/">Sakubijak SIPKEU</a></p>
    <nav aria-label="Halaman publik">
      <a href="/tentang">Tentang</a>
      <a href="/kontak">Kontak</a>
      <a href="/syarat">Syarat</a>
      <a href="/privasi">Privasi</a>
    </nav>
  </header>
  <main>` + body + `  </main>
  <footer>
    <p>` + orgName + ` · <a href="mailto:` + orgEmail + `">` + orgEmail + `</a> · <a href="tel:+62778322569">(0778) 322569</a></p>
  </footer>
</body>
</html>`
}

func organizationJSONLD(canonical, title string) string {
	return `{
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["GovernmentOrganization", "Organization"],
      "@id": "https://sakubijak.com/#organization",
      "name": "Dinas Pendidikan Kota Batam",
      "url": "https://disdik.batam.go.id/",
      "email": "disdik@batam.go.id",
      "telephone": "+62-778-322569",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Jl. Pramuka, Komp. Perkantoran Sekupang",
        "addressLocality": "Batam",
        "addressRegion": "Kepulauan Riau",
        "addressCountry": "ID"
      },
      "sameAs": [
        "https://disdik.batam.go.id/",
        "https://www.instagram.com/disdikbatam/",
        "https://www.facebook.com/disdik.batam.52",
        "https://www.youtube.com/c/DisdikKotaBatam",
        "https://www.tiktok.com/@disdikkotabatam",
        "https://www.linkedin.com/company/dinas-pendidikan-kota-batam"
      ]
    },
    {
      "@type": "WebSite",
      "@id": "https://sakubijak.com/#website",
      "name": "Sakubijak SIPKEU",
      "url": "https://sakubijak.com/",
      "publisher": {"@id": "https://sakubijak.com/#organization"},
      "inLanguage": "id"
    },
    {
      "@type": "WebPage",
      "@id": "` + canonical + `#webpage",
      "url": "` + canonical + `",
      "name": "` + title + `",
      "isPartOf": {"@id": "https://sakubijak.com/#website"},
      "about": {"@id": "https://sakubijak.com/#organization"}
    }
  ]
}`
}

func publicMarkdown(title, path, body string) string {
	_ = path
	return "# " + title + "\n\n" + stripTags(body) + "\n"
}

func stripTags(s string) string {
	out := make([]byte, 0, len(s))
	inTag := false
	for i := 0; i < len(s); i++ {
		switch s[i] {
		case '<':
			inTag = true
		case '>':
			inTag = false
		default:
			if !inTag {
				out = append(out, s[i])
			}
		}
	}
	return string(out)
}

const notFoundHTML = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Halaman tidak ditemukan — Sakubijak SIPKEU</title>
  <meta name="description" content="URL yang diminta tidak ada di Sakubijak SIPKEU." />
  <link rel="canonical" href="https://sakubijak.com/" />
  <meta name="robots" content="noindex" />
  <style>
    body{margin:0;font-family:"Plus Jakarta Sans",system-ui,sans-serif;background:#080D1C;color:#e2e8f0;line-height:1.6}
    header,main,footer{max-width:46rem;margin:0 auto;padding:1.25rem}
    nav a{margin-right:0.9rem}
    a{color:#7dd3fc}
    h1{font-size:1.8rem;margin-bottom:0.6rem;color:#f8fafc}
  </style>
</head>
<body>
  <header>
    <p><a href="/">Sakubijak SIPKEU</a></p>
    <nav aria-label="Halaman publik">
      <a href="/tentang">Tentang</a>
      <a href="/kontak">Kontak</a>
      <a href="/syarat">Syarat</a>
      <a href="/privasi">Privasi</a>
    </nav>
  </header>
  <main>
    <h1>Halaman tidak ditemukan</h1>
    <p>URL ini tidak terdaftar di Sakubijak SIPKEU.</p>
    <p><a href="/">Kembali ke beranda</a> · <a href="/kontak">Kontak</a></p>
  </main>
</body>
</html>
`
