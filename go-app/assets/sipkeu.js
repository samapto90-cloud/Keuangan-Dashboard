const API = '/data';
let appSettings = { pa: {}, bendahara: {}, anggaran_kegiatan: {}, rak: [], rak_meta: {} };

const RAK_VERSION_LABELS = {
  'apbd': 'APBD (Murni)',
  'pergeseran-1': 'Pergeseran APBD I',
  'pergeseran-2': 'Pergeseran APBD II',
  'pergeseran-3': 'Pergeseran APBD III',
  'pergeseran-4': 'Pergeseran APBD IV',
  'apbdp': 'APBDP (Perubahan)',
  'apbdp-pergeseran-1': 'APBDP Pergeseran I',
  'apbdp-pergeseran-2': 'APBDP Pergeseran II',
  'apbdp-pergeseran-3': 'APBDP Pergeseran III',
};
const GAJI_CATEGORIES = [
  { id: 'gaji_pns', label: 'Gaji PNS' },
  { id: 'gaji_pppk', label: 'Gaji PPPK' },
  { id: 'tpp_pns', label: 'TPP PNS' },
  { id: 'tpp_pppk', label: 'TPP PPPK' },
  { id: 'tpg_pns', label: 'TPG PNS' },
  { id: 'tpg_pppk', label: 'TPG PPPK' },
  { id: 'tamsil_pns', label: 'Tamsil PNS' },
  { id: 'tamsil_pppk', label: 'Tamsil PPPK' },
];
const GAJI_BULAN_LIST = ['januari','februari','maret','april','mei','juni','juli','agustus','september','oktober','november','desember'];
const GAJI_BULAN_LABELS = {
  januari:'Januari', februari:'Februari', maret:'Maret', april:'April', mei:'Mei', juni:'Juni',
  juli:'Juli', agustus:'Agustus', september:'September', oktober:'Oktober', november:'November', desember:'Desember',
};
const GAJI_BULAN_SHORT = {
  januari:'Jan', februari:'Feb', maret:'Mar', april:'Apr', mei:'Mei', juni:'Jun',
  juli:'Jul', agustus:'Agu', september:'Sep', oktober:'Okt', november:'Nov', desember:'Des',
};
const GAJI_LABEL_TO_ID = {};
GAJI_CATEGORIES.forEach(c => {
  GAJI_LABEL_TO_ID[c.label.toLowerCase()] = c.id;
  GAJI_LABEL_TO_ID[c.id] = c.id;
  GAJI_LABEL_TO_ID[c.label.toLowerCase().replace(/\s+/g, '_')] = c.id;
});

let gajiStateCache = null;
let gajiActiveGrup = 'gaji';
let gajiRealisasiJenisFilter = 'all';
let gajiChartMonthly = null;
let gajiChartDoughnut = null;
let gajiChartCategory = null;
let gajiChartRekeningMonthly = null;
let gajiChartRekeningPekerjaan = null;
let gajiRekeningChartFocusBulan = '';
let gajiUnlockBulan = '';
let gajiAnggaranImportRows = [];
let gajiRakImportData = null;
let gajiTemplateFileBuffer = null;
let gajiTemplateFileName = '';
const GAJI_TW_QUARTERS = [
  { key: 'tw1', label: 'TW I', months: ['januari', 'februari', 'maret'] },
  { key: 'tw2', label: 'TW II', months: ['april', 'mei', 'juni'] },
  { key: 'tw3', label: 'TW III', months: ['juli', 'agustus', 'september'] },
  { key: 'tw4', label: 'TW IV', months: ['oktober', 'november', 'desember'] },
];

const GAJI_RAK_VERSION_LABELS = {
  'apbd': 'Anggaran Murni',
  'pergeseran-1': 'Pergeseran 1',
  'pergeseran-2': 'Pergeseran 2',
  'pergeseran-3': 'Pergeseran 3',
  'pergeseran-4': 'Pergeseran 4',
  'apbdp': 'Perubahan Anggaran (APBDP)',
  'apbdp-pergeseran-1': 'APBDP 1',
  'apbdp-pergeseran-2': 'APBDP 2',
  'apbdp-pergeseran-3': 'APBDP 3',
};

/* restored:RG_A4_LANDSCAPE_W_MM */
const RG_A4_LANDSCAPE_W_MM = 297;

/* restored:RG_A4_LANDSCAPE_H_MM */
const RG_A4_LANDSCAPE_H_MM = 210;

/* restored:RLS_A4_LANDSCAPE_W_MM */
const RLS_A4_LANDSCAPE_W_MM = 297;

/* restored:RLS_A4_LANDSCAPE_H_MM */
const RLS_A4_LANDSCAPE_H_MM = 210;

/* restored:RLS_PREVIEW_ZOOM_MIN */
const RLS_PREVIEW_ZOOM_MIN = 0.5;

/* restored:RLS_PREVIEW_ZOOM_MAX */
const RLS_PREVIEW_ZOOM_MAX = 1.75;

/* restored:KAS_PEN_SEWA_HOTEL_KODE */
const KAS_PEN_SEWA_HOTEL_KODE = '5.1.02.02.005.00043';

/* restored:KAS_MAIN_LEAF_KODES */
const KAS_MAIN_LEAF_KODES = [
  '5.1.01.', '5.1.02.', '5.1.05.', '5.1.06.',
  '5.2.02.', '5.2.03.', '5.2.04.', '5.2.05.',
  '5.3.01.',
];

/* restored:MASA_PAJAK_OPTIONS */
const MASA_PAJAK_OPTIONS = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];

/* restored:PAJAK_POTONGAN_CATALOG */
const PAJAK_POTONGAN_CATALOG = [
  // ── PPh Pasal 22 · Pembelian Barang ──
  { id: 'pph22-15', group: 'PPh Pasal 22 · Pembelian Barang', label: 'PPh 22 — 1,5% (Pembelian Barang, Penyedia NPWP)', tarif: 0.015, kategori: 'pajak', base: 'exclude_ppn', kap: '411122-900' },
  { id: 'pph22-3', group: 'PPh Pasal 22 · Pembelian Barang', label: 'PPh 22 — 3% (Pembelian Barang, Penyedia Non-NPWP)', tarif: 0.03, kategori: 'pajak', base: 'exclude_ppn', kap: '411122-900' },
  { id: 'pph22-05', group: 'PPh Pasal 22 · Pembelian Barang', label: 'PPh 22 — 0,5% (Import / Pembelian Tertentu)', tarif: 0.005, kategori: 'pajak', base: 'exclude_ppn', kap: '411122-100' },

  // ── PPh Pasal 23 · Jasa & Sewa (Badan Usaha) ──
  { id: 'pph23-2-konsultan', group: 'PPh Pasal 23 · Jasa Badan Usaha', label: 'PPh 23 — 2% (Jasa Konsultan)', tarif: 0.02, kategori: 'pajak', base: 'bruto', kap: '411124-104' },
  { id: 'pph23-2-pelatihan', group: 'PPh Pasal 23 · Jasa Badan Usaha', label: 'PPh 23 — 2% (Jasa Pelatihan Badan Usaha)', tarif: 0.02, kategori: 'pajak', base: 'bruto', kap: '411124-104' },
  { id: 'pph23-2-eo', group: 'PPh Pasal 23 · Jasa Badan Usaha', label: 'PPh 23 — 2% (Jasa EO / Event Organizer)', tarif: 0.02, kategori: 'pajak', base: 'bruto', kap: '411124-104' },
  { id: 'pph23-2-sewa-kendaraan', group: 'PPh Pasal 23 · Jasa Badan Usaha', label: 'PPh 23 — 2% (Sewa Kendaraan Badan Usaha)', tarif: 0.02, kategori: 'pajak', base: 'bruto', kap: '411124-104' },
  { id: 'pph23-2-sewa-alat', group: 'PPh Pasal 23 · Jasa Badan Usaha', label: 'PPh 23 — 2% (Sewa Peralatan / Sound System)', tarif: 0.02, kategori: 'pajak', base: 'bruto', kap: '411124-104' },
  { id: 'pph23-2', group: 'PPh Pasal 23 · Jasa Badan Usaha', label: 'PPh 23 — 2% (Jasa / Imbalan Lain, NPWP)', tarif: 0.02, kategori: 'pajak', base: 'bruto', kap: '411124-104' },
  { id: 'pph23-4', group: 'PPh Pasal 23 · Jasa Badan Usaha', label: 'PPh 23 — 4% (Jasa / Imbalan, Non-NPWP)', tarif: 0.04, kategori: 'pajak', base: 'bruto', kap: '411124-104' },
  { id: 'pph23-15', group: 'PPh Pasal 23 · Jasa Badan Usaha', label: 'PPh 23 — 15% (Dividen / Bunga / Royalti)', tarif: 0.15, kategori: 'pajak', base: 'bruto', kap: '411124-101' },

  // ── PPh Final Pasal 4(2) · Sewa ──
  { id: 'pph42-10-sewa', group: 'PPh Final Pasal 4(2) · Sewa', label: 'PPh 4(2) — 10% (Sewa Gedung / Aula / Hotel / Ruang Rapat)', tarif: 0.10, kategori: 'pajak', base: 'bruto', kap: '411128-403' },
  { id: 'pph42-25-sewa', group: 'PPh Final Pasal 4(2) · Sewa', label: 'PPh 4(2) — 2,5% (Sewa Tanah / Bangunan Lain)', tarif: 0.025, kategori: 'pajak', base: 'bruto', kap: '411128-403' },

  // ── PPh Final Pasal 4(2) · Konstruksi ──
  { id: 'pph42-175-konstruksi', group: 'PPh Final Pasal 4(2) · Konstruksi', label: 'PPh 4(2) — 1,75% (Konstruksi, Usaha Kecil)', tarif: 0.0175, kategori: 'pajak', base: 'bruto', kap: '411128-409' },
  { id: 'pph42-265-konstruksi', group: 'PPh Final Pasal 4(2) · Konstruksi', label: 'PPh 4(2) — 2,65% (Konstruksi, Usaha Menengah)', tarif: 0.0265, kategori: 'pajak', base: 'bruto', kap: '411128-409' },
  { id: 'pph42-35-konstruksi', group: 'PPh Final Pasal 4(2) · Konstruksi', label: 'PPh 4(2) — 3,5% (Konstruksi, Usaha Besar)', tarif: 0.035, kategori: 'pajak', base: 'bruto', kap: '411128-409' },
  { id: 'pph42-35-konsultansi-perencana', group: 'PPh Final Pasal 4(2) · Konstruksi', label: 'PPh 4(2) — 3,5% (Jasa Konsultansi Perencanaan Konstruksi)', tarif: 0.035, kategori: 'pajak', base: 'bruto', kap: '411128-410' },
  { id: 'pph42-35-pengawasan', group: 'PPh Final Pasal 4(2) · Konstruksi', label: 'PPh 4(2) — 3,5% (Pengawasan Konstruksi)', tarif: 0.035, kategori: 'pajak', base: 'bruto', kap: '411128-410' },
  { id: 'pph42-4-konstruksi', group: 'PPh Final Pasal 4(2) · Konstruksi', label: 'PPh 4(2) — 4% (Konstruksi, Tanpa Kualifikasi)', tarif: 0.04, kategori: 'pajak', base: 'bruto', kap: '411128-409' },
  { id: 'pph42-6-konstruksi', group: 'PPh Final Pasal 4(2) · Konstruksi', label: 'PPh 4(2) — 6% (Konstruksi, Tanpa Kualifikasi)', tarif: 0.06, kategori: 'pajak', base: 'bruto', kap: '411128-409' },
  { id: 'pph42-25-konstruksi', group: 'PPh Final Pasal 4(2) · Konstruksi', label: 'PPh 4(2) — 2,5% (Konstruksi / Perencana Pengawas)', tarif: 0.025, kategori: 'pajak', base: 'bruto', kap: '411128-410' },

  // ── PPh Pasal 21 · Honor & Hadiah ──
  { id: 'pph21-asn-honor', group: 'PPh Pasal 21 · Honor & Hadiah', label: 'PPh 21 — Honor Narasumber ASN/TNI/Polri (sesuai golongan)', tarif: null, kategori: 'pajak', base: 'manual', kap: '411121-402' },
  { id: 'pph21-ter-honor', group: 'PPh Pasal 21 · Honor & Hadiah', label: 'PPh 21 — Honor Narasumber Non-ASN (Tarif Efektif/TER)', tarif: null, kategori: 'pajak', base: 'manual', kap: '411121-100' },
  { id: 'pph21-hadiah', group: 'PPh Pasal 21 · Honor & Hadiah', label: 'PPh 21 — Hadiah Lomba (Orang Pribadi)', tarif: null, kategori: 'pajak', base: 'manual', kap: '411121-100' },
  { id: 'pph21-5', group: 'PPh Pasal 21 · Honor & Hadiah', label: 'PPh 21 — 5% (Honor Pegawai NPWP)', tarif: 0.05, kategori: 'pajak', base: 'bruto', kap: '411121-100' },
  { id: 'pph21-25', group: 'PPh Pasal 21 · Honor & Hadiah', label: 'PPh 21 — 2,5% (Honor Non-NPWP)', tarif: 0.025, kategori: 'pajak', base: 'bruto', kap: '411121-100' },
  { id: 'pph21-15', group: 'PPh Pasal 21 · Honor & Hadiah', label: 'PPh 21 — 15% (Peserta BPJS Kesehatan)', tarif: 0.15, kategori: 'pajak', base: 'bruto', kap: '411121-100' },

  // ── PPh Final UMKM ──
  { id: 'pph42-05-umkm', group: 'PPh Final UMKM', label: 'PPh Final UMKM — 0,5% (SKT PP 55/2022)', tarif: 0.005, kategori: 'pajak', base: 'bruto', kap: '411128-420' },

  // ── PPN ──
  { id: 'ppn-11', group: 'PPN', label: 'PPN — 11% (Pembelian BKP/JKP dari PKP)', tarif: 0.11, kategori: 'pajak', base: 'dpp', kap: '411211-900' },
  { id: 'ppn-12', group: 'PPN', label: 'PPN — 12% (Barang/Jasa Mewah Tertentu)', tarif: 0.12, kategori: 'pajak', base: 'dpp', kap: '411211-900' },

  // ── Lainnya (tetap tersedia) ──
  { id: 'pph26-20', group: 'PPh Pasal 26', label: 'PPh 26 — 20% (Wajib Pajak Luar Negeri)', tarif: 0.20, kategori: 'pajak', base: 'bruto', kap: '411127-100' },
  { id: 'pph42-10-bunga', group: 'PPh Final Pasal 4(2) · Lainnya', label: 'PPh 4(2) — 10% (Bunga Deposito/Tabungan)', tarif: 0.10, kategori: 'pajak', base: 'bruto', kap: '411128-401' },
  { id: 'pph42-2-reklame', group: 'PPh Final Pasal 4(2) · Lainnya', label: 'PPh 4(2) — 2% (Jasa Reklame)', tarif: 0.02, kategori: 'pajak', base: 'bruto', kap: '411128-409' },
  { id: 'pph42-10-dividen', group: 'PPh Final Pasal 4(2) · Lainnya', label: 'PPh 4(2) — 10% (Dividen Orang Pribadi)', tarif: 0.10, kategori: 'pajak', base: 'bruto', kap: '411128-419' },
  { id: 'pph42-01-saham', group: 'PPh Final Pasal 4(2) · Lainnya', label: 'PPh 4(2) — 0,1% (Transaksi Saham BEI)', tarif: 0.001, kategori: 'pajak', base: 'bruto', kap: '411128-406' },
  { id: 'pph15-264', group: 'PPh Pasal 15', label: 'PPh 15 — 2,64% (Angkutan/Pelayaran)', tarif: 0.0264, kategori: 'pajak', base: 'bruto', kap: '411129-100' },

  // ── Potongan non-pajak ──
  { id: 'iwp', group: 'Potongan Lainnya', label: 'Iuran Wajib Pegawai (IWP)', tarif: null, kategori: 'potongan', base: 'manual' },
  { id: 'bpjs-kes', group: 'Potongan Lainnya', label: 'BPJS Kesehatan', tarif: null, kategori: 'potongan', base: 'manual' },
  { id: 'bpjs-tk', group: 'Potongan Lainnya', label: 'BPJS Ketenagakerjaan', tarif: null, kategori: 'potongan', base: 'manual' },
  { id: 'asuransi', group: 'Potongan Lainnya', label: 'Asuransi', tarif: null, kategori: 'potongan', base: 'manual' },
  { id: 'tabungan', group: 'Potongan Lainnya', label: 'Tabungan / Potongan Lain', tarif: null, kategori: 'potongan', base: 'manual' },
  { id: 'custom-pajak', group: 'Input Manual', label: '— Pajak Manual —', tarif: null, kategori: 'pajak', base: 'manual' },
  { id: 'custom-potongan', group: 'Input Manual', label: '— Potongan Manual —', tarif: null, kategori: 'potongan', base: 'manual' },
];

const CATALOG_BY_ID = Object.fromEntries(PAJAK_POTONGAN_CATALOG.map(c => [c.id, c]));
const CATALOG_BY_LABEL = Object.fromEntries(PAJAK_POTONGAN_CATALOG.map(c => [c.label, c]));
const LEGACY_LABEL_TO_ID = {
  'PPh 21 (5%)': 'pph21-5',
  'PPh 21 (2,5%)': 'pph21-25',
  'PPh 21 — 5% (Pegawai/Honor NPWP)': 'pph21-5',
  'PPh 22 (1,5%)': 'pph22-15',
  'PPh 22 — 1,5% (Pembelian Barang NPWP)': 'pph22-15',
  'PPh 23 (2%)': 'pph23-2',
  'PPh 23 — 2% (Jasa/Imbalan NPWP)': 'pph23-2',
  'PPh Ps.4(2) Final (10%)': 'pph42-10-sewa',
  'PPh 4(2) — 10% (Sewa Tanah/Bangunan)': 'pph42-10-sewa',
  'PPh 4(2) — 2,5% (Jasa Konstruksi)': 'pph42-25-konstruksi',
  'PPh 4(2) — 4% (Jasa Konstruksi Terintegrasi)': 'pph42-4-konstruksi',
  'PPh 4(2) — 0,5% (UMKM Final)': 'pph42-05-umkm',
  'PPN — 11% (DPP × 11%)': 'ppn-11',
  'Iuran Wajib Pegawai': 'iwp',
};

let potonganManualFlags = {};

// Kode Akun Pajak (KAP) - Kode Jenis Setoran (KJS) per kelompok pajak (DJP)
const KAP_KJS_BY_GROUP = {
  'PPh Pasal 22 · Pembelian Barang': [
    { value: '411122-900', label: '411122-900 · PPh 22 Pemungutan Bendahara' },
    { value: '411122-100', label: '411122-100 · Masa PPh Pasal 22' },
  ],
  'PPh Pasal 23 · Jasa Badan Usaha': [
    { value: '411124-104', label: '411124-104 · PPh 23 atas Jasa' },
    { value: '411124-101', label: '411124-101 · PPh 23 atas Dividen' },
    { value: '411124-102', label: '411124-102 · PPh 23 atas Bunga' },
    { value: '411124-103', label: '411124-103 · PPh 23 atas Royalti' },
    { value: '411124-100', label: '411124-100 · Masa PPh Pasal 23' },
  ],
  'PPh Final Pasal 4(2) · Sewa': [
    { value: '411128-403', label: '411128-403 · Persewaan Tanah/Bangunan' },
  ],
  'PPh Final Pasal 4(2) · Konstruksi': [
    { value: '411128-409', label: '411128-409 · Jasa Konstruksi (Pelaksana)' },
    { value: '411128-410', label: '411128-410 · Jasa Konstruksi (Perencana/Pengawas)' },
  ],
  'PPh Pasal 21 · Honor & Hadiah': [
    { value: '411121-100', label: '411121-100 · Masa PPh Pasal 21' },
    { value: '411121-402', label: '411121-402 · PPh 21 Final Honor PNS/APBN-APBD' },
  ],
  'PPh Final UMKM': [
    { value: '411128-420', label: '411128-420 · PPh Final UMKM (PP 55/2022) 0,5%' },
  ],
  'PPN': [
    { value: '411211-900', label: '411211-900 · PPN Dipungut Bendahara' },
    { value: '411211-100', label: '411211-100 · PPN Dalam Negeri' },
  ],
  'PPh Pasal 26': [
    { value: '411127-100', label: '411127-100 · Masa PPh Pasal 26' },
  ],
  'PPh Final Pasal 4(2) · Lainnya': [
    { value: '411128-401', label: '411128-401 · Bunga Deposito/Tabungan' },
    { value: '411128-402', label: '411128-402 · Bunga/Diskonto Obligasi' },
    { value: '411128-405', label: '411128-405 · Pengalihan Hak Tanah/Bangunan' },
    { value: '411128-406', label: '411128-406 · Penjualan Saham di Bursa' },
    { value: '411128-409', label: '411128-409 · Jasa Konstruksi (Pelaksana)' },
    { value: '411128-419', label: '411128-419 · Dividen (Orang Pribadi)' },
  ],
  'PPh Pasal 15': [
    { value: '411129-100', label: '411129-100 · Masa PPh Pasal 15' },
  ],
  // Legacy group name (transaksi lama)
  'PPh Pasal 4 Ayat 2 (Final)': [
    { value: '411128-403', label: '411128-403 · Persewaan Tanah/Bangunan' },
    { value: '411128-409', label: '411128-409 · Jasa Konstruksi (Pelaksana)' },
    { value: '411128-410', label: '411128-410 · Jasa Konstruksi (Perencana/Pengawas)' },
    { value: '411128-420', label: '411128-420 · PPh Final UMKM (PP 23) 0,5%' },
    { value: '411128-401', label: '411128-401 · Bunga Deposito/Tabungan' },
    { value: '411128-419', label: '411128-419 · Dividen (Orang Pribadi)' },
    { value: '411128-406', label: '411128-406 · Penjualan Saham di Bursa' },
  ],
  'PPh Pasal 21': [
    { value: '411121-100', label: '411121-100 · Masa PPh Pasal 21' },
    { value: '411121-402', label: '411121-402 · PPh 21 Final Honor PNS/APBN-APBD' },
  ],
  'PPh Pasal 22': [
    { value: '411122-900', label: '411122-900 · PPh 22 Pemungutan Bendahara' },
    { value: '411122-100', label: '411122-100 · Masa PPh Pasal 22' },
  ],
  'PPh Pasal 23': [
    { value: '411124-104', label: '411124-104 · PPh 23 atas Jasa' },
    { value: '411124-101', label: '411124-101 · PPh 23 atas Dividen' },
    { value: '411124-100', label: '411124-100 · Masa PPh Pasal 23' },
  ],
};

const KODE_MAP_DEFAULT_BY_ID = {
  'pph22-15': '411122-900', 'pph22-3': '411122-900', 'pph22-05': '411122-100',
  'pph23-2-konsultan': '411124-104', 'pph23-2-pelatihan': '411124-104', 'pph23-2-eo': '411124-104',
  'pph23-2-sewa-kendaraan': '411124-104', 'pph23-2-sewa-alat': '411124-104',
  'pph23-2': '411124-104', 'pph23-4': '411124-104', 'pph23-15': '411124-101',
  'pph42-10-sewa': '411128-403', 'pph42-25-sewa': '411128-403',
  'pph42-175-konstruksi': '411128-409', 'pph42-265-konstruksi': '411128-409',
  'pph42-35-konstruksi': '411128-409', 'pph42-35-konsultansi-perencana': '411128-410', 'pph42-35-pengawasan': '411128-410', 'pph42-4-konstruksi': '411128-409',
  'pph42-6-konstruksi': '411128-409', 'pph42-25-konstruksi': '411128-410',
  'pph21-asn-honor': '411121-402', 'pph21-ter-honor': '411121-100', 'pph21-hadiah': '411121-100',
  'pph21-5': '411121-100', 'pph21-25': '411121-100', 'pph21-15': '411121-100',
  'pph42-05-umkm': '411128-420',
  'ppn-11': '411211-900', 'ppn-12': '411211-900',
  'pph26-20': '411127-100',
  'pph42-10-bunga': '411128-401', 'pph42-2-reklame': '411128-409',
  'pph42-10-dividen': '411128-419', 'pph42-01-saham': '411128-406',
  'pph15-264': '411129-100',
};

function defaultKapForCatalog(catalogId) {
  const c = getCatalogItem(catalogId);
  return c?.kap || KODE_MAP_DEFAULT_BY_ID[catalogId] || '';
}

/* restored:EXPORT_COLS */
const EXPORT_COLS = [
  {label:'Tanggal',      key:'tanggal'},
  {label:'Kegiatan',     key:'kegiatan'},
  {label:'Sub Kegiatan', key:'sub_kegiatan'},
  {label:'Kode Rekening',key:'kode_rekening'},
  {label:'Penerima',     key:'penerima'},
  {label:'Jenis Transaksi', key:'jenis_transaksi'},
  {label:'No BPK',       key:'no_bpk'},
  {label:'No BAST',      key:'no_bast'},
  {label:'Tanggal BAST', key:'tanggal_bast'},
  {label:'No Kontrak',   key:'no_kontrak'},
  {label:'Tanggal Kontrak', key:'tanggal_kontrak'},
  {label:'Pekerjaan',    key:'pekerjaan'},
  {label:'Uraian',       key:'uraian'},
  {label:'Jenis Pajak',  key:'jenis_pajak'},
  {label:'Jenis Potongan', key:'jenis_potongan'},
  {label:'Nilai',        key:'nilai',        type:'number'},
  {label:'Pajak',        key:'pajak',        type:'number'},
  {label:'Nilai Potongan', key:'nilai_potongan', type:'number'},
  {label:'NTPN',         key:'ntpn'},
  {label:'Kode Billing', key:'kode_billing'},
  {label:'NTB',          key:'ntb'},
  {label:'PA',           key:'pengguna_anggaran'},
  {label:'PPTK',         key:'pptk'},
  {label:'Bendahara',    key:'bendahara'},
  {label:'Nama Rekening',key:'nama_rekening'},
  {label:'No Rekening',  key:'no_rekening'},
  {label:'Bank',         key:'bank'},
  {label:'NPWP',         key:'npwp'},
  {label:'Nama WP',      key:'nama_wp'},
  {label:'No NP2D',      key:'no_np2d'},
];

/* restored:IMPORT_COL_ALIASES */
const IMPORT_COL_ALIASES = {
  no_bpk: ['nomor bpk', 'bpk'],
  tanggal_bast: ['tanggal bast', 'tgl bast', 'tgl. bast'],
  tanggal_kontrak: ['tanggal kontrak', 'tgl kontrak', 'tgl. kontrak', 'tanggal spk', 'tgl spk'],
  jenis_transaksi: ['jenis trx', 'jenis transaksi', 'tipe transaksi'],
  no_np2d: ['no np2d', 'np2d', 'npd', 'no npd', 'nomor np2d', 'nomor npd', 'no np2d pptk', 'np2d pptk', 'np2d-pptk'],
  kegiatan: ['nama kegiatan'],
  sub_kegiatan: ['nama sub kegiatan', 'sub kegiatan'],
  kode_rekening: ['kode rekening'],
  pekerjaan: ['nama rekening', 'pekerjaan'],
  tanggal: ['tanggal dokumen', 'tgl dokumen'],
  uraian: ['keterangan dokumen', 'keterangan', 'uraian pembayaran'],
  nilai: ['nilai realisasi', 'realisasi'],
};

/* restored:IMPORT_REALISASI_COLS */
const IMPORT_REALISASI_COLS = [
  { key: 'kegiatan', labels: ['nama kegiatan', 'kegiatan'] },
  { key: 'kode_sub_kegiatan', labels: ['kode sub kegiatan'] },
  { key: 'sub_kegiatan', labels: ['nama sub kegiatan', 'sub kegiatan'] },
  { key: 'kode_rekening', labels: ['kode rekening'] },
  { key: 'pekerjaan', labels: ['nama rekening', 'pekerjaan'] },
  { key: 'jenis_transaksi', labels: ['jenis transaksi', 'jenis trx', 'tipe transaksi'] },
  { key: 'tanggal', labels: ['tanggal dokumen', 'tanggal'] },
  { key: 'uraian', labels: ['keterangan dokumen', 'uraian', 'keterangan'] },
  { key: 'nilai', labels: ['nilai realisasi', 'nilai'], type: 'number' },
  { key: 'penerima', labels: ['penerima', 'vendor', 'nama penerima'] },
  { key: 'tanggal_simpan', labels: ['tanggal simpan'] },
  { key: 'no_bpk', labels: ['no bpk', 'nomor bpk', 'bpk'] },
  { key: 'no_np2d', labels: ['no np2d', 'np2d', 'npd', 'nomor np2d', 'nomor npd'] },
];

/* restored:ID_IMPORT_MONTHS */
const ID_IMPORT_MONTHS = {
  januari: '01', februari: '02', maret: '03', april: '04', mei: '05', juni: '06',
  juli: '07', agustus: '08', september: '09', oktober: '10', november: '11', desember: '12',
};

/* restored:KAS_BULAN_BLOCK */
// ── Kas Belanja Module ───────────────────────────────────────────────────
const KAS_BULAN_LABEL = {
  januari:'JANUARI', februari:'FEBRUARI', maret:'MARET', april:'APRIL', mei:'MEI', juni:'JUNI',
  juli:'JULI', agustus:'AGUSTUS', september:'SEPTEMBER', oktober:'OKTOBER', november:'NOVEMBER', desember:'DESEMBER'
};
const KAS_BULAN_NAMA = {
  januari:'Januari', februari:'Februari', maret:'Maret', april:'April', mei:'Mei', juni:'Juni',
  juli:'Juli', agustus:'Agustus', september:'September', oktober:'Oktober', november:'November', desember:'Desember'
};
const KAS_BULAN_KEYS = Object.keys(KAS_BULAN_NAMA);

/* restored:KAS_PEN_CHILDREN */
const KAS_PEN_CHILDREN = {
  '5.1.02.': null, // dihitung dari detail pengecualian
  '5.1.': ['5.1.01.', '5.1.02.', '5.1.05.', '5.1.06.'],
  '5.3.': ['5.3.01.'],
  '5.': ['5.1.', '5.3.'],
};

/* restored:KAS_PEN_DETAIL_ROWS */
const KAS_PEN_DETAIL_ROWS = [
  { kode: '5.1.02.03.002.00035', uraian: 'Belanja Pemeliharaan Alat Angkutan-Alat Angkutan Darat Bermotor-Kendaraan Dinas Bermotor Perorangan (Bahan Bakar Pelumas)', angOnly: false },
  { kode: '5.1.02.03.002.00038', uraian: 'Belanja Pemeliharaan Alat Angkutan-Alat Angkutan Darat Bermotor-Kendaraan Bermotor Beroda Dua', angOnly: false },
  { kode: '5.1.02.02.001.00059', uraian: 'Belanja Tagihan Telepon', angOnly: false },
  { kode: '5.1.02.02.001.00060', uraian: 'Belanja Tagihan Air', angOnly: false },
  { kode: '5.1.02.02.001.00061', uraian: 'Belanja Tagihan Listrik', angOnly: false },
  { kode: '5.1.02.02.001.00063', uraian: 'Belanja Kawat/Faksimili/Internet/TV Berlangganan', angOnly: false },
  { kode: '5.1.02.04.001.00001', uraian: 'Belanja Perjalanan Dinas Biasa', angOnly: false },
  { kode: '5.1.02.04.01.00002', uraian: 'Belanja Perjalanan Dinas Tetap', angOnly: false },
  { kode: '5.1.02.04.001.00003', uraian: 'Belanja Perjalanan Dinas Dalam Kota', angOnly: false },
  { kode: '5.1.02.04.001.00004', uraian: 'Belanja Perjalanan Dinas Paket Meeting Dalam Kota', angOnly: false },
];

/* restored:KAS_PEN_HIERARCHY */
const KAS_PEN_HIERARCHY = [
  { kode: '5.', uraian: 'BELANJA DAERAH', level: 0 },
  { kode: '5.1.', uraian: 'BELANJA OPERASI', level: 1 },
  { kode: '5.1.01.', uraian: 'Belanja Pegawai', level: 2 },
  { kode: '5.1.02.', uraian: 'Belanja Barang dan Jasa', level: 2, insertDetails: true },
  { kode: '5.1.05.', uraian: 'Belanja Hibah', level: 2 },
  { kode: '5.1.06.', uraian: 'Belanja Bantuan Sosial', level: 2 },
  { kode: '5.3.', uraian: 'BELANJA TIDAK TERDUGA', level: 1 },
  { kode: '5.3.01.', uraian: 'Belanja Tidak Terduga', level: 2 },
];


let importAnggaranData = [];
let realisasiReportCache = null;
let realisasiPage = 1;
let realisasiSort = 'realisasi';
let realisasiSortDir = 'desc';
let realisasiLoadTimer = null;
let realisasiCharts = {};
let rlsCombosBound = false;
let allTransactions = [];
const txFetchCache = { portal: '', data: null, ts: 0 };
const settingsFetchCache = { portal: '', data: null, ts: 0 };
const dashboardFetchCache = { portal: '', data: null, ts: 0 };
const pageNavState = {
  dashboard: { loadedAt: 0 },
  transaksi: { loadedAt: 0 },
  register: { loadedAt: 0 },
  realisasi: { loadedAt: 0 },
  pengaturan: { loadedAt: 0 },
};
const DATA_CACHE_MS = 55000;
const API_FETCH_TIMEOUT_MS = 28000;
const API_FETCH_MAX_RETRY = 2;
const PORTAL_STATUS_CACHE_MS = 90000;
const _inflightFetches = new Map();

function invalidateTxCache() {
  txFetchCache.portal = '';
  txFetchCache.data = null;
  txFetchCache.ts = 0;
  invalidateDashboardCache();
  invalidatePageData('dashboard', 'transaksi', 'register', 'realisasi');
}

function invalidateDashboardCache() {
  dashboardFetchCache.portal = '';
  dashboardFetchCache.data = null;
  dashboardFetchCache.ts = 0;
}

function invalidatePageData(...names) {
  names.forEach(name => {
    if (pageNavState[name]) pageNavState[name].loadedAt = 0;
  });
}

function pageIsFresh(name) {
  const st = pageNavState[name];
  return !!(st && st.loadedAt && Date.now() - st.loadedAt < DATA_CACHE_MS);
}

function touchPage(name, extra) {
  if (!pageNavState[name]) pageNavState[name] = { loadedAt: 0 };
  pageNavState[name].loadedAt = Date.now();
  if (extra) Object.assign(pageNavState[name], extra);
}

function invalidateSettingsCache() {
  settingsFetchCache.portal = '';
  settingsFetchCache.data = null;
  settingsFetchCache.ts = 0;
  invalidateDashboardCache();
  invalidatePageData('pengaturan', 'dashboard', 'realisasi');
}

async function fetchAllTransactions(force = false) {
  const portal = selectedPortalApp;
  const now = Date.now();
  if (!force && txFetchCache.portal === portal && txFetchCache.data && now - txFetchCache.ts < DATA_CACHE_MS) {
    return txFetchCache.data;
  }
  const res = await apiFetch(API + '/transactions');
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || ('HTTP ' + res.status));
  }
  const data = sortTransactionsNewestFirst(filterPortalTransactions(await res.json() || []));
  txFetchCache.portal = portal;
  txFetchCache.data = data;
  txFetchCache.ts = now;
  return data;
}

function applySettingsData(data) {
  appSettings = {
    pa: data.pa || {},
    bendahara: data.bendahara || {},
    anggaran_kegiatan: data.anggaran_kegiatan || {},
    rak: Array.isArray(data.rak) ? data.rak : [],
    rak_meta: data.rak_meta || {},
  };
  if (appSettings.pa?.nama) DB.pa = appSettings.pa;
  else DB.pa = { ...getPortalAppConfig().defaultPa };
  if (appSettings.bendahara?.nama) DB.bendahara = appSettings.bendahara;
  else DB.bendahara = { ...getPortalAppConfig().defaultBendahara };
  syncPortalPejabat();
  applyRakFromServer(appSettings.rak);
  updateRakMetaUI();
  applyPejabatUI();
  if (document.getElementById('page-pengaturan')?.classList.contains('active')) fillSettingsForm();
  if (document.getElementById('f-kegiatan')) refreshKegiatanDropdown();
}
let registerRowsCache = [];

function clearAppDataCaches() {
  allTransactions = [];
  registerRowsCache = [];
  realisasiReportCache = null;
  invalidateTxCache();
  invalidateSettingsCache();
  invalidatePageData('dashboard', 'transaksi', 'register', 'realisasi', 'pengaturan');
}

function resetImportAnggaranDraft() {
  importAnggaranData = [];
  const fileEl = document.getElementById('import-anggaran-file');
  if (fileEl) fileEl.value = '';
  const preview = document.getElementById('import-anggaran-preview');
  if (preview) preview.style.display = 'none';
  const btn = document.getElementById('btn-confirm-impor-anggaran');
  if (btn) btn.style.display = 'none';
  const alertEl = document.getElementById('import-anggaran-alert');
  if (alertEl) alertEl.innerHTML = '';
}

function resetImportTrxDraft() {
  importData = [];
  const fileEl = document.getElementById('import-file');
  if (fileEl) fileEl.value = '';
  const preview = document.getElementById('import-preview');
  if (preview) preview.style.display = 'none';
  const btn = document.getElementById('btn-confirm-impor');
  if (btn) btn.style.display = 'none';
  const alertEl = document.getElementById('import-alert');
  if (alertEl) alertEl.innerHTML = '';
  const tbody = document.getElementById('import-tbody');
  if (tbody) tbody.innerHTML = '';
  const head = document.getElementById('import-thead');
  if (head) head.innerHTML = '';
}

function resetKasPortalLocalState() {
  kasReportCache = [];
  kasRakImportData = [];
  kasStateCache = { rak_rows: [], imported_at: '' };
  const kasFile = document.getElementById('kas-rak-file');
  if (kasFile) kasFile.value = '';
  const kasPreview = document.getElementById('kas-rak-preview');
  if (kasPreview) kasPreview.style.display = 'none';
  const kasAlert = document.getElementById('kas-rak-alert');
  if (kasAlert) kasAlert.innerHTML = '';
  const kasPreviewBody = document.getElementById('kas-rak-preview-body');
  if (kasPreviewBody) kasPreviewBody.innerHTML = '';
  ['kas-realisasi-body', 'kas-realisasi-pen-body'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.innerHTML = '';
  });
  const kasLock = document.getElementById('kas-realisasi-lock-badge');
  if (kasLock) kasLock.style.display = 'none';
  const kasSave = document.getElementById('btn-kas-simpan-realisasi');
  if (kasSave) kasSave.disabled = false;
  ['kas-stat-pagu', 'kas-stat-rak', 'kas-stat-anggaran', 'kas-stat-realisasi', 'kas-stat-sisa', 'kas-stat-persen'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = id === 'kas-stat-rak' ? '0' : (id === 'kas-stat-persen' ? '0%' : 'Rp 0');
  });
}

function resetPejabatSettingsDraft() {
  // Jangan panggil syncPortalPejabat di sini — itu menstamp default portal ke DB
  // sebelum loadSettings selesai, sehingga pejabat tersimpan terlihat "hilang".
  const pa = (appSettings.pa && appSettings.pa.nama) ? appSettings.pa : (DB.pa && DB.pa.nama ? DB.pa : {});
  const bend = (appSettings.bendahara && appSettings.bendahara.nama) ? appSettings.bendahara : (DB.bendahara && DB.bendahara.nama ? DB.bendahara : {});
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.value = val || ''; };
  set('set-pa-nama', pa.nama);
  set('set-pa-nip', pa.nip);
  set('set-bend-nama', bend.nama);
  set('set-bend-nip', bend.nip);
}

function discardUnsavedTrxDraft() {
  if (editingId != null) return;
  if (!hasTrxFormInput()) return;
  resetForm();
}

function resetTrxListFilters() {
  const search = document.getElementById('search-input');
  if (search) search.value = '';
  const st = document.getElementById('trx-status-filter');
  if (st) st.value = '';
}

function resetDashboardCharts() {
  if (chartKegiatan) { chartKegiatan.destroy(); chartKegiatan = null; }
  if (chartDoughnut) { chartDoughnut.destroy(); chartDoughnut = null; }
  if (chartMonthly) { chartMonthly.destroy(); chartMonthly = null; }
}

/** Bersihkan semua input/upload draft — tiap portal SIPKEU/Kas berdiri sendiri. */
function resetAllPortalDrafts() {
  if (document.getElementById('trx-form')) {
    if (typeof resetForm === 'function') resetForm();
    else if (typeof editingId !== 'undefined') editingId = null;
  }
  resetImportTrxDraft();
  resetImportAnggaranDraft();
  resetKasPortalLocalState();
  // Jangan isi form pejabat dengan default portal di sini.
  // loadSettings()/applySettingsData yang mengisi setelah data server datang.
  const clearSet = (id) => { const el = document.getElementById(id); if (el) el.value = ''; };
  clearSet('set-pa-nama');
  clearSet('set-pa-nip');
  clearSet('set-bend-nama');
  clearSet('set-bend-nip');
  resetTrxListFilters();
  resetDashboardCharts();
  deleteId = null;
  kwitansiFilenameBase = '';
  document.getElementById('login-form')?.reset();
  ['modalImpor', 'modalImporAnggaran'].forEach(id => {
    const el = document.getElementById(id);
    if (el && typeof bootstrap !== 'undefined') bootstrap.Modal.getInstance(el)?.hide();
  });
}

/** Buang semua input draft saat keluar/menutup portal (belum disimpan). */
function exitPortalApp() {
  endPortalSession();
  resetPortalLocalState();
  currentUser = null;
  document.getElementById('login-form')?.reset();
}

function resetPortalLocalState() {
  clearAppDataCaches();
  appSettings = { pa: {}, bendahara: {}, anggaran_kegiatan: {}, rak: [], rak_meta: {} };
  DB.rak = [];
  // Kosongkan dulu — jangan pakai default portal (loadSettings mengisi dari server).
  DB.pa = {};
  DB.bendahara = {};
  importAnggaranData = [];
  editingId = null;
  trxPage = 1;
  if (typeof selectedTrxIds !== 'undefined') selectedTrxIds.clear();
  resetAllPortalDrafts();
}
const selectedTrxIds = new Set();
let trxPage = 1;
let trxPageSize = 10;
let editingId = null;
let deleteId = null;
let chartKegiatan = null, chartDoughnut = null, chartMonthly = null, chartForecast = null;
let currentUser = null;
let kwitansiFilenameBase = '';
let selectedPortalApp = 'sekretariat';

const PORTAL_APPS = {
  sekretariat: {
    label: 'SIPKEU Sekretariat',
    desc: 'Sistem Informasi Penatausahaan Keuangan<br>Sekretariat Dinas Pendidikan * TA 2026',
    available: true,
  },
  paud: {
    label: 'SIPKEU PAUD & Kesetaraan',
    desc: 'Sistem Informasi Penatausahaan Keuangan<br>PAUD & Pendidikan Kesetaraan * TA 2026',
    available: true,
  },
  sd: {
    label: 'SIPKEU Sekolah Dasar',
    desc: 'Sistem Informasi Penatausahaan Keuangan<br>Bidang Pembinaan Sekolah Dasar * TA 2026',
    available: true,
  },
  smp: {
    label: 'SIPKEU Sekolah Menengah Pertama',
    desc: 'Sistem Informasi Penatausahaan Keuangan<br>Bidang Pembinaan SMP * TA 2026',
    available: true,
  },
  'kas-belanja': {
    label: 'Realisasi Anggaran Kas Belanja',
    desc: 'Modul realisasi anggaran kas belanja * upload RAK, input realisasi, laporan Angkas * TA 2026',
    available: true,
  },
  'gaji-asn': {
    label: 'Gaji dan Tunjangan ASN',
    desc: 'Anggaran gaji ASN * realisasi PNS/PPPK, TPP, TPG, Tamsil * kebutuhan &amp; rekap * TA 2026',
    available: true,
  },
  pengaturan: {
    label: 'Pusat Perintah Sistem',
    desc: 'Super Admin * Kendali penuh portal SIPKEU, keamanan &amp; hak akses',
    available: true,
  },
};

const SIPKEU_PORTAL_PROFILE = {
  sekretariat: {
    bpkCode: 'B01',
    paLabel: 'Pengguna Anggaran',
    bendaharaLabel: 'Bendahara Pengeluaran',
    kwitansiTerimaDari: ['BENDAHARA PENGELUARAN', 'DINAS PENDIDIKAN KOTA BATAM'],
    defaultPa: { nama: 'HENDRI ARULAN, S.Pd', nip: 'NIP. 19670119 199103 1 009' },
    defaultBendahara: { nama: 'ELDINA SRIDHANTY, SE', nip: 'NIP. 19810610 201001 2 002' },
    theme: 'onepiece',
    bendaharaIsBpp: false,
  },
  paud: {
    bpkCode: 'B02',
    paLabel: 'Kuasa Pengguna Anggaran',
    bendaharaLabel: 'Bendahara Pembantu Pengeluaran',
    kwitansiTerimaDari: [
      'BENDAHARA PEMBANTU PENGELUARAN BIDANG PEMBINAAN PAUD DAN KESETARAAN',
      'DINAS PENDIDIKAN KOTA BATAM',
    ],
    defaultPa: { nama: 'Sularno, S.Pd., M.Si', nip: 'NIP. 19690408 199303 1 010' },
    defaultBendahara: { nama: 'LIONI ASMIRELDA', nip: 'NIP. 19981102 202203 2 002' },
    theme: 'frozen',
    bendaharaIsBpp: true,
  },
  sd: {
    bpkCode: 'B03',
    paLabel: 'Kuasa Pengguna Anggaran',
    bendaharaLabel: 'Bendahara Pengeluaran Pembantu',
    kwitansiTerimaDari: [
      'BENDAHARA PEMBANTU PENGELUARAN BIDANG PEMBINAAN SEKOLAH DASAR',
      'DINAS PENDIDIKAN KOTA BATAM',
    ],
    defaultPa: { nama: 'Yusal, S.Pd., M.M', nip: 'NIP. 19700809 199304 1 002' },
    defaultBendahara: { nama: 'JULIA ARSIA NAFHASYA, S.Pd', nip: 'NIP. 19920716 201903 2 001' },
    theme: 'doraemon',
    bendaharaIsBpp: true,
  },
  smp: {
    bpkCode: 'B04',
    paLabel: 'Kuasa Pengguna Anggaran',
    bendaharaLabel: 'Bendahara Pengeluaran',
    kwitansiTerimaDari: [
      'BENDAHARA PEMBANTU PENGELUARAN BIDANG PEMBINAAN SMP',
      'DINAS PENDIDIKAN KOTA BATAM',
    ],
    defaultPa: { nama: 'Joni Satria Putra, S.Pd., M.Si', nip: 'NIP. 19730101 200502 1 006' },
    defaultBendahara: { nama: 'SHINTA WIDYASTATI', nip: 'NIP. 19790303 200502 2 005' },
    theme: 'naruto',
    bendaharaIsBpp: false,
  },
};

function getPortalAppConfig() {
  return SIPKEU_PORTAL_PROFILE[selectedPortalApp] || SIPKEU_PORTAL_PROFILE.sekretariat;
}

function getKwitansiTerimaDariHtml(cfg) {
  const lines = cfg?.kwitansiTerimaDari || SIPKEU_PORTAL_PROFILE.sekretariat.kwitansiTerimaDari;
  return '<strong>' + lines.map(l => String(l || '').trim()).filter(Boolean).join('<br>') + '</strong>';
}

function applyKwitansiTerimaDari(cfg) {
  const el = document.getElementById('kw-terima-dari');
  if (el) el.innerHTML = getKwitansiTerimaDariHtml(cfg || getPortalAppConfig());
}

function pejabatNameMatches(a, b) {
  const na = (a || '').toUpperCase().replace(/\s+/g, ' ').trim();
  const nb = (b || '').toUpperCase().replace(/\s+/g, ' ').trim();
  if (!na || !nb) return false;
  return na === nb;
}

function pejabatBelongsToPortal(pejabat, portalKey, role) {
  const nama = pejabat?.nama || '';
  if (!nama) return false;
  for (const [key, prof] of Object.entries(SIPKEU_PORTAL_PROFILE)) {
    if (key === portalKey) continue;
    const other = role === 'pa' ? prof.defaultPa : prof.defaultBendahara;
    // Hanya tolak jika nama PERSIS default portal lain (bukan fuzzy token).
    if (pejabatNameMatches(nama, other.nama)) return false;
  }
  return true;
}

function syncPortalPejabat() {
  const cfg = getPortalAppConfig();
  // Hanya pakai default jika server belum mengirim pejabat (appSettings kosong).
  let pa = appSettings.pa?.nama ? { ...appSettings.pa } : { ...cfg.defaultPa };
  let bend = appSettings.bendahara?.nama ? { ...appSettings.bendahara } : { ...cfg.defaultBendahara };
  DB.pa = pa;
  DB.bendahara = bend;
  return { pa, bendahara: bend };
}

function trxBelongsToPortal(t) {
  const code = getPortalAppConfig().bpkCode;
  const bpk = (t?.no_bpk || '').trim();
  if (!bpk) return true;
  return bpk.includes('/' + code + '/');
}

function filterPortalTransactions(list) {
  return (list || []).filter(trxBelongsToPortal);
}

function rakVersionLabel(key) {
  return RAK_VERSION_LABELS[key] || (key ? String(key).toUpperCase() : 'APBD (Murni)');
}

function gajiRakVersionLabel(key) {
  const k = String(key || '').trim();
  return GAJI_RAK_VERSION_LABELS[k] || rakVersionLabel(k);
}

function getGajiRakVersion() {
  return document.getElementById('gaji-rak-version')?.value || 'apbd';
}

function syncGajiAnggaranVersionUI() {
  const curWrap = document.getElementById('gaji-anggaran-current');
  const curLabel = document.getElementById('gaji-anggaran-current-label');
  const sel = document.getElementById('gaji-rak-version');
  const v = gajiStateCache?.version;
  if (sel && v && [...sel.options].some(o => o.value === v)) sel.value = v;
  const label = gajiStateCache?.version_label || (v ? gajiRakVersionLabel(v) : '');
  if (curWrap && curLabel) {
    if (label) {
      curWrap.style.display = '';
      curLabel.textContent = label;
    } else {
      curWrap.style.display = 'none';
    }
  }
}

function formatRakMetaSummary(meta) {
  if (!meta?.label && !meta?.version) return '';
  const label = meta.label || rakVersionLabel(meta.version);
  const rows = meta.row_count || (appSettings.rak?.length || 0);
  const parts = [label, rows ? rows + ' baris' : ''];
  if (meta.imported_at) {
    try {
      parts.push(new Date(meta.imported_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }));
    } catch (_) {}
  }
  return parts.filter(Boolean).join(' * ');
}

function updateRakMetaUI() {
  const meta = appSettings.rak_meta || {};
  const summary = formatRakMetaSummary(meta);
  const paguVer = document.getElementById('stat-pagu-version');
  if (paguVer) paguVer.textContent = summary || 'Belum ada impor anggaran';
  const curWrap = document.getElementById('import-anggaran-current');
  const curLabel = document.getElementById('import-anggaran-current-label');
  const curDetail = document.getElementById('import-anggaran-current-detail');
  if (curWrap && curLabel) {
    if (summary) {
      curWrap.style.display = '';
      curLabel.textContent = meta.label || rakVersionLabel(meta.version);
      if (curDetail) {
        curDetail.textContent = [
          meta.row_count ? meta.row_count + ' baris RAK' : '',
          meta.total_anggaran ? formatRupiah(meta.total_anggaran) : '',
        ].filter(Boolean).join(' * ');
      }
    } else {
      curWrap.style.display = 'none';
    }
  }
}

function resetAppPageUI() {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('#sidebar nav a').forEach(a => a.classList.remove('active'));
}

function markInAppSession() {
  sessionStorage.setItem('sipkeu_in_app', '1');
}

function endPortalSession() {
  sessionStorage.removeItem('sipkeu_token');
  sessionStorage.removeItem('sipkeu_app');
  sessionStorage.removeItem('sipkeu_in_app');
  invalidateTxCache();
  invalidateSettingsCache();
  invalidatePageData('dashboard', 'transaksi', 'register', 'realisasi', 'pengaturan');
}

function resolvePortalApp(serverModule) {
  const stored = sessionStorage.getItem('sipkeu_app');
  if (stored === 'kas-belanja' || stored === 'gaji-asn' || stored === 'pengaturan' || (stored && PORTAL_APPS[stored]?.available)) return stored;
  const valid = ['sekretariat', 'paud', 'sd', 'smp', 'kas-belanja', 'gaji-asn', 'pengaturan'];
  if (serverModule && valid.includes(serverModule)) return serverModule;
  return 'sekretariat';
}

function hardResetSession() {
  try { sessionStorage.clear(); } catch (_) {}
  currentUser = null;
  selectedPortalApp = 'sekretariat';
  showPortal();
  location.reload();
}

function resetAllShells() {
  document.getElementById('portal-screen')?.classList.remove('hidden');
  document.getElementById('login-screen')?.classList.add('hidden');
  document.getElementById('app-shell')?.classList.remove('visible');
  document.getElementById('kas-app-shell')?.classList.remove('visible');
  document.getElementById('gaji-app-shell')?.classList.remove('visible');
  document.getElementById('settings-app-shell')?.classList.remove('visible');
  document.getElementById('ds-loader')?.classList.add('hidden');
  document.body.classList.remove('role-admin', 'role-operator', 'perms-applied', 'gaji-app-active');
  if (isPortalHomeVisible()) setPortalHomeFx(true);
}

function clearFxCanvasHide() {
  const layer = document.getElementById('sipkeu-fx-layer');
  const canvas = document.getElementById('fx-canvas');
  canvas?.style.removeProperty('display');
  layer?.classList.remove('is-hidden');
}

function setFxLayerActive(active) {
  const layer = document.getElementById('sipkeu-fx-layer');
  if (!layer) return;
  layer.classList.toggle('is-active', !!active);
  layer.classList.toggle('is-hidden', !active);
}

function isPortalHomeVisible() {
  const portal = document.getElementById('portal-screen');
  return !!(portal && !portal.classList.contains('hidden'));
}

function setPortalHomeFx(active) {
  document.body.classList.toggle('fx-portal-home', !!active);
  document.body.classList.toggle('portal-video-mode', !!active);
  if (active && isPortalHomeVisible()) {
    // Keep home FX classes sticky while portal is on-screen
    document.body.classList.add('fx-portal-home', 'portal-video-mode');
  }
}

function fitPortalHeroVideo() {
  const v = document.getElementById('portal-hero-video');
  const screen = document.getElementById('portal-screen');
  if (!v || !screen) return;
  const apply = () => {
    const vw = v.videoWidth;
    const vh = v.videoHeight;
    const cw = screen.clientWidth || window.innerWidth;
    const ch = screen.clientHeight || window.innerHeight;
    if (!vw || !vh || !cw || !ch) return;
    const videoRatio = vw / vh;
    const boxRatio = cw / ch;
    const narrow = window.matchMedia('(max-width: 768px)').matches;
    const short = window.matchMedia('(max-height: 740px)').matches;
    const landscape = window.matchMedia('(orientation: landscape)').matches;
    v.style.objectFit = 'cover';
    if (landscape && short) {
      v.style.objectPosition = videoRatio > boxRatio ? 'center 50%' : 'center 36%';
    } else if (narrow && short) {
      v.style.objectPosition = videoRatio > boxRatio ? 'center 46%' : 'center 34%';
    } else if (videoRatio > boxRatio * 1.05) {
      v.style.objectPosition = 'center center';
    } else if (videoRatio < boxRatio * 0.95) {
      v.style.objectPosition = narrow ? 'center 36%' : 'center 40%';
    } else {
      v.style.objectPosition = narrow ? 'center 42%' : 'center 48%';
    }
    v.style.transform = 'scale(1)';
  };
  if (v.readyState >= 1) apply();
  else v.addEventListener('loadedmetadata', apply, { once: true });
}

const PORTAL_HERO_VOLUME = 0.22;
const PORTAL_HERO_FADE_MS = 1400;
let portalHeroVolRaf = 0;
let portalHeroPlayScheduled = false;
let portalHeroKickBound = false;

function markPortalHeroVideoReady(v) {
  if (!v) return;
  v.classList.add('is-ready');
}

function softSetPortalHeroVolume(v, target, durationMs) {
  if (!v) return;
  if (portalHeroVolRaf) cancelAnimationFrame(portalHeroVolRaf);
  const from = Number.isFinite(v.volume) ? v.volume : 0;
  const to = Math.max(0, Math.min(1, target));
  const dur = Math.max(120, durationMs || PORTAL_HERO_FADE_MS);
  const t0 = performance.now();
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur);
    const ease = 1 - Math.pow(1 - p, 2.4);
    v.volume = from + (to - from) * ease;
    if (p < 1) portalHeroVolRaf = requestAnimationFrame(step);
    else portalHeroVolRaf = 0;
  };
  portalHeroVolRaf = requestAnimationFrame(step);
}

function enablePortalVideoUnmuteOnGesture() {
  if (window.__portalUnmuteBound) return;
  window.__portalUnmuteBound = true;
  const unmute = () => {
    const v = document.getElementById('portal-hero-video');
    if (v && isPortalHomeVisible()) {
      v.muted = false;
      softSetPortalHeroVolume(v, PORTAL_HERO_VOLUME, PORTAL_HERO_FADE_MS);
      if (v.paused) v.play().catch(() => {});
    }
    window.__portalUnmuteBound = false;
    document.removeEventListener('pointerdown', unmute, true);
    document.removeEventListener('keydown', unmute, true);
  };
  document.addEventListener('pointerdown', unmute, true);
  document.addEventListener('keydown', unmute, true);
}

function ensurePortalHeroSource(v) {
  if (!(v instanceof HTMLVideoElement)) return false;
  const src = v.getAttribute('data-src');
  if (!src) return false;
  const current = v.querySelector('source')?.getAttribute('src') || '';
  if (v.dataset.srcBound === '1' && current === src) return true;
  while (v.firstChild) v.removeChild(v.firstChild);
  const source = document.createElement('source');
  source.src = src;
  source.type = 'video/mp4';
  v.appendChild(source);
  v.dataset.srcBound = '1';
  try { v.load(); } catch (_) {}
  return true;
}

function playPortalHeroVideo() {
  const v = document.getElementById('portal-hero-video');
  if (!v || !isPortalHomeVisible()) return;
  if (portalHeroPlayScheduled) {
    if (v.paused) v.play().catch(() => {});
    return;
  }
  portalHeroPlayScheduled = true;
  ensurePortalHeroSource(v);
  fitPortalHeroVideo();
  v.muted = true;
  v.volume = 0;
  const onReady = () => markPortalHeroVideoReady(v);
  if (v.readyState >= 2) onReady();
  else {
    v.addEventListener('loadeddata', onReady, { once: true });
    v.addEventListener('playing', onReady, { once: true });
  }
  const start = () => {
    if (!isPortalHomeVisible()) {
      portalHeroPlayScheduled = false;
      return;
    }
    const p = v.play();
    if (p && typeof p.then === 'function') {
      p.then(() => enablePortalVideoUnmuteOnGesture()).catch(() => {
        v.muted = true;
        v.play().then(() => enablePortalVideoUnmuteOnGesture()).catch(() => {
          enablePortalVideoUnmuteOnGesture();
          portalHeroPlayScheduled = false;
        });
      });
    } else {
      enablePortalVideoUnmuteOnGesture();
    }
  };
  // Tunggu idle lebih lama supaya UI portal sudah nyaman dulu
  if ('requestIdleCallback' in window) {
    requestIdleCallback(start, { timeout: 2800 });
  } else {
    setTimeout(start, 900);
  }
}

function schedulePortalHeroVideo() {
  if (portalHeroKickBound) return;
  portalHeroKickBound = true;
  let kicked = false;
  const kick = () => {
    if (kicked) return;
    kicked = true;
    playPortalHeroVideo();
  };
  const onInteract = () => kick();
  document.addEventListener('pointerdown', onInteract, { once: true, capture: true });
  document.addEventListener('keydown', onInteract, { once: true, capture: true });
  const deferMs = 2200;
  if ('requestIdleCallback' in window) {
    requestIdleCallback(() => setTimeout(kick, deferMs), { timeout: 4500 });
  } else {
    setTimeout(kick, deferMs + 400);
  }
  // Mark UI settled so cahaya console fades in without competing with first paint
  setTimeout(() => document.body.classList.add('portal-ui-settled'), 700);
}

function pausePortalHeroVideo() {
  const v = document.getElementById('portal-hero-video');
  if (!v) return;
  if (portalHeroVolRaf) {
    cancelAnimationFrame(portalHeroVolRaf);
    portalHeroVolRaf = 0;
  }
  softSetPortalHeroVolume(v, 0, 280);
  window.setTimeout(() => { try { v.pause(); } catch (_) {} }, 300);
  portalHeroPlayScheduled = false;
}

function warmPortalHeroVideo() {
  // no-op: video 8MB hanya dimuat lewat schedulePortalHeroVideo
}

let portalModulesOpen = false;
let portalLightningRaf = 0;

function resetPortalModulesReveal() {
  portalModulesOpen = false;
  document.body.classList.remove('portal-modules-open', 'portal-modules-closing');
  document.getElementById('portal-summon-zone')?.classList.remove('portal-lightning-flash');
  const btn = document.getElementById('portal-summon-btn');
  if (btn) {
    btn.setAttribute('aria-expanded', 'false');
    btn.removeAttribute('data-busy');
    btn.classList.remove('portal-summon-btn--activating');
    const icon = btn.querySelector('.portal-summon-btn-icon i');
    if (icon) icon.className = 'bi bi-lightning-charge-fill';
  }
  stopPortalLightningFx();
}

function closePortalModulesSmooth() {
  const btn = document.getElementById('portal-summon-btn');
  if (btn?.dataset.busy === '1') return;
  if (btn) {
    btn.dataset.busy = '1';
    btn.classList.remove('portal-summon-btn--activating');
    const icon = btn.querySelector('.portal-summon-btn-icon i');
    if (icon) icon.className = 'bi bi-lightning-charge-fill';
  }
  document.body.classList.remove('portal-modules-open');
  document.body.classList.add('portal-modules-closing');
  setTimeout(() => {
    portalModulesOpen = false;
    document.body.classList.remove('portal-modules-closing');
    if (btn) {
      btn.setAttribute('aria-expanded', 'false');
      btn.removeAttribute('data-busy');
    }
  }, 360);
}

const CAHAYA_POS_KEY = 'cahaya-console-pos';

function cahayaConsoleBox() {
  return document.getElementById('cahaya-console');
}

function clampCahayaPos(left, top, box) {
  const w = box.offsetWidth || 300;
  const h = box.offsetHeight || 200;
  const maxL = Math.max(8, window.innerWidth - w - 8);
  const maxT = Math.max(8, window.innerHeight - h - 8);
  return {
    left: Math.min(maxL, Math.max(8, left)),
    top: Math.min(maxT, Math.max(8, top))
  };
}

function applyCahayaPos(box, left, top) {
  const pos = clampCahayaPos(left, top, box);
  box.style.left = pos.left + 'px';
  box.style.top = pos.top + 'px';
  box.style.right = 'auto';
  try { localStorage.setItem(CAHAYA_POS_KEY, JSON.stringify(pos)); } catch (_) {}
}

function restoreCahayaPos(box) {
  if (!box || box.classList.contains('is-open')) return;
  try {
    const raw = localStorage.getItem(CAHAYA_POS_KEY);
    if (!raw) return;
    const pos = JSON.parse(raw);
    if (typeof pos.left === 'number' && typeof pos.top === 'number') {
      applyCahayaPos(box, pos.left, pos.top);
    }
  } catch (_) {}
}

function ensureCahayaFrameLoaded(force) {
  const box = cahayaConsoleBox();
  const frame = document.getElementById('cahaya-frame');
  if (!(frame instanceof HTMLIFrameElement)) return;
  const wantEmbed = !box?.classList.contains('is-open');
  const base = '/cahaya/?v=1.1.6';
  const next = wantEmbed ? base + '&embed=1' : base;
  const blank = !frame.src || frame.src === 'about:blank' || frame.src.endsWith('about:blank');
  if (force || blank || !frame.src.includes('v=1.1.6') || (frame.src.includes('embed=1') !== wantEmbed)) {
    frame.src = next;
  }
  box?.classList.add('is-loaded');
}

function openCahayaNewTab() {
  window.open('/cahaya/?v=1.1.6', '_blank', 'noopener');
}

function toggleCahayaConsole() {
  const box = cahayaConsoleBox();
  const btn = document.getElementById('cahaya-expand-btn');
  if (!box || !btn) return;
  const open = box.classList.toggle('is-open');
  btn.textContent = open ? 'Tutup' : 'Perbesar';
  if (open) {
    box.dataset.savedLeft = box.style.left || '';
    box.dataset.savedTop = box.style.top || '';
    box.style.left = '';
    box.style.top = '';
    box.style.right = '';
  } else if (box.dataset.savedLeft) {
    applyCahayaPos(box, parseFloat(box.dataset.savedLeft) || 8, parseFloat(box.dataset.savedTop) || 8);
  } else {
    restoreCahayaPos(box);
  }
  ensureCahayaFrameLoaded(true);
}

function initCahayaConsoleDrag() {
  const box = cahayaConsoleBox();
  const bar = box?.querySelector('.cahaya-console-bar');
  const tabBtn = document.getElementById('cahaya-tab-btn');
  if (!box || !(bar instanceof HTMLElement)) return;
  tabBtn?.addEventListener('click', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();
    openCahayaNewTab();
  });
  // Muat game hanya saat user menyentuh konsol — tidak membebani portal awal
  box.addEventListener('pointerenter', () => ensureCahayaFrameLoaded(false), { once: true });
  box.addEventListener('focusin', () => ensureCahayaFrameLoaded(false), { once: true });
  restoreCahayaPos(box);
  window.addEventListener('resize', () => restoreCahayaPos(box));

  let drag = null;
  const onMove = (ev) => {
    if (!drag || box.classList.contains('is-open')) return;
    applyCahayaPos(box, ev.clientX - drag.dx, ev.clientY - drag.dy);
  };
  const onUp = () => {
    if (!drag) return;
    drag = null;
    box.classList.remove('is-dragging');
    window.removeEventListener('pointermove', onMove);
    window.removeEventListener('pointerup', onUp);
  };
  bar.addEventListener('pointerdown', (ev) => {
    if (box.classList.contains('is-open')) return;
    if (ev.target.closest('.cahaya-console-btn')) return;
    ev.preventDefault();
    ensureCahayaFrameLoaded(false);
    const rect = box.getBoundingClientRect();
    drag = { dx: ev.clientX - rect.left, dy: ev.clientY - rect.top };
    box.classList.add('is-dragging');
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });
}

window.ensureCahayaFrameLoaded = ensureCahayaFrameLoaded;
window.toggleCahayaConsole = toggleCahayaConsole;
initCahayaConsoleDrag();


function ensurePortalModulesVisible() {
  try {
    if (!document.getElementById('portal-screen') || document.getElementById('portal-screen').classList.contains('hidden')) return;
    if (portalModulesOpen) return;
    portalModulesOpen = true;
    document.body.classList.add('portal-modules-open');
    document.body.classList.remove('portal-modules-closing');
    const btn = document.getElementById('portal-summon-btn');
    if (btn) {
      btn.setAttribute('aria-expanded', 'true');
      btn.removeAttribute('data-busy');
      btn.classList.remove('portal-summon-btn--activating');
      const icon = btn.querySelector('.portal-summon-btn-icon i');
      if (icon) icon.className = 'bi bi-chevron-down';
    }
  } catch (_) {}
}

function togglePortalModules() {
  if (!isPortalHomeVisible()) return;
  const btn = document.getElementById('portal-summon-btn');
  if (btn?.dataset.busy === '1') return;
  const opening = !portalModulesOpen;
  if (opening) {
    portalModulesOpen = true;
    document.body.classList.add('portal-modules-open');
    if (btn) {
      btn.dataset.busy = '1';
      btn.setAttribute('aria-expanded', 'true');
      btn.classList.remove('portal-summon-btn--activating');
      const icon = btn.querySelector('.portal-summon-btn-icon i');
      if (icon) icon.className = 'bi bi-chevron-down';
      requestAnimationFrame(() => btn.removeAttribute('data-busy'));
    }
    playPortalLightningBurst();
  } else {
    closePortalModulesSmooth();
  }
}

function stopPortalLightningFx() {
  if (portalLightningRaf) cancelAnimationFrame(portalLightningRaf);
  portalLightningRaf = 0;
  const canvas = document.getElementById('portal-lightning-canvas');
  if (!canvas) return;
  canvas.classList.remove('portal-lightning-live');
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function buildLightningSegments(x1, y1, x2, y2, displace) {
  if (displace < 2) return [{ x: x1, y: y1 }, { x: x2, y: y2 }];
  const midX = (x1 + x2) / 2 + (Math.random() - 0.5) * displace;
  const midY = (y1 + y2) / 2 + (Math.random() - 0.5) * displace * 0.35;
  const left = buildLightningSegments(x1, y1, midX, midY, displace / 2);
  const right = buildLightningSegments(midX, midY, x2, y2, displace / 2);
  return left.slice(0, -1).concat(right);
}

function drawLightningBolt(ctx, segments, alpha, width, color) {
  if (segments.length < 2) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = color;
  ctx.shadowBlur = width * 3;
  ctx.beginPath();
  ctx.moveTo(segments[0].x, segments[0].y);
  for (let i = 1; i < segments.length; i++) ctx.lineTo(segments[i].x, segments[i].y);
  ctx.stroke();
  ctx.restore();
}

function playPortalLightningBurst() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) return;
  const canvas = document.getElementById('portal-lightning-canvas');
  const btn = document.getElementById('portal-summon-btn');
  if (!canvas || !btn) return;
  stopPortalLightningFx();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(window.innerWidth * dpr);
  canvas.height = Math.floor(window.innerHeight * dpr);
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  canvas.classList.add('portal-lightning-live');
  const summonZone = document.getElementById('portal-summon-zone');
  summonZone?.classList.add('portal-lightning-flash');

  const rect = btn.getBoundingClientRect();
  const targetX = rect.left + rect.width / 2;
  const targetY = rect.top + rect.height / 2;
  const bolts = [];
  const boltCount = window.innerWidth < 768 ? 2 : 3;
  for (let i = 0; i < boltCount; i++) {
    const startX = targetX + (Math.random() - 0.5) * window.innerWidth * 0.35;
    const startY = -20 - Math.random() * 80;
    bolts.push({
      main: buildLightningSegments(startX, startY, targetX + (Math.random() - 0.5) * 48, targetY, 120 + Math.random() * 60),
      branches: [],
    });
    if (Math.random() > 0.35) {
      const main = bolts[bolts.length - 1].main;
      const idx = Math.floor(main.length * (0.35 + Math.random() * 0.35));
      const p = main[idx];
      if (p) {
        bolts[bolts.length - 1].branches.push(
          buildLightningSegments(p.x, p.y, p.x + (Math.random() - 0.5) * 140, p.y + 60 + Math.random() * 80, 40)
        );
      }
    }
  }

  let start = 0;
  const duration = 260;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const tick = (ts) => {
    if (!start) start = ts;
    const elapsed = ts - start;
    const progress = Math.min(elapsed / duration, 1);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    const fadeIn = Math.min(elapsed / 40, 1);
    const fadeOut = progress > 0.3 ? easeOutCubic(1 - (progress - 0.3) / 0.7) : 1;
    const fade = fadeIn * fadeOut;
    bolts.forEach((bolt, bi) => {
      const flicker = 0.88 + Math.sin(elapsed * 0.04 + bi * 1.2) * 0.12;
      drawLightningBolt(ctx, bolt.main, fade * flicker, 2 + bi * 0.12, 'rgba(125, 211, 252, 0.85)');
      drawLightningBolt(ctx, bolt.main, fade * flicker * 0.35, 3.5 + bi * 0.3, 'rgba(14, 116, 144, 0.2)');
      bolt.branches.forEach((branch) => {
        drawLightningBolt(ctx, branch, fade * flicker * 0.5, 1, 'rgba(56, 189, 248, 0.55)');
      });
    });
    if (elapsed < duration) {
      portalLightningRaf = requestAnimationFrame(tick);
    } else {
      portalLightningRaf = 0;
      canvas.classList.remove('portal-lightning-live');
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      setTimeout(() => summonZone?.classList.remove('portal-lightning-flash'), 40);
    }
  };
  portalLightningRaf = requestAnimationFrame(tick);
}


/* Portal FX helpers — canvas battle FX removed; keep safe stop/start stubs for login/home */
let portalFxRaf = 0;
let portalBurstRaf = 0;
let battleLayoutRaf = 0;
let portalFxActive = false;

function stopPortalFx() {
  if (portalFxRaf) cancelAnimationFrame(portalFxRaf);
  portalFxRaf = 0;
  portalFxActive = false;
  try {
    document.getElementById('sipkeu-fx-layer')?.classList.remove('is-canvas-live');
    const canvas = document.getElementById('fx-canvas');
    if (canvas) {
      canvas.style.display = 'none';
      if (canvas._fxResizeHandler) {
        window.removeEventListener('resize', canvas._fxResizeHandler);
        canvas._fxResizeHandler = null;
      }
    }
    const vignette = document.querySelector('#sipkeu-fx-layer .portal-fx-vignette');
    if (vignette) vignette.style.display = 'none';
  } catch (_) {}
}

function stopBattleLayoutSync() {
  if (battleLayoutRaf) cancelAnimationFrame(battleLayoutRaf);
  battleLayoutRaf = 0;
}

function stopPortalBurstFx() {
  if (portalBurstRaf) cancelAnimationFrame(portalBurstRaf);
  portalBurstRaf = 0;
  stopBattleLayoutSync();
  try {
    document.querySelectorAll('.fx-burst-canvas').forEach((c) => {
      c.style.display = 'none';
      const ctx = c.getContext && c.getContext('2d');
      if (ctx && c.width) ctx.clearRect(0, 0, c.width, c.height);
    });
  } catch (_) {}
}

function startPortalBurstFx() {
  /* no-op: hero video replaces canvas burst FX */
}

function startBattleLayoutSync() {
  /* no-op: battle layout sync retired with canvas FX */
}

function stopAllPortalFx() {
  resetPortalModulesReveal();
  setPortalHomeFx(false);
  document.body.classList.remove('portal-ui-settled');
  pausePortalHeroVideo();
  portalHeroKickBound = false;
  setFxLayerActive(false);
  stopPortalFx();
  stopPortalBurstFx();
  stopBattleLayoutSync();
}

function currentFxHost() {
  if (!isPortalHomeVisible()) return null;
  return { opacity: 1, vignette: true };
}

function showPortal() {
  resetAllShells();
  clearPortalThemes(document.body);
  clearPortalThemes(document.getElementById('login-screen'));
  exitPortalApp();
  resetAppPageUI();
  selectedPortalApp = 'sekretariat';
  loadPortalStatus();
  const portal = document.getElementById('portal-screen');
  if (portal) portal.scrollTop = 0;
  resetPortalModulesReveal();
  setPortalHomeFx(true);
  applyPortalUiMode('portal-home');
  clearFxCanvasHide();
  schedulePortalHeroVideo();
  schedulePortalFx();
  updateSkipLinkTarget();

  // Pastikan kartu modul terlihat setelah home siap (hindari 'tidak bisa masuk')
  try {
    if (typeof ensurePortalModulesVisible === 'function') {
      requestAnimationFrame(() => ensurePortalModulesVisible());
    }
  } catch (_) {}
}

function bindPortalFxVisibility() {
  if (window.__portalFxVisBound) return;
  window.__portalFxVisBound = true;
  document.addEventListener('visibilitychange', () => {
    document.body.classList.toggle('fx-paused', document.hidden);
    if (document.hidden) pausePortalHeroVideo();
    else if (isPortalHomeVisible()) playPortalHeroVideo();
  });
  window.addEventListener('resize', () => {
    if (isPortalHomeVisible()) fitPortalHeroVideo();
  });
  window.addEventListener('orientationchange', () => {
    window.setTimeout(() => {
      if (isPortalHomeVisible()) fitPortalHeroVideo();
    }, 120);
  });
  window.visualViewport?.addEventListener('resize', () => {
    if (isPortalHomeVisible()) fitPortalHeroVideo();
  });
}

function schedulePortalFx() {
  bindPortalFxVisibility();
  if (!isPortalHomeVisible()) {
    stopAllPortalFx();
    return;
  }
  setPortalHomeFx(true);
  schedulePortalHeroVideo();
  if (document.getElementById('portal-hero-video')) {
    setFxLayerActive(false);
    stopPortalFx();
    stopPortalBurstFx();
    return;
  }
  const host = currentFxHost();
  if (!host) {
    stopAllPortalFx();
    return;
  }
  setFxLayerActive(true);
  clearFxCanvasHide();
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.getElementById('sipkeu-fx-layer')?.classList.remove('is-canvas-live');
    stopPortalBurstFx();
    stopBattleLayoutSync();
    return;
  }
  stopPortalFx();
  stopPortalBurstFx();
  stopBattleLayoutSync();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    startPortalBurstFx();
    startBattleLayoutSync();
    const layer = document.getElementById('sipkeu-fx-layer');
    const vignette = document.querySelector('#sipkeu-fx-layer .portal-fx-vignette');
    layer?.classList.add('is-canvas-live');
    if (vignette) vignette.style.display = 'block';
  }));
}

let portalStatusCache = {};
let portalStatusFetchedAt = 0;

function isPortalEnabledPublic(id) {
  if (id === 'pengaturan') return true;
  const st = portalStatusCache[id];
  return st?.enabled !== false;
}

async function loadPortalStatus(force = false) {
  const now = Date.now();
  if (!force && portalStatusFetchedAt && now - portalStatusFetchedAt < PORTAL_STATUS_CACHE_MS) {
    applyPortalStatusUI();
    return;
  }
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 8000);
    const res = await fetch(API + '/portals/status', { cache: 'no-store', signal: ctrl.signal });
    clearTimeout(timer);
    const data = await res.json();
    portalStatusCache = data.portals || {};
    portalStatusFetchedAt = Date.now();
    if (data.tahun_anggaran) applySipkeuTahun(data.tahun_anggaran);
    if (data.portal_hero) applyPortalHeroMeta(data.portal_hero);
    applyPortalStatusUI();
  } catch (e) {
    console.warn('Gagal memuat status portal:', e);
    if (portalStatusFetchedAt) applyPortalStatusUI();
  }
}

function applyPortalStatusUI() {
  document.querySelectorAll('.portal-app-card[data-portal-id]').forEach(card => {
    const id = card.dataset.portalId;
    const on = isPortalEnabledPublic(id);
    card.classList.toggle('portal-active', on);
    card.classList.toggle('portal-disabled', !on);
    const badge = card.querySelector('.portal-badge');
    const action = card.querySelector('.portal-app-action');
    if (badge) {
      badge.className = 'portal-badge ' + (on ? 'portal-badge-live' : 'portal-badge-off');
      badge.textContent = on ? 'Aktif' : 'Nonaktif';
    }
    if (action) {
      action.innerHTML = on
        ? 'Buka Aplikasi <i class="bi bi-arrow-right"></i>'
        : 'Dinonaktifkan <i class="bi bi-lock-fill"></i>';
    }
  });
}

const PORTAL_THEME_CLASSES = ['theme-inuyasha', 'theme-gundam', 'theme-gaji', 'theme-doraemon', 'theme-shinchan', 'theme-onepiece', 'theme-frozen', 'theme-naruto', 'theme-settings', 'theme-sao'];

const PORTAL_UI_MODE_KEY = 'sipkeu_portal_ui_mode_';
const PORTAL_UI_PREF_KEY = 'sipkeu_portal_ui_pref_';

function resolvePortalUiId(groupEl) {
  const fixed = groupEl?.dataset?.portalUi;
  if (fixed && fixed !== 'app-dynamic') return fixed;
  return selectedPortalApp || 'sekretariat';
}

function getSystemColorMode() {
  try {
    return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

function getPortalUiPref(portalId) {
  const pid = portalId || 'portal-home';
  let pref = localStorage.getItem(PORTAL_UI_PREF_KEY + pid);
  if (pref === 'system') {
    pref = getSystemColorMode();
    try { localStorage.setItem(PORTAL_UI_PREF_KEY + pid, pref); } catch (_) {}
  }
  if (pref === 'light' || pref === 'dark') return pref;
  const legacy = localStorage.getItem(PORTAL_UI_MODE_KEY + pid);
  if (legacy === 'light' || legacy === 'dark') return legacy;
  return 'dark';
}

function getPortalUiMode(portalId) {
  const pref = getPortalUiPref(portalId);
  return pref === 'light' ? 'light' : 'dark';
}

function setPortalUiMode(mode, portalId) {
  const pid = portalId || resolvePortalUiId(document.querySelector('.spatial-ui-mode'));
  const pref = mode === 'light' ? 'light' : 'dark';
  localStorage.setItem(PORTAL_UI_PREF_KEY + pid, pref);
  localStorage.setItem(PORTAL_UI_MODE_KEY + pid, pref);
  applyPortalUiMode(pid);
}

function syncPortalUiModeButtons(portalId, pref) {
  const active = pref === 'light' ? 'light' : 'dark';
  document.querySelectorAll('.spatial-ui-mode').forEach(group => {
    if (resolvePortalUiId(group) !== portalId) return;
    group.querySelectorAll('.spatial-ui-mode-btn').forEach(btn => {
      const on = btn.dataset.mode === active;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  });
}

function updateSkipLinkTarget() {
  const a = document.querySelector('.skip-to-content');
  if (!a) return;
  const visible = (id) => {
    const el = document.getElementById(id);
    return el && el.classList.contains('visible');
  };
  if (visible('gaji-app-shell') && document.getElementById('gaji-main')) a.href = '#gaji-main';
  else if (visible('kas-app-shell') && document.getElementById('kas-main')) a.href = '#kas-main';
  else if (visible('settings-app-shell')) a.href = '#settings-app-shell';
  else if (visible('app-shell') && document.getElementById('main')) a.href = '#main';
  else if (document.getElementById('login-screen') && !document.getElementById('login-screen').classList.contains('hidden')) a.href = '#login-screen';
  else a.href = '#portal-screen';
}

function applyPortalUiMode(portalId) {
  const pid = portalId || selectedPortalApp || 'portal-home';
  const pref = getPortalUiPref(pid);
  const mode = pref === 'light' ? 'light' : 'dark';
  document.body.dataset.uiMode = mode;
  document.body.dataset.uiPref = pref;
  document.body.dataset.theme = mode;
  document.body.dataset.spatialUi = '1';
  document.body.dataset.portalUi = pid;
  document.documentElement.dataset.uiMode = mode;
  document.documentElement.dataset.uiPref = pref;
  document.documentElement.dataset.theme = mode;
  document.documentElement.style.colorScheme = mode;
  syncPortalUiModeButtons(pid, pref);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.content = mode === 'light' ? '#F8FAFC' : '#080D1C';
  if (typeof destroyRealisasiCharts === 'function' && document.getElementById('page-realisasi')?.classList.contains('active') && realisasiReportCache) {
    renderRealisasiCharts(realisasiReportCache).catch(() => {});
  }
  updateSkipLinkTarget();
  if (typeof syncDashThemeBanner === 'function') syncDashThemeBanner();
}

function initPortalUiModeSystem() {
  if (document.documentElement.dataset.portalUiInited) return;
  document.documentElement.dataset.portalUiInited = '1';
  document.querySelectorAll('.spatial-ui-mode').forEach(group => {
    group.querySelectorAll('.spatial-ui-mode-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const mode = btn.dataset.mode === 'light' ? 'light' : 'dark';
        setPortalUiMode(mode, resolvePortalUiId(group));
      });
    });
  });
  applyPortalUiMode('portal-home');
}

function isAdminOnlyPortal(id) {
  return id === 'kas-belanja' || id === 'gaji-asn';
}
function clearPortalThemes(el) {
  if (el) el.classList.remove(...PORTAL_THEME_CLASSES);
}
function portalThemeClass(appKey) {
  if (appKey === 'pengaturan') return 'theme-sao';
  const prof = SIPKEU_PORTAL_PROFILE[appKey];
  const theme = prof?.theme || (appKey === 'kas-belanja' ? 'gundam' : appKey === 'gaji-asn' ? 'gaji' : '');
  return theme ? 'theme-' + theme : '';
}
function applyPortalTheme(el, appKey) {
  if (!el) return;
  clearPortalThemes(el);
  const cls = portalThemeClass(appKey);
  if (cls) el.classList.add(cls);
}

function showLogin(appKey) {
  const nextApp = appKey || 'sekretariat';
  sessionStorage.removeItem('sipkeu_token');
  sessionStorage.removeItem('sipkeu_in_app');
  selectedPortalApp = nextApp;
  sessionStorage.setItem('sipkeu_app', selectedPortalApp);
  resetPortalLocalState();
  const app = PORTAL_APPS[selectedPortalApp] || PORTAL_APPS.sekretariat;
  document.getElementById('login-app-label').textContent = app.label;
  document.getElementById('login-app-desc').textContent = 'Dinas Pendidikan Kota Batam * Tahun Anggaran ' + sipkeuTahun();
  applyPortalTheme(document.getElementById('login-screen'), selectedPortalApp);
  applyPortalTheme(document.body, selectedPortalApp);
  applyPortalUiMode(selectedPortalApp);
  document.getElementById('portal-screen')?.classList.add('hidden');
  document.getElementById('login-screen')?.classList.remove('hidden');
  document.getElementById('app-shell')?.classList.remove('visible');
  document.getElementById('kas-app-shell')?.classList.remove('visible');
  document.getElementById('gaji-app-shell')?.classList.remove('visible');
  document.getElementById('settings-app-shell')?.classList.remove('visible');
  document.getElementById('ds-loader')?.classList.add('hidden');
  resetAppPageUI();
  currentUser = null;
  document.body.classList.remove('role-admin', 'role-operator', 'perms-applied');
  document.getElementById('login-error')?.classList.remove('show');
  resetPwdField('login-password');
  stopAllPortalFx();
}

function resetPwdField(inputId) {
  const input = document.getElementById(inputId);
  if (!input) return;
  input.type = 'password';
  const btn = document.querySelector(`.pwd-toggle-btn[data-pwd-target="${inputId}"]`);
  if (btn) {
    const icon = btn.querySelector('i');
    if (icon) icon.className = 'bi bi-eye';
    btn.setAttribute('aria-pressed', 'false');
    btn.setAttribute('aria-label', 'Tampilkan password');
  }
}

function openPortalApp(appKey) {
  const app = PORTAL_APPS[appKey];
  if (!app) return;
  if (appKey !== 'pengaturan' && !isPortalEnabledPublic(appKey)) {
    showToast('Portal "' + (app.label || appKey) + '" dinonaktifkan Super Admin', 'warning');
    return;
  }
  sessionStorage.removeItem('sipkeu_token');
  sessionStorage.removeItem('sipkeu_in_app');
  sessionStorage.setItem('sipkeu_app', appKey);
  if (app.available) {
    showLogin(appKey);
    document.getElementById('login-username')?.focus();
    return;
  }
  document.getElementById('portal-soon-title').textContent = app.label;
  document.getElementById('portal-soon-body').innerHTML = app.soonMsg || 'Aplikasi sedang dalam pengembangan.';
  new bootstrap.Modal(document.getElementById('modalPortalSoon')).show();
}

function backToPortal() {
  showPortal();
}

// ── Auth ─────────────────────────────────────────────────────────────────
function authHeaders(extra = {}) {
  const h = { ...extra };
  const token = sessionStorage.getItem('sipkeu_token');
  if (token) h['Authorization'] = 'Bearer ' + token;
  if (selectedPortalApp && !isAdminOnlyPortal(selectedPortalApp)) {
    h['X-SIPKEU-App'] = selectedPortalApp;
  }
  return h;
}

async function apiFetch(path, options = {}) {
  const url = path.startsWith('http') || path.startsWith('/') ? path : API + path;
  const method = String(options.method || 'GET').toUpperCase();
  const dedupeKey = method === 'GET' ? url + '|' + (selectedPortalApp || '') : '';

  const runFetch = async (attempt = 0) => {
    const headers = authHeaders(options.headers || {});
    if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const ctrl = new AbortController();
    const extSignal = options.signal;
    if (extSignal) {
      if (extSignal.aborted) ctrl.abort();
      else extSignal.addEventListener('abort', () => ctrl.abort(), { once: true });
    }
    const timeoutMs = options.timeoutMs ?? API_FETCH_TIMEOUT_MS;
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    try {
      const res = await fetch(url, { cache: 'no-store', ...options, headers, signal: ctrl.signal });
      if (res.status === 401 && !url.includes('/auth/login')) {
        endPortalSession();
        showPortal();
        throw new Error('Sesi berakhir, silakan login kembali');
      }
      return res;
    } catch (err) {
      const timedOut = err && err.name === 'AbortError' && !extSignal?.aborted;
      const network = err && (err.name === 'TypeError' || timedOut);
      if (network && attempt < API_FETCH_MAX_RETRY) {
        await new Promise(r => setTimeout(r, 350 * (attempt + 1)));
        return runFetch(attempt + 1);
      }
      if (timedOut) throw new Error('Permintaan timeout — server lambat atau tidak merespons.');
      throw err;
    } finally {
      clearTimeout(timer);
    }
  };

  if (dedupeKey && _inflightFetches.has(dedupeKey)) {
    return _inflightFetches.get(dedupeKey);
  }
  const promise = runFetch().finally(() => { if (dedupeKey) _inflightFetches.delete(dedupeKey); });
  if (dedupeKey) _inflightFetches.set(dedupeKey, promise);
  return promise;
}

async function parseJsonResponse(res) {
  const text = await res.text();
  let result = {};
  if (text) {
    try {
      result = JSON.parse(text);
    } catch (_) {
      const snippet = text.trim().slice(0, 160);
      throw new Error(snippet || `HTTP ${res.status}`);
    }
  }
  if (!res.ok) {
    throw new Error(result.error || result.message || `HTTP ${res.status}`);
  }
  return result;
}

function b64EncodeJson(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach(b => { bin += String.fromCharCode(b); });
  return btoa(bin);
}

async function postImportTx(item) {
  const paths = [
    { url: API + '/tx/push', body: JSON.stringify(item) },
    { url: API + '/tx/push', body: JSON.stringify({ enc: b64EncodeJson(item) }) },
  ];
  let lastErr;
  for (const p of paths) {
    try {
      const res = await apiFetch(p.url, { method: 'POST', body: p.body, timeoutMs: 120000 });
      return await parseJsonResponse(res);
    } catch (e) {
      lastErr = e;
      if (!/forbidden/i.test(String(e?.message || ''))) throw e;
    }
  }
  throw lastErr || new Error('Import gagal');
}

function isAdmin() { return currentUser?.role === 'admin'; }

function canDo(perm) {
  if (!currentUser) return false;
  if (currentUser.role === 'admin' || currentUser.role === 'settings-admin') return true;
  return !!currentUser.permissions?.[perm];
}

function canAccessTransaksi() {
  return canDo('add_transaksi') || canDo('edit_transaksi') || canDo('delete_transaksi')
    || canDo('cetak_kwitansi') || canDo('cetak_np2d') || canDo('export_transaksi') || canDo('import_transaksi');
}

function applyPermissionUI() {
  document.querySelectorAll('#app-shell [data-perm]').forEach(el => {
    el.classList.toggle('perm-on', canDo(el.dataset.perm));
  });
  document.body.classList.add('perms-applied');
  const tools = document.querySelector('.trx-admin-tools');
  if (tools) tools.style.display = tools.querySelector('[data-perm].perm-on') ? 'flex' : 'none';
  const formSection = document.getElementById('trx-form-panel');
  if (formSection) formSection.style.display = canDo('add_transaksi') ? '' : 'none';
  const opHint = document.getElementById('trx-operator-hint');
  if (opHint) opHint.style.display = (!isAdmin() && canDo('add_transaksi')) ? '' : 'none';
}

function showApp() {
  document.getElementById('portal-screen')?.classList.add('hidden');
  document.getElementById('login-screen')?.classList.add('hidden');
  document.getElementById('app-shell')?.classList.add('visible');
  document.getElementById('kas-app-shell')?.classList.remove('visible');
  document.getElementById('gaji-app-shell')?.classList.remove('visible');
  document.getElementById('settings-app-shell')?.classList.remove('visible');
  stopAllPortalFx();
  document.body.classList.remove('gaji-app-active');
  applyPortalTheme(document.body, selectedPortalApp);
  applyPortalUiMode(selectedPortalApp);
  applyRoleUI();
}

function showKasApp() {
  document.getElementById('portal-screen')?.classList.add('hidden');
  document.getElementById('login-screen')?.classList.add('hidden');
  document.getElementById('app-shell')?.classList.remove('visible');
  document.getElementById('gaji-app-shell')?.classList.remove('visible');
  document.getElementById('settings-app-shell')?.classList.remove('visible');
  document.getElementById('kas-app-shell')?.classList.add('visible');
  stopAllPortalFx();
  document.body.classList.remove('fx-portal-home', 'portal-video-mode', 'gaji-app-active');
  clearPortalThemes(document.body);
  document.body.classList.add('theme-gundam');
  applyPortalUiMode('kas-belanja');
  if (currentUser) {
    const parts = (currentUser.name || 'AD').split(/\s+/);
    const av = document.getElementById('kas-user-avatar');
    if (av) av.textContent = (parts[0]?.[0] || 'A') + (parts[1]?.[0] || 'D');
    const el = document.getElementById('kas-sidebar-user');
    if (el) el.textContent = `${currentUser.name} * ${isAdmin() ? 'Administrator' : 'Operator'}`;
  }
}

function showGajiApp() {
  document.getElementById('portal-screen')?.classList.add('hidden');
  document.getElementById('login-screen')?.classList.add('hidden');
  document.getElementById('app-shell')?.classList.remove('visible');
  document.getElementById('kas-app-shell')?.classList.remove('visible');
  document.getElementById('settings-app-shell')?.classList.remove('visible');
  document.getElementById('gaji-app-shell')?.classList.add('visible');
  stopAllPortalFx();
  document.body.classList.remove('fx-portal-home', 'portal-video-mode');
  clearPortalThemes(document.body);
  document.body.classList.add('theme-gaji', 'gaji-app-active');
  applyPortalUiMode('gaji-asn');
  if (currentUser) {
    const parts = (currentUser.name || 'AD').split(/\s+/);
    const av = document.getElementById('gaji-user-avatar');
    if (av) av.textContent = (parts[0]?.[0] || 'A') + (parts[1]?.[0] || 'D');
    const el = document.getElementById('gaji-sidebar-user');
    const roleEl = document.getElementById('gaji-sidebar-role');
    if (el) el.textContent = currentUser.name || 'Pengguna';
    if (roleEl) roleEl.textContent = isAdmin() ? 'Administrator' : 'Operator';
  }
}

function showSettingsApp() {
  closeSettingsMobileSidebar();
  document.getElementById('portal-screen')?.classList.add('hidden');
  document.getElementById('login-screen')?.classList.add('hidden');
  document.getElementById('app-shell')?.classList.remove('visible');
  document.getElementById('kas-app-shell')?.classList.remove('visible');
  document.getElementById('gaji-app-shell')?.classList.remove('visible');
  document.getElementById('settings-app-shell')?.classList.add('visible');
  document.getElementById('ds-loader')?.classList.add('hidden');
  stopAllPortalFx();
  clearPortalThemes(document.body);
  document.body.classList.remove('gaji-app-active');
  document.body.classList.add('theme-sao');
  applyPortalUiMode('pengaturan');
  const el = document.getElementById('settings-user-label');
  if (el && currentUser) el.textContent = (currentUser.name || '—') + ' * Super Admin';
}

const SETTINGS_PORTAL_IDS = ['sekretariat', 'paud', 'sd', 'smp', 'kas-belanja', 'gaji-asn'];
const SETTINGS_PORTAL_LABELS = {
  sekretariat: 'Sekretariat',
  paud: 'PAUD',
  sd: 'SD',
  smp: 'SMP',
  'kas-belanja': 'Kas Belanja',
  'gaji-asn': 'Gaji ASN',
};
const OPERATOR_PERM_DEFS = [
  { key: 'view_dashboard', label: 'Lihat Dashboard' },
  { key: 'view_rekap', label: 'Lihat Realisasi' },
  { key: 'view_pejabat', label: 'Lihat Pejabat Keuangan' },
  { key: 'add_transaksi', label: 'Tambah Transaksi' },
  { key: 'edit_transaksi', label: 'Edit Transaksi' },
  { key: 'delete_transaksi', label: 'Hapus Transaksi (per baris)' },
  { key: 'delete_bulk', label: 'Hapus Terpilih (bulk)' },
  { key: 'delete_all', label: 'Hapus Semua Transaksi' },
  { key: 'export_transaksi', label: 'Ekspor Excel' },
  { key: 'import_transaksi', label: 'Impor Excel' },
  { key: 'import_anggaran', label: 'Impor Anggaran & Kegiatan' },
  { key: 'view_register', label: 'Register Pengeluaran' },
  { key: 'cetak_kwitansi', label: 'Cetak Kwitansi' },
  { key: 'cetak_np2d', label: 'Cetak NP2D' },
];

let systemSettingsCache = null;
let sysActiveAdminPortal = 'sekretariat';

function togglePwdVisible(inputId, btn) {
  const input = document.getElementById(inputId);
  if (!input || !btn) return;
  const reveal = input.type === 'password';
  input.type = reveal ? 'text' : 'password';
  input.classList.toggle('pwd-field', true);
  const icon = btn.querySelector('i');
  if (icon) icon.className = reveal ? 'bi bi-eye-slash' : 'bi bi-eye';
  btn.setAttribute('aria-pressed', reveal ? 'true' : 'false');
  btn.setAttribute('aria-label', reveal ? 'Sembunyikan password' : 'Tampilkan password');
}

function initPwdToggleButtons() {
  if (window.__pwdToggleBound) return;
  window.__pwdToggleBound = true;
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.pwd-toggle-btn');
    if (!btn) return;
    e.preventDefault();
    e.stopPropagation();
    const inputId = btn.dataset.pwdTarget || btn.closest('.pwd-toggle-wrap')?.querySelector('input')?.id;
    if (inputId) togglePwdVisible(inputId, btn);
  });
}

function pwdFieldHtml(inputId, placeholder) {
  return `<div class="pwd-toggle-wrap">
    <input type="password" class="form-control pwd-field" id="${inputId}" placeholder="${placeholder || ''}">
    <button type="button" class="pwd-toggle-btn" data-pwd-target="${inputId}" aria-label="Tampilkan password" aria-pressed="false"><i class="bi bi-eye"></i></button>
  </div>`;
}

function escHtml(s) {
  return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
}

function initDefaultSystemSettingsCache() {
  systemSettingsCache = {
    settings_portal_username: '199010132019031001',
    settings_portal_name: 'Administrator Sistem SIPKEU',
    settings_portal_password: '********',
    portals: {},
    operator_perms: {},
    portal_status: {},
  };
  const defaultPerms = {};
  OPERATOR_PERM_DEFS.forEach(def => {
    defaultPerms[def.key] = ['add_transaksi', 'edit_transaksi', 'delete_transaksi', 'view_register', 'cetak_kwitansi', 'cetak_np2d'].includes(def.key);
  });
  SETTINGS_PORTAL_IDS.forEach(id => {
    systemSettingsCache.portals[id] = {
      admin_username: 'admin', admin_password: '********', admin_name: 'Administrator SIPKEU',
      operator_username: isAdminOnlyPortal(id) ? '' : 'operator',
      operator_password: isAdminOnlyPortal(id) ? '' : '********',
      operator_name: isAdminOnlyPortal(id) ? '' : 'Operator SIPKEU',
    };
    systemSettingsCache.portal_status[id] = { enabled: true };
    if (!isAdminOnlyPortal(id)) {
      systemSettingsCache.operator_perms[id] = { ...defaultPerms };
    }
  });
}

function applySystemSettingsToForm() {
  if (!systemSettingsCache) return;
  const u = document.getElementById('sys-settings-user');
  const n = document.getElementById('sys-settings-name');
  const p = document.getElementById('sys-settings-pass');
  if (u) u.value = systemSettingsCache.settings_portal_username || '';
  if (n) n.value = systemSettingsCache.settings_portal_name || '';
  if (p) p.value = '';
  renderSysAdminPortalTabs();
  renderSysAdminAccessForm();
}

async function bootSettingsApp(fromRestore = true) {
  if (!fromRestore) markInAppSession();
  showSettingsApp();
  showSettingsPage('command', document.getElementById('settings-nav-command'));
  try {
    await loadSystemSettings();
    await loadCommandCenter();
  } catch (err) {
    if (!systemSettingsCache) initDefaultSystemSettingsCache();
    applySystemSettingsToForm();
    const msg = document.getElementById('sys-save-msg');
    if (msg) msg.innerHTML = `<span class="text-warning"><i class="bi bi-exclamation-triangle me-1"></i>Gagal memuat pengaturan: ${escHtml(err.message)}. Form default ditampilkan — Anda tetap bisa mengubah dan menyimpan.</span>`;
  }
  updateSkipLinkTarget();
}

const SETTINGS_REKAP_PORTAL_IDS = ['sekretariat', 'paud', 'sd', 'smp'];
const SETTINGS_PAGE_TITLES = {
  command: 'Pusat Perintah',
  portals: 'Kendali Portal',
  data: 'Manajemen Data',
  video: 'Video Portal',
  profil: 'Kredensial & Profil',
  akses: 'Hak Akses Admin',
  rekap: 'Rekapitulasi',
  security: 'Sesi & Audit',
};
let adminRekapCache = { rows: [], summary: {}, pptk_stats: [], mode: 'kegiatan', from: '', to: '' };
let chartSaoRekapBar = null;
let chartSaoRekapDoughnut = null;
let adminRekapLoadTimer = null;

window.addEventListener('resize', () => {
  if (window.innerWidth >= 992) closeSettingsMobileSidebar();
});

function toggleSettingsMobileSidebar() {
  const willOpen = !document.body.classList.contains('settings-sidebar-open');
  closeMobileSidebar();
  document.body.classList.toggle('settings-sidebar-open', willOpen);
}
function closeSettingsMobileSidebar() {
  document.body.classList.remove('settings-sidebar-open');
}

function showSettingsPage(page, navEl) {
  closeSettingsMobileSidebar();
  playBreathSlash();
  document.querySelectorAll('.settings-page').forEach(p => {
    p.classList.remove('active');
    p.style.removeProperty('display');
  });
  const pageEl = document.getElementById('settings-page-' + page);
  if (pageEl) pageEl.classList.add('active');
  document.querySelectorAll('#settings-sidebar .settings-nav a[data-settings-page]').forEach(a => a.classList.remove('active'));
  if (navEl) navEl.classList.add('active');
  const mobTitle = document.getElementById('settings-mobile-title');
  if (mobTitle) mobTitle.textContent = SETTINGS_PAGE_TITLES[page] || 'Pusat Perintah';
  const mainEl = document.querySelector('#settings-app-shell .settings-main');
  if (mainEl) mainEl.scrollTop = 0;
  if (page === 'command') loadCommandCenter();
  if (page === 'portals') renderPortalControlGrid();
  if (page === 'data') loadDataOpsSummary();
  if (page === 'video') loadPortalHeroAdmin();
  if (page === 'profil' || page === 'akses') applySystemSettingsToForm();
  if (page === 'security') { loadAdminSessions(); loadAdminAudit(); }
  if (page === 'rekap') initAdminRekapPage();
}

function initSettingsNav() {
  const nav = document.querySelector('#settings-sidebar .settings-nav');
  if (!nav || nav.dataset.bound) return;
  nav.dataset.bound = '1';
  nav.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-settings-page]');
    if (!link) return;
    e.preventDefault();
    showSettingsPage(link.dataset.settingsPage, link);
  });
}

function fmtAuditTime(iso) {
  if (!iso) return '—';
  try { return new Date(iso).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' }); } catch (_) { return iso; }
}

async function loadCommandCenter() {
  try {
    const res = await apiFetch(API + '/admin/command-center');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat command center');
    if (data.tahun_anggaran) applySipkeuTahun(data.tahun_anggaran);
    const portals = data.portals || [];
    let totalTx = 0, activePortals = 0;
    portals.forEach(p => { totalTx += p.tx_count || 0; if (p.enabled) activePortals++; });
    document.getElementById('sao-stat-sessions').textContent = data.active_sessions ?? '0';
    document.getElementById('sao-stat-portals').textContent = activePortals + '/' + portals.length;
    document.getElementById('sao-stat-tx').textContent = totalTx.toLocaleString('id-ID');
    document.getElementById('sao-stat-rate').textContent = data.security?.rate_limit_per_min ?? '—';
    const grid = document.getElementById('sao-overview-portals');
    if (grid) {
      grid.innerHTML = portals.map(p => `
        <div class="sao-portal-card ${p.enabled ? '' : 'disabled'}">
          <div class="sao-portal-card-head">
            <h6>${escHtml(p.label)}</h6>
            <span class="sao-badge ${p.enabled ? 'sao-badge-live' : 'sao-badge-off'}">${p.enabled ? 'AKTIF' : 'OFF'}</span>
          </div>
          <div class="sao-portal-meta">
            ${p.tx_count || 0} transaksi * ${p.active_sessions || 0} sesi<br>
            Admin: <code>${escHtml(p.admin_user || '—')}</code>${p.has_operator ? `<br>Operator: <code>${escHtml(p.operator_user)}</code>` : ''}
          </div>
        </div>`).join('');
    }
    renderAuditPreview(data.recent_audit || []);
  } catch (e) { console.warn('Command center:', e); }
}


function portalCardKey(e) {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  const card = e.currentTarget;
  if (!card) return;
  const id = card.getAttribute('data-portal-id');
  if (id && typeof openPortalApp === 'function') {
    openPortalApp(id);
    return;
  }
  if (typeof card.click === 'function') card.click();
}

function showToast(message, type) {
  const host = document.getElementById('sipkeu-toast-host');
  if (!host) {
    try { console.info('[toast]', type || 'info', message); } catch (_) {}
    return;
  }
  const el = document.createElement('div');
  el.className = 'sipkeu-toast ' + (type || 'info');
  el.setAttribute('role', 'status');
  el.textContent = String(message || '');
  host.appendChild(el);
  const ttl = type === 'danger' || type === 'error' ? 5200 : 3400;
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity .25s ease';
    setTimeout(() => el.remove(), 280);
  }, ttl);
}

let _sipkeuConfirmResolver = null;
function sipkeuConfirm(message, opts) {
  opts = opts || {};
  const modalEl = document.getElementById('sipkeu-confirm-modal');
  if (!modalEl || typeof bootstrap === 'undefined' || !bootstrap.Modal) {
    return Promise.resolve(window.confirm(String(message || 'Yakin?')));
  }
  const title = document.getElementById('sipkeu-confirm-title');
  const body = document.getElementById('sipkeu-confirm-body');
  const okBtn = document.getElementById('sipkeu-confirm-ok');
  if (title) title.textContent = opts.title || 'Konfirmasi';
  if (body) body.textContent = String(message || 'Yakin?');
  if (okBtn) {
    okBtn.textContent = opts.okLabel || 'Lanjutkan';
    okBtn.className = 'btn ' + (opts.okClass || 'btn-danger');
  }
  return new Promise((resolve) => {
    _sipkeuConfirmResolver = resolve;
    const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
    const finish = (val) => {
      if (!_sipkeuConfirmResolver) return;
      const r = _sipkeuConfirmResolver;
      _sipkeuConfirmResolver = null;
      try { modal.hide(); } catch (_) {}
      r(val);
    };
    const onOk = () => finish(true);
    const onCancel = () => finish(false);
    const onHidden = () => {
      if (_sipkeuConfirmResolver) finish(false);
      okBtn && okBtn.removeEventListener('click', onOk);
      modalEl.removeEventListener('hidden.bs.modal', onHidden);
    };
    okBtn && okBtn.addEventListener('click', onOk, { once: true });
    modalEl.addEventListener('hidden.bs.modal', onHidden, { once: true });
    modal.show();
  });
}

function sipkeuTahun() {
  const y = Number(DB.tahun);
  return Number.isFinite(y) && y >= 2000 ? y : 2026;
}

function sipkeuTALabel(prefix) {
  return (prefix || 'TA') + ' ' + sipkeuTahun();
}


function updateKasRakVersionUI() {
  const el = document.getElementById('kas-rak-version-label');
  if (!el) return;
  let label = 'APBD';
  try {
    if (typeof kasStateCache !== 'undefined' && kasStateCache) {
      label = kasStateCache.version_label || kasStateCache.version || label;
    }
  } catch (_) {}
  el.textContent = '';
  const span = document.createElement('span');
  span.setAttribute('data-sipkeu-ta', '');
  span.textContent = sipkeuTALabel();
  el.appendChild(span);
  el.appendChild(document.createTextNode(' * ' + String(label)));
}

function applySipkeuTahun(tahun) {
  const y = parseInt(tahun, 10);
  if (!Number.isFinite(y) || y < 2000 || y > 2100) return;
  DB.tahun = y;
  const ta = sipkeuTALabel();
  const side = document.getElementById('sidebar-ta-label');
  if (side) {
    const taSpan = side.querySelector('[data-sipkeu-ta]');
    if (taSpan) taSpan.textContent = ta;
    else side.textContent = ta + ' — Dinas Pendidikan';
  }
  const loginDesc = document.getElementById('login-app-desc');
  if (loginDesc) {
    loginDesc.textContent = 'Dinas Pendidikan Kota Batam * Tahun Anggaran ' + y;
  }
  const modHead = document.querySelector('#portal-modules-dock .portal-modules-head-copy p');
  if (modHead) {
    const taSpan = modHead.querySelector('[data-sipkeu-ta]');
    if (taSpan) taSpan.textContent = ta;
    else modHead.textContent = 'Pilih aplikasi penatausahaan keuangan · ' + ta;
  }
  const tahunInput = document.getElementById('sao-tahun-input');
  if (tahunInput && document.activeElement !== tahunInput) tahunInput.value = String(y);
  const tahunStat = document.getElementById('sao-data-tahun');
  if (tahunStat) tahunStat.textContent = String(y);
  document.querySelectorAll('[data-sipkeu-ta]').forEach(el => {
    el.textContent = ta;
  });
  document.querySelectorAll('[data-sipkeu-ta-year]').forEach(el => {
    el.textContent = String(y);
  });
  if (typeof PORTAL_APPS === 'object' && PORTAL_APPS) {
    Object.keys(PORTAL_APPS).forEach(id => {
      const app = PORTAL_APPS[id];
      if (!app || typeof app.desc !== 'string') return;
      if (!app._descTpl) app._descTpl = app.desc;
      app.desc = String(app._descTpl).replace(/TA \d{4}/g, ta);
    });
  }
  if (typeof updateKasRakVersionUI === 'function') {
    try { updateKasRakVersionUI(); } catch (_) {}
  }
}

function renderDataOpsSummary(data) {
  if (!data) return;
  applySipkeuTahun(data.tahun_anggaran || sipkeuTahun());
  const totals = data.totals || {};
  const kas = data.kas_belanja || {};
  const gaji = data.gaji_asn || {};
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('sao-data-tahun', String(data.tahun_anggaran || '—'));
  setTxt('sao-data-tx', Number(totals.transactions || 0).toLocaleString('id-ID'));
  setTxt('sao-data-rak', Number(totals.rak_rows || 0).toLocaleString('id-ID'));
  setTxt('sao-data-kas-gaji', (kas.rak_rows || 0) + ' / ' + (gaji.rekening || 0));
  const list = document.getElementById('sao-data-module-list');
  if (list) {
    const mods = data.modules || [];
    list.innerHTML = mods.map(m => `
      <div class="sao-data-mod">
        <strong>${escHtml(m.label || m.id)}</strong>
        <span>${m.tx_count || 0} transaksi · ${m.rak_count || 0} RAK</span>
      </div>`).join('') + `
      <div class="sao-data-mod">
        <strong>Kas Belanja</strong>
        <span>TA ${kas.tahun || '—'} · ${kas.rak_rows || 0} baris RAK</span>
      </div>
      <div class="sao-data-mod">
        <strong>Gaji ASN</strong>
        <span>TA ${gaji.tahun || '—'} · ${gaji.rekening || 0} rekening</span>
      </div>`;
  }
}

async function loadDataOpsSummary() {
  try {
    const res = await apiFetch(API + '/admin/data-ops');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat ringkasan data');
    renderDataOpsSummary(data);
  } catch (e) {
    console.warn('Data ops:', e);
    const msg = document.getElementById('sao-data-export-msg');
    if (msg) msg.innerHTML = '<span class="text-danger">' + escHtml(e.message || String(e)) + '</span>';
  }
}

async function exportSipkeuAllData() {
  const msg = document.getElementById('sao-data-export-msg');
  const btn = document.getElementById('sao-btn-export-data');
  if (msg) msg.textContent = 'Menyiapkan cadangan…';
  if (btn) btn.disabled = true;
  try {
    const res = await apiFetch(API + '/admin/data-ops/export', { timeoutMs: 120000 });
    if (!res.ok) {
      let err = 'Gagal mengunduh';
      try { const j = await res.json(); err = j.error || err; } catch (_) {}
      throw new Error(err);
    }
    const blob = await res.blob();
    const cd = res.headers.get('Content-Disposition') || '';
    const m = /filename=\"?([^\";]+)\"?/i.exec(cd);
    const name = (m && m[1]) || ('SIPKEU_backup_TA' + sipkeuTahun() + '.zip');
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    if (msg) msg.innerHTML = '<span class="text-success">Cadangan berhasil diunduh: ' + escHtml(name) + '</span>';
  } catch (e) {
    if (msg) msg.innerHTML = '<span class="text-danger">' + escHtml(e.message || String(e)) + '</span>';
  } finally {
    if (btn) btn.disabled = false;
  }
}

async function clearSipkeuData() {
  const msg = document.getElementById('sao-data-clear-msg');
  const confirmEl = document.getElementById('sao-clear-confirm');
  const confirm = (confirmEl?.value || '').trim();
  const portalMods = [...document.querySelectorAll('.sao-clear-portal:checked')].map(el => el.value);
  const payload = {
    confirm,
    clear_transactions: !!document.getElementById('sao-clear-tx')?.checked,
    clear_anggaran: !!document.getElementById('sao-clear-anggaran')?.checked,
    clear_kas: !!document.getElementById('sao-clear-kas')?.checked,
    clear_gaji: !!document.getElementById('sao-clear-gaji')?.checked,
    modules: portalMods,
  };
  if (!payload.clear_transactions && !payload.clear_anggaran && !payload.clear_kas && !payload.clear_gaji) {
    if (msg) msg.innerHTML = '<span class="text-warning">Pilih minimal satu jenis data.</span>';
    return;
  }
  if ((payload.clear_transactions || payload.clear_anggaran) && portalMods.length === 0) {
    if (msg) msg.innerHTML = '<span class="text-warning">Pilih minimal satu portal SIPKEU.</span>';
    return;
  }
  if (confirm.toUpperCase() !== 'HAPUS') {
    if (msg) msg.innerHTML = '<span class="text-warning">Ketik HAPUS untuk konfirmasi.</span>';
    return;
  }
  if (!(await sipkeuConfirm('Yakin membersihkan data terpilih? Tindakan ini tidak dapat dibatalkan.', { title: 'Bersihkan Data', okLabel: 'Bersihkan' }))) return;
  if (msg) msg.textContent = 'Membersihkan…';
  try {
    const res = await apiFetch(API + '/admin/data-ops/clear', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal membersihkan data');
    if (confirmEl) confirmEl.value = '';
    if (data.summary) renderDataOpsSummary(data.summary);
    if (msg) msg.innerHTML = '<span class="text-success">' + escHtml(data.message || 'Data dibersihkan') + '</span>';
  } catch (e) {
    if (msg) msg.innerHTML = '<span class="text-danger">' + escHtml(e.message || String(e)) + '</span>';
  }
}

async function saveSipkeuTahun() {
  const msg = document.getElementById('sao-data-tahun-msg');
  const tahun = parseInt(document.getElementById('sao-tahun-input')?.value || '', 10);
  const sync = !!document.getElementById('sao-tahun-sync')?.checked;
  if (!Number.isFinite(tahun) || tahun < 2000 || tahun > 2100) {
    if (msg) msg.innerHTML = '<span class="text-warning">Masukkan tahun antara 2000–2100.</span>';
    return;
  }
  const cur = (typeof sipkeuTahun === 'function') ? sipkeuTahun() : null;
  if (cur && cur !== tahun) {
    const ok = await sipkeuConfirm(
      'Ganti tahun anggaran ke ' + tahun + '? Label laporan dan sistem akan mengikuti' + (sync ? ' (termasuk Kas & Gaji).' : '.'),
      { title: 'Ganti Tahun Anggaran', okLabel: 'Simpan Tahun', okClass: 'btn-primary' }
    );
    if (!ok) return;
  }
  if (msg) msg.textContent = 'Menyimpan…';
  try {
    const res = await apiFetch(API + '/admin/tahun', {
      method: 'PUT',
      body: JSON.stringify({ tahun, sync_kas_gaji: sync }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal menyimpan tahun');
    applySipkeuTahun(data.tahun_anggaran || tahun);
    if (data.summary) renderDataOpsSummary(data.summary);
    if (msg) msg.innerHTML = '<span class="text-success">' + escHtml(data.message || 'Tahun disimpan') + '</span>';
  } catch (e) {
    if (msg) msg.innerHTML = '<span class="text-danger">' + escHtml(e.message || String(e)) + '</span>';
  }
}

async function ensureSipkeuTahunLoaded() {
  try {
    const res = await fetch(API + '/tahun', { cache: 'no-store' });
    const data = await res.json();
    if (res.ok && data.tahun_anggaran) applySipkeuTahun(data.tahun_anggaran);
  } catch (_) {}
}

function formatBytesShort(n) {
  const v = Number(n) || 0;
  if (v < 1024) return v + ' B';
  if (v < 1024 * 1024) return (v / 1024).toFixed(1) + ' KB';
  return (v / (1024 * 1024)).toFixed(2) + ' MB';
}

function applyPortalHeroMeta(meta, opts = {}) {
  if (!meta || !meta.url) return;
  const v = document.getElementById('portal-hero-video');
  if (v) {
    const prev = v.getAttribute('data-src') || '';
    if (prev !== meta.url) {
      v.setAttribute('data-src', meta.url);
      delete v.dataset.srcBound;
      v.classList.remove('is-ready');
      // Paksa reload source bila video sudah pernah diputar / UI settle
      if (opts.forceReload || portalHeroPlayScheduled || document.body.classList.contains('portal-ui-settled')) {
        portalHeroPlayScheduled = false;
        portalHeroKickBound = false;
        ensurePortalHeroSource(v);
        if (isPortalHomeVisible()) {
          v.muted = true;
          v.play().then(() => markPortalHeroVideoReady(v)).catch(() => {});
        }
      }
    }
  }
  const preview = document.getElementById('sao-video-preview');
  if (preview && preview.getAttribute('src') !== meta.url) {
    preview.src = meta.url;
  }
  const setTxt = (id, text) => { const el = document.getElementById(id); if (el) el.textContent = text; };
  const isCustom = meta.source === 'custom';
  setTxt('sao-video-source', isCustom ? 'Kustom (unggahan admin)' : 'Default sistem');
  setTxt('sao-video-size', meta.size_bytes ? formatBytesShort(meta.size_bytes) : (isCustom ? '—' : 'Bawaan embed'));
  setTxt('sao-video-updated', meta.updated_at ? fmtAuditTime(meta.updated_at) + (meta.updated_by ? ' · ' + meta.updated_by : '') : '—');
  setTxt('sao-video-name', meta.original_name || (isCustom ? 'custom.mp4' : 'portal-intro.mp4'));
  if (meta.max_upload_mb) setTxt('sao-video-max-mb', String(meta.max_upload_mb));
  const hint = document.getElementById('sao-video-status-hint');
  if (hint) {
    hint.textContent = isCustom
      ? 'Portal memakai video kustom. Pengunjung akan melihat video baru setelah hard-refresh / cache versi.'
      : 'Portal memakai video bawaan. Unggah MP4 untuk menggantinya.';
  }
}

async function loadPortalHeroAdmin() {
  try {
    const res = await apiFetch(API + '/admin/portal-hero');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat status video');
    applyPortalHeroMeta(data, { forceReload: false });
  } catch (e) {
    const msg = document.getElementById('sao-video-msg');
    if (msg) msg.innerHTML = '<span class="text-danger">' + escHtml(e.message || String(e)) + '</span>';
  }
}

async function uploadPortalHeroVideo() {
  const msg = document.getElementById('sao-video-msg');
  const input = document.getElementById('sao-video-file');
  const btn = document.getElementById('sao-btn-upload-video');
  const file = input?.files?.[0];
  if (!file) {
    if (msg) msg.innerHTML = '<span class="text-warning">Pilih file MP4 terlebih dahulu.</span>';
    return;
  }
  const maxMb = parseInt(document.getElementById('sao-video-max-mb')?.textContent || '48', 10) || 48;
  if (file.size > maxMb * 1024 * 1024) {
    if (msg) msg.innerHTML = '<span class="text-warning">File terlalu besar (maks ' + maxMb + ' MB).</span>';
    return;
  }
  const fd = new FormData();
  fd.append('video', file);
  if (btn) btn.disabled = true;
  if (msg) msg.innerHTML = 'Mengunggah video… <span id="sao-video-progress">0%</span>';
  try {
    const data = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('POST', API + '/admin/portal-hero');
      try {
        const headers = (typeof authHeaders === 'function') ? authHeaders() : {};
        Object.keys(headers || {}).forEach((k) => {
          if (String(k).toLowerCase() === 'content-type') return;
          xhr.setRequestHeader(k, headers[k]);
        });
      } catch (_) {}
      xhr.upload.onprogress = (ev) => {
        if (!ev.lengthComputable) return;
        const pct = Math.min(100, Math.round((ev.loaded / ev.total) * 100));
        const el = document.getElementById('sao-video-progress');
        if (el) el.textContent = pct + '%';
      };
      xhr.onload = () => {
        let body = {};
        try { body = JSON.parse(xhr.responseText || '{}'); } catch (_) {}
        if (xhr.status >= 200 && xhr.status < 300) resolve(body);
        else reject(new Error(body.error || ('Upload gagal (' + xhr.status + ')')));
      };
      xhr.onerror = () => reject(new Error('Jaringan gagal saat unggah'));
      xhr.send(fd);
    });
    if (typeof applyPortalHeroMeta === 'function' && data.hero) applyPortalHeroMeta(data.hero, { forceReload: true });
    else if (typeof loadPortalHeroAdmin === 'function') await loadPortalHeroAdmin();
    if (input) input.value = '';
    if (msg) msg.innerHTML = '<span class="text-success">' + (data.message || 'Video berhasil diunggah') + '</span>';
    if (typeof showToast === 'function') showToast(data.message || 'Video portal diganti', 'success');
  } catch (e) {
    if (msg) msg.innerHTML = '<span class="text-danger">' + (e.message || String(e)) + '</span>';
    if (typeof showToast === 'function') showToast(e.message || 'Upload gagal', 'danger');
  } finally {
    if (btn) btn.disabled = false;
  }
}


async function resetPortalHeroVideo() {
  const msg = document.getElementById('sao-video-msg');
  if (!(await sipkeuConfirm('Kembalikan video portal ke bawaan sistem?', { title: 'Reset Video', okLabel: 'Reset', okClass: 'btn-warning' }))) return;
  if (msg) msg.textContent = 'Mengembalikan default…';
  try {
    const res = await apiFetch(API + '/admin/portal-hero', { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal reset video');
    applyPortalHeroMeta(data.hero || data, { forceReload: true });
    if (msg) msg.innerHTML = '<span class="text-success">' + escHtml(data.message || 'Video dikembalikan ke default') + '</span>';
  } catch (e) {
    if (msg) msg.innerHTML = '<span class="text-danger">' + escHtml(e.message || String(e)) + '</span>';
  }
}

async function ensurePortalHeroMetaLoaded() {
  try {
    const res = await fetch(API + '/portal-hero', { cache: 'no-store' });
    const data = await res.json();
    if (res.ok) applyPortalHeroMeta(data);
  } catch (_) {}
}

function renderAuditPreview(entries) {
  const tb = document.getElementById('sao-audit-preview');
  if (!tb) return;
  if (!entries.length) { tb.innerHTML = '<tr><td colspan="5" class="text-muted">Belum ada log audit</td></tr>'; return; }
  tb.innerHTML = entries.slice(0, 10).map(e => `
    <tr><td>${fmtAuditTime(e.at)}</td><td>${escHtml(e.actor)}</td><td>${escHtml(e.action)}</td><td>${escHtml(e.module)}</td><td>${escHtml(e.detail)}</td></tr>`).join('');
}

function getSelectedAdminRekapPortals() {
  const out = [];
  document.querySelectorAll('#sao-rekap-portals input[type=checkbox]:checked').forEach(el => out.push(el.value));
  return out.length ? out : [...SETTINGS_REKAP_PORTAL_IDS];
}

function initAdminRekapPage() {
  const y = new Date().getFullYear();
  const fromEl = document.getElementById('sao-rekap-from');
  const toEl = document.getElementById('sao-rekap-to');
  if (fromEl && !fromEl.value) fromEl.value = `${y}-01-01`;
  if (toEl && !toEl.value) toEl.value = `${y}-12-31`;
  loadAdminRekap(false);
}

function resetAdminRekapPeriod() {
  const y = new Date().getFullYear();
  const fromEl = document.getElementById('sao-rekap-from');
  const toEl = document.getElementById('sao-rekap-to');
  if (fromEl) fromEl.value = `${y}-01-01`;
  if (toEl) toEl.value = `${y}-12-31`;
  scheduleAdminRekapLoad();
}

function scheduleAdminRekapLoad() {
  clearTimeout(adminRekapLoadTimer);
  adminRekapLoadTimer = setTimeout(() => loadAdminRekap(false), 320);
}

function adminRekapRowLabel(r, mode) {
  if (mode === 'portal') return r.portal_label || r.portal_id;
  if (mode === 'pptk') return r.pptk || '—';
  if (mode === 'sub') return (r.kegiatan || '—') + ' › ' + (r.sub_kegiatan || '—');
  if (mode === 'pekerjaan') return (r.pekerjaan || '—').slice(0, 48);
  return (r.kegiatan || '—').slice(0, 56);
}

function adminRekapChartLabel(r, mode) {
  const portal = (r.portal_label || r.portal_id || '').replace('SIPKEU ', '');
  if (mode === 'portal') return portal;
  const item = adminRekapRowLabel(r, mode);
  return portal + ': ' + (item.length > 28 ? item.slice(0, 28) + '…' : item);
}

async function loadAdminRekap(force) {
  const tbody = document.getElementById('sao-rekap-tbody');
  if (tbody && (force || !adminRekapCache.rows.length)) {
    tbody.innerHTML = '<tr><td colspan="14" class="text-muted">Memuat data…</td></tr>';
  }
  const mode = document.getElementById('sao-rekap-mode')?.value || 'kegiatan';
  const jenis = document.getElementById('sao-rekap-jenis')?.value || '';
  const from = document.getElementById('sao-rekap-from')?.value || '';
  const to = document.getElementById('sao-rekap-to')?.value || '';
  const portals = getSelectedAdminRekapPortals().join(',');
  try {
    await ensureChartJS();
    const qs = new URLSearchParams({ mode, from, to, portals });
    if (jenis) qs.set('jenis', jenis);
    const res = await apiFetch(API + '/admin/rekapitulasi?' + qs.toString());
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat rekapitulasi');
    adminRekapCache = {
      rows: data.rows || [],
      summary: data.summary || {},
      pptk_stats: data.pptk_stats || [],
      mode: data.mode || mode,
      jenis: data.jenis || jenis,
      from: data.from || from,
      to: data.to || to,
      generated_at: data.generated_at,
    };
    renderAdminRekapSummary();
    renderAdminRekapTable();
    renderAdminRekapPptkRace();
    renderAdminRekapCharts();
  } catch (e) {
    console.warn('Admin rekap:', e);
    if (tbody) tbody.innerHTML = `<tr><td colspan="14" class="text-danger">${escHtml(e.message || 'Gagal memuat')}</td></tr>`;
  }
}

function renderAdminRekapSummary() {
  const s = adminRekapCache.summary || {};
  const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
  set('sao-rekap-sum-anggaran', formatRupiah(s.anggaran || 0));
  set('sao-rekap-sum-realisasi', formatRupiah(s.realisasi || 0));
  set('sao-rekap-sum-realisasi-up', formatRupiah(s.realisasi_up || 0));
  set('sao-rekap-sum-realisasi-ls', formatRupiah(s.realisasi_ls || 0));
  set('sao-rekap-sum-sisa', formatRupiah(s.sisa ?? ((s.anggaran || 0) - (s.realisasi || 0))));
  set('sao-rekap-sum-pct', ((s.pct || 0).toFixed ? (s.pct).toFixed(1) : parseFloat(s.pct || 0).toFixed(1)) + '%');
  const meta = document.getElementById('sao-rekap-meta');
  if (meta) {
    const upTrx = s.count_up != null ? s.count_up : 0;
    const lsTrx = s.count_ls != null ? s.count_ls : 0;
    const jenisLabel = adminRekapCache.jenis === 'UP' ? 'UP' : adminRekapCache.jenis === 'LS' ? 'LS' : 'Semua';
    meta.textContent = `Periode ${adminRekapCache.from || '—'} s/d ${adminRekapCache.to || '—'} * Jenis: ${jenisLabel} * ${adminRekapCache.rows.length} baris * UP: ${upTrx} trx * LS: ${lsTrx} trx * diperbarui ${adminRekapCache.generated_at ? fmtAuditTime(adminRekapCache.generated_at) : '—'}`;
  }
}

function renderAdminRekapTable() {
  const mode = adminRekapCache.mode || 'kegiatan';
  const rows = adminRekapCache.rows || [];
  const thead = document.getElementById('sao-rekap-thead');
  const tbody = document.getElementById('sao-rekap-tbody');
  const tfoot = document.getElementById('sao-rekap-tfoot');
  if (!thead || !tbody) return;

  let head = '<tr><th>No</th><th>Portal</th>';
  if (mode === 'kegiatan') head += '<th>Kegiatan</th>';
  else if (mode === 'sub') head += '<th>Kegiatan</th><th>Sub Kegiatan</th>';
  else if (mode === 'pekerjaan') head += '<th>Kegiatan</th><th>Sub Kegiatan</th><th>Pekerjaan</th><th>Kode Rek.</th>';
  else if (mode === 'pptk') head += '<th>PPTK</th>';
  head += '<th class="text-end sao-rekap-th-pagu">Pagu</th><th class="text-end sao-rekap-th-real">Realisasi</th><th class="text-end">Real. UP</th><th class="text-end">Real. LS</th><th class="text-end">Sisa</th><th class="text-end">Trx</th><th class="text-end">%</th></tr>';
  thead.innerHTML = head;

  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="14" class="text-muted text-center py-4">Tidak ada data pada filter ini</td></tr>';
    if (tfoot) tfoot.innerHTML = '';
    return;
  }

  let totAng = 0, totReal = 0, totRealUP = 0, totRealLS = 0, totSisa = 0, totTrx = 0;
  tbody.innerHTML = rows.map((r, i) => {
    const ang = r.anggaran || 0;
    const real = r.realisasi || 0;
    const realUP = r.realisasi_up || 0;
    const realLS = r.realisasi_ls || 0;
    const sisa = r.sisa ?? (ang - real);
    totReal += real;
    totRealUP += realUP;
    totRealLS += realLS;
    totSisa += sisa;
    totTrx += r.count || 0;
    totAng += ang;
    let extra = '';
    if (mode === 'kegiatan') extra = `<td>${escHtml(r.kegiatan || '—')}</td>`;
    else if (mode === 'sub') extra = `<td>${escHtml(r.kegiatan || '—')}</td><td>${escHtml(r.sub_kegiatan || '—')}</td>`;
    else if (mode === 'pekerjaan') extra = `<td>${escHtml(r.kegiatan || '—')}</td><td>${escHtml(r.sub_kegiatan || '—')}</td><td>${escHtml(r.pekerjaan || '—')}</td><td><code>${escHtml(r.kode_rekening || '—')}</code></td>`;
    else if (mode === 'pptk') extra = `<td>${escHtml(r.pptk || '—')}</td>`;
    const pct = (r.pct != null ? Number(r.pct) : 0).toFixed(1);
    return `<tr>
      <td>${i + 1}</td>
      <td><span class="sao-badge sao-badge-live" style="font-size:9px">${escHtml((r.portal_label || r.portal_id || '').replace('SIPKEU ', ''))}</span></td>
      ${extra}
      <td class="text-end sao-rekap-col-pagu">${formatRupiah(ang)}</td>
      <td class="text-end sao-rekap-col-real">${formatRupiah(real)}</td>
      <td class="text-end sao-rekap-col-up">${formatRupiah(realUP)}</td>
      <td class="text-end sao-rekap-col-ls">${formatRupiah(realLS)}</td>
      <td class="text-end">${formatRupiah(sisa)}</td>
      <td class="text-end">${r.count || 0}</td>
      <td class="text-end">${pct}%</td>
    </tr>`;
  }).join('');

  const colSpan = mode === 'pekerjaan' ? 5 : mode === 'sub' ? 3 : mode === 'pptk' ? 2 : mode === 'kegiatan' ? 2 : 1;
  const sum = adminRekapCache.summary || {};
  const footAng = sum.anggaran != null ? sum.anggaran : totAng;
  const footReal = sum.realisasi != null ? sum.realisasi : totReal;
  const footRealUP = sum.realisasi_up != null ? sum.realisasi_up : totRealUP;
  const footRealLS = sum.realisasi_ls != null ? sum.realisasi_ls : totRealLS;
  const footSisa = sum.sisa != null ? sum.sisa : totSisa;
  const footPct = sum.pct != null ? Number(sum.pct).toFixed(1) : (footAng ? ((footReal / footAng) * 100).toFixed(1) : '0.0');
  if (tfoot) {
    tfoot.innerHTML = `<tr>
      <td colspan="${colSpan + 1}" class="text-end fw-bold">JUMLAH</td>
      <td class="text-end fw-bold sao-rekap-col-pagu">${formatRupiah(footAng)}</td>
      <td class="text-end fw-bold sao-rekap-col-real">${formatRupiah(footReal)}</td>
      <td class="text-end fw-bold sao-rekap-col-up">${formatRupiah(footRealUP)}</td>
      <td class="text-end fw-bold sao-rekap-col-ls">${formatRupiah(footRealLS)}</td>
      <td class="text-end fw-bold">${formatRupiah(footSisa)}</td>
      <td class="text-end fw-bold">${totTrx}</td>
      <td class="text-end fw-bold">${footPct}%</td>
    </tr>`;
  }
}

function renderAdminRekapCharts() {
  const rows = adminRekapCache.rows || [];
  const mode = adminRekapCache.mode || 'kegiatan';
  if (typeof Chart === 'undefined') return;

  const REKAP_COLOR_PAGU = { bg: 'rgba(34, 197, 94, 0.85)', border: '#15803d' };
  const REKAP_COLOR_REAL = { bg: 'rgba(249, 115, 22, 0.9)', border: '#c2410c' };

  const withReal = rows.filter(r => (r.realisasi || 0) > 0);
  const top = (withReal.length ? withReal : rows).slice().sort((a, b) => (b.realisasi || 0) - (a.realisasi || 0)).slice(0, 12);
  const labels = top.map(r => adminRekapChartLabel(r, mode));
  const pagu = top.map(r => r.anggaran || 0);
  const real = top.map(r => r.realisasi || 0);

  if (chartSaoRekapBar) { chartSaoRekapBar.destroy(); chartSaoRekapBar = null; }
  const barEl = document.getElementById('sao-rekap-bar');
  if (barEl) {
    chartSaoRekapBar = new Chart(barEl, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Pagu',
            data: pagu,
            backgroundColor: REKAP_COLOR_PAGU.bg,
            borderColor: REKAP_COLOR_PAGU.border,
            borderWidth: 2,
            borderRadius: 4,
            barPercentage: 0.72,
            categoryPercentage: 0.65,
          },
          {
            label: 'Realisasi',
            data: real,
            backgroundColor: REKAP_COLOR_REAL.bg,
            borderColor: REKAP_COLOR_REAL.border,
            borderWidth: 2,
            borderRadius: 4,
            barPercentage: 0.72,
            categoryPercentage: 0.65,
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'top',
            labels: { color: '#e2e8f0', boxWidth: 18, padding: 14, font: { size: 12, weight: '700' } },
          },
          tooltip: {
            callbacks: {
              label: ctx => `${ctx.dataset.label}: ${formatRupiah(ctx.raw || 0)}`,
            },
          },
        },
        scales: {
          x: { ticks: { color: '#94a3b8', maxRotation: 45, autoSkip: true, maxTicksLimit: 8 }, grid: { color: 'rgba(255,255,255,.04)' } },
          y: { ticks: { color: '#94a3b8', callback: v => formatRupiah(v) }, grid: { color: 'rgba(255,255,255,.06)' } },
        },
      },
    });
  }

  const byPortal = {};
  rows.forEach(r => {
    const k = r.portal_label || r.portal_id || 'Lainnya';
    byPortal[k] = (byPortal[k] || 0) + (r.realisasi || 0);
  });
  const pLabels = Object.keys(byPortal);
  const pVals = pLabels.map(k => byPortal[k]);
  const palette = ['#00D9FF', '#1677FF', '#7C3AED', '#E946EF', '#22C55E', '#F59E0B', '#EF4444', '#3B8BFF'];

  if (chartSaoRekapDoughnut) { chartSaoRekapDoughnut.destroy(); chartSaoRekapDoughnut = null; }
  const dnEl = document.getElementById('sao-rekap-doughnut');
  if (dnEl) {
    chartSaoRekapDoughnut = new Chart(dnEl, {
      type: 'doughnut',
      data: {
        labels: pLabels.map(l => l.replace('SIPKEU ', '')),
        datasets: [{
          data: pVals,
          backgroundColor: palette.slice(0, pLabels.length),
          borderColor: '#0f172a',
          borderWidth: 2,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { color: '#e2e8f0', boxWidth: 14, padding: 12, font: { size: 11, weight: '600' } } },
          tooltip: { callbacks: { label: ctx => `${ctx.label}: ${formatRupiah(ctx.raw || 0)}` } },
        },
      },
    });
  }
}

async function downloadAdminRekapExcel() {
  const rows = adminRekapCache.rows || [];
  if (!rows.length) { showToast('Belum ada data rekapitulasi untuk diunduh', 'warning'); return; }
  await ensureXlsx();
  const mode = adminRekapCache.mode || 'kegiatan';
  const modeLabel = { portal: 'Portal', kegiatan: 'Kegiatan', sub: 'Sub_Kegiatan', pekerjaan: 'Pekerjaan', pptk: 'PPTK' }[mode] || mode;
  let headers = ['No', 'Portal'];
  if (mode === 'kegiatan') headers.push('Kegiatan');
  else if (mode === 'sub') headers.push('Kegiatan', 'Sub Kegiatan');
  else if (mode === 'pekerjaan') headers.push('Kegiatan', 'Sub Kegiatan', 'Pekerjaan', 'Kode Rekening');
  else if (mode === 'pptk') headers.push('PPTK');
  headers.push('Pagu (Rp)', 'Realisasi (Rp)', 'Realisasi UP (Rp)', 'Realisasi LS (Rp)', 'Sisa (Rp)', 'Jumlah Trx', 'Pajak (Rp)', '% Realisasi');

  const dataRows = rows.map((r, i) => {
    const base = [i + 1, r.portal_label || r.portal_id];
    if (mode === 'kegiatan') base.push(r.kegiatan || '');
    else if (mode === 'sub') base.push(r.kegiatan || '', r.sub_kegiatan || '');
    else if (mode === 'pekerjaan') base.push(r.kegiatan || '', r.sub_kegiatan || '', r.pekerjaan || '', r.kode_rekening || '');
    else if (mode === 'pptk') base.push(r.pptk || '');
    base.push(r.anggaran || 0, r.realisasi || 0, r.realisasi_up || 0, r.realisasi_ls || 0, r.sisa ?? ((r.anggaran || 0) - (r.realisasi || 0)), r.count || 0, r.pajak || 0, Number(r.pct || 0));
    return base;
  });

  const jenisLabel = adminRekapCache.jenis === 'UP' ? 'UP' : adminRekapCache.jenis === 'LS' ? 'LS' : 'Semua';
  const ws = XLSX.utils.aoa_to_sheet([
    ['Rekapitulasi Anggaran SIPKEU — ' + modeLabel],
    ['Periode', adminRekapCache.from || '—', 's/d', adminRekapCache.to || '—'],
    ['Jenis Trx', jenisLabel],
    [],
    headers,
    ...dataRows,
  ]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Rekapitulasi');
  const jenisSuffix = adminRekapCache.jenis ? `_${adminRekapCache.jenis}` : '';
  XLSX.writeFile(wb, `SAO_Rekapitulasi_${modeLabel}${jenisSuffix}_${adminRekapCache.from || 'all'}_${adminRekapCache.to || 'all'}.xlsx`);
}

function renderPortalControlGrid() {
  const el = document.getElementById('sao-portal-control-grid');
  if (!el || !systemSettingsCache) return;
  el.innerHTML = SETTINGS_PORTAL_IDS.map(id => {
    const st = systemSettingsCache.portal_status?.[id] || { enabled: true };
    const label = SETTINGS_PORTAL_LABELS[id];
    const on = st.enabled !== false;
    return `
      <div class="sao-portal-card ${on ? '' : 'disabled'}" id="sao-portal-ctrl-${id}">
        <div class="sao-portal-card-head"><h6>${label}</h6><span class="sao-badge ${on ? 'sao-badge-live' : 'sao-badge-off'}" id="sao-portal-badge-${id}">${on ? 'AKTIF' : 'NONAKTIF'}</span></div>
        <div class="sao-portal-meta">Matikan untuk memblokir login dan akses ke modul ini. Pengguna yang sudah login akan ditolak saat sesi berakhir.</div>
        <label class="sao-toggle"><input type="checkbox" data-portal-id="${id}" ${on ? 'checked' : ''} onchange="onPortalToggleChange('${id}', this.checked)"> <strong>${on ? 'Portal aktif' : 'Portal nonaktif'}</strong></label>
        <button type="button" class="btn btn-sm btn-sao-danger mt-2" onclick="revokeModuleSessions('${id}')"><i class="bi bi-x-circle me-1"></i>Akhiri sesi portal ini</button>
      </div>`;
  }).join('');
}

function onPortalToggleChange(id, enabled) {
  if (!systemSettingsCache.portal_status) systemSettingsCache.portal_status = {};
  systemSettingsCache.portal_status[id] = { enabled };
  const card = document.getElementById('sao-portal-ctrl-' + id);
  const badge = document.getElementById('sao-portal-badge-' + id);
  if (card) card.classList.toggle('disabled', !enabled);
  if (badge) {
    badge.className = 'sao-badge ' + (enabled ? 'sao-badge-live' : 'sao-badge-off');
    badge.textContent = enabled ? 'AKTIF' : 'NONAKTIF';
  }
}

async function savePortalStatus() {
  if (!systemSettingsCache) return;
  if (!systemSettingsCache.portal_status) systemSettingsCache.portal_status = {};
  document.querySelectorAll('#sao-portal-control-grid input[data-portal-id]').forEach(cb => {
    systemSettingsCache.portal_status[cb.dataset.portalId] = { enabled: cb.checked };
  });
  const msg = document.getElementById('sao-portal-msg');
  try {
    const payload = {
      settings_portal_username: systemSettingsCache.settings_portal_username,
      settings_portal_password: '********',
      settings_portal_name: systemSettingsCache.settings_portal_name,
      portals: systemSettingsCache.portals,
      operator_perms: systemSettingsCache.operator_perms,
      portal_status: systemSettingsCache.portal_status,
    };
    const res = await apiFetch(API + '/system-settings', { method: 'PUT', body: JSON.stringify(payload) });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal menyimpan');
    if (data.data) {
      Object.assign(systemSettingsCache, data.data);
    }
    portalStatusCache = systemSettingsCache.portal_status || portalStatusCache;
    applyPortalStatusUI();
    if (msg) msg.innerHTML = '<span class="text-success"><i class="bi bi-check-circle me-1"></i>Status portal tersimpan — perubahan langsung berlaku di halaman portal</span>';
    await loadCommandCenter();
  } catch (e) {
    if (msg) msg.innerHTML = '<span class="text-danger">' + escHtml(e.message) + '</span>';
  }
}

async function loadAdminSessions() {
  try {
    const res = await apiFetch(API + '/admin/sessions');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat sesi');
    const tb = document.getElementById('sao-sessions-tbody');
    if (!tb) return;
    const sessions = data.sessions || [];
    if (!sessions.length) { tb.innerHTML = '<tr><td colspan="6" class="text-muted">Tidak ada sesi aktif</td></tr>'; return; }
    tb.innerHTML = sessions.map((s, i) => `
      <tr>
        <td>${escHtml(s.name || s.username)}</td><td>${escHtml(s.role)}</td><td>${escHtml(s.app_module)}</td>
        <td><code>${escHtml(s.client_ip || '—')}</code></td><td>${fmtAuditTime(s.last_seen)}</td>
        <td><button type="button" class="btn btn-sm btn-sao-danger sao-revoke-btn" data-session-id="${escHtml(s.session_id)}"><i class="bi bi-x"></i></button></td>
      </tr>`).join('');
    tb.querySelectorAll('.sao-revoke-btn').forEach(btn => {
      btn.onclick = () => revokeOneSession(btn.dataset.sessionId);
    });
  } catch (e) { console.warn('Sessions:', e); }
}

async function loadAdminAudit() {
  try {
    const res = await apiFetch(API + '/admin/audit');
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat audit');
    const tb = document.getElementById('sao-audit-full');
    if (!tb) return;
    const entries = data.entries || [];
    if (!entries.length) { tb.innerHTML = '<tr><td colspan="6" class="text-muted">Belum ada log</td></tr>'; return; }
    tb.innerHTML = entries.map(e => `
      <tr><td>${fmtAuditTime(e.at)}</td><td>${escHtml(e.actor)}</td><td>${escHtml(e.action)}</td>
      <td>${escHtml(e.module)}</td><td><code>${escHtml(e.client_ip || '—')}</code></td><td>${escHtml(e.detail)}</td></tr>`).join('');
  } catch (e) { console.warn('Audit:', e); }
}

async function revokeOneSession(sessionId) {
  if (!(await sipkeuConfirm('Akhiri sesi pengguna ini?', { title: 'Akhiri Sesi', okLabel: 'Akhiri' }))) return;
  await apiFetch(API + '/admin/sessions', { method: 'POST', body: JSON.stringify({ session_id: sessionId }) });
  loadAdminSessions();
}

async function revokeModuleSessions(moduleId) {
  if (!(await sipkeuConfirm('Akhiri semua sesi aktif di portal ' + moduleId + '?', { title: 'Akhiri Sesi Portal', okLabel: 'Akhiri' }))) return;
  await apiFetch(API + '/admin/sessions', { method: 'POST', body: JSON.stringify({ module_id: moduleId }) });
  loadAdminSessions();
  loadCommandCenter();
}

async function revokeAllSessions() {
  if (!(await sipkeuConfirm('Akhiri SEMUA sesi kecuali sesi Anda saat ini?', { title: 'Akhiri Semua Sesi', okLabel: 'Akhiri Semua' }))) return;
  await apiFetch(API + '/admin/sessions', { method: 'POST', body: JSON.stringify({ all: true }) });
  loadAdminSessions();
  loadCommandCenter();
}

async function loadSystemSettings() {
  const res = await apiFetch(API + '/system-settings');
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal memuat pengaturan');
  systemSettingsCache = data;
  ['kas-belanja', 'gaji-asn'].forEach(pid => {
    if (systemSettingsCache?.operator_perms) delete systemSettingsCache.operator_perms[pid];
    if (systemSettingsCache?.portals?.[pid]) {
      const k = systemSettingsCache.portals[pid];
      k.operator_username = '';
      k.operator_password = '';
      k.operator_name = '';
    }
  });
  applySystemSettingsToForm();
  if (!systemSettingsCache.portal_status) {
    systemSettingsCache.portal_status = {};
    SETTINGS_PORTAL_IDS.forEach(id => { systemSettingsCache.portal_status[id] = { enabled: true }; });
  }
}

function renderSysAdminPortalTabs() {
  const el = document.getElementById('sys-admin-portal-tabs');
  if (!el) return;
  el.innerHTML = SETTINGS_PORTAL_IDS.map(id =>
    `<button type="button" class="${id === sysActiveAdminPortal ? 'active' : ''}" onclick="selectSysAdminPortal('${id}')">${SETTINGS_PORTAL_LABELS[id]}</button>`
  ).join('');
}

function selectSysAdminPortal(id) {
  sysActiveAdminPortal = id;
  const hint = document.getElementById('sys-admin-reset-hint');
  if (hint) {
    hint.textContent = '';
    hint.classList.remove('show');
  }
  const msg = document.getElementById('sys-admin-save-msg');
  if (msg) msg.innerHTML = '';
  renderSysAdminPortalTabs();
  renderSysAdminAccessForm();
}

function renderSysAdminAccessForm() {
  const el = document.getElementById('sys-admin-access-form');
  if (!el || !systemSettingsCache) return;
  const p = systemSettingsCache.portals?.[sysActiveAdminPortal] || {};
  const label = SETTINGS_PORTAL_LABELS[sysActiveAdminPortal] || sysActiveAdminPortal;
  const hasUser = !!(p.admin_username || '').trim();
  el.innerHTML = `
    <div class="sys-admin-panel">
      <h5>
        <i class="bi bi-shield-lock"></i>
        Kredensial Admin — ${escHtml(label)}
        <span class="sys-admin-badge">${hasUser ? 'Terdaftar' : 'Belum diatur'}</span>
      </h5>
      <div class="settings-form-grid">
        <div>
          <label class="form-label" for="sys-admin-user">Username Admin</label>
          <input type="text" class="form-control" id="sys-admin-user" value="${escHtml(p.admin_username || '')}" autocomplete="off" placeholder="contoh: admin">
        </div>
        <div>
          <label class="form-label" for="sys-admin-name">Nama Admin</label>
          <input type="text" class="form-control" id="sys-admin-name" value="${escHtml(p.admin_name || '')}" autocomplete="off" placeholder="Nama tampilan">
        </div>
        <div style="grid-column:1/-1">
          <label class="form-label" for="sys-admin-pass">Password Baru</label>
          ${pwdFieldHtml('sys-admin-pass', 'Isi untuk membuat atau mengubah password')}
        </div>
      </div>
      <p class="sys-admin-panel-hint mb-0"><i class="bi bi-info-circle me-1"></i>Kosongkan password jika hanya mengubah username/nama. Tombol <strong>Reset Password</strong> membuat password sementara yang harus segera disalin.</p>
    </div>`;
}

function collectPortalAdminFromForm(forcePassword) {
  if (!systemSettingsCache) systemSettingsCache = { portals: {}, operator_perms: {} };
  if (!systemSettingsCache.portals) systemSettingsCache.portals = {};
  const id = sysActiveAdminPortal;
  const cur = systemSettingsCache.portals[id] || {};
  const adminPass = (document.getElementById('sys-admin-pass')?.value || '').trim();
  const username = (document.getElementById('sys-admin-user')?.value || '').trim();
  const name = (document.getElementById('sys-admin-name')?.value || '').trim();
  if (!username) throw new Error('Username admin wajib diisi');
  if (forcePassword && !adminPass) throw new Error('Password admin wajib diisi');
  const entry = {
    ...cur,
    admin_username: username,
    admin_name: name || cur.admin_name || 'Administrator SIPKEU',
    admin_password: adminPass || cur.admin_password || '********',
    operator_username: cur.operator_username || '',
    operator_password: cur.operator_password || '********',
    operator_name: cur.operator_name || '',
  };
  if (isAdminOnlyPortal(id)) {
    entry.operator_username = '';
    entry.operator_password = '';
    entry.operator_name = '';
  }
  systemSettingsCache.portals[id] = entry;
  return adminPass;
}

function generateTempAdminPassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789';
  let out = 'Adm';
  for (let i = 0; i < 7; i++) out += chars[Math.floor(Math.random() * chars.length)];
  return out;
}

async function putSystemSettingsPayload() {
  if (systemSettingsCache?.operator_perms) {
    delete systemSettingsCache.operator_perms['kas-belanja'];
    delete systemSettingsCache.operator_perms['gaji-asn'];
  }
  const payload = {
    settings_portal_username: document.getElementById('sys-settings-user')?.value.trim() || systemSettingsCache.settings_portal_username,
    settings_portal_password: document.getElementById('sys-settings-pass')?.value || '',
    settings_portal_name: document.getElementById('sys-settings-name')?.value.trim() || systemSettingsCache.settings_portal_name,
    portals: systemSettingsCache.portals,
    operator_perms: systemSettingsCache.operator_perms,
    portal_status: systemSettingsCache.portal_status || {},
  };
  const res = await apiFetch(API + '/system-settings', { method: 'PUT', body: JSON.stringify(payload) });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Gagal menyimpan');
  systemSettingsCache = data.data || data;
  const passEl = document.getElementById('sys-settings-pass');
  if (passEl) passEl.value = '';
  renderSysAdminAccessForm();
  return data;
}

async function saveSystemSettings() {
  const msg = document.getElementById('sys-save-msg');
  try {
    const data = await putSystemSettingsPayload();
    if (msg) msg.innerHTML = '<span class="text-success"><i class="bi bi-check-circle me-1"></i>' + (data.message || 'Profil Super Admin tersimpan') + '</span>';
  } catch (err) {
    if (msg) msg.innerHTML = '<span class="text-danger">' + err.message + '</span>';
  }
}

async function savePortalAdminAccess() {
  const msg = document.getElementById('sys-admin-save-msg');
  const hint = document.getElementById('sys-admin-reset-hint');
  try {
    const newPass = collectPortalAdminFromForm(false);
    const data = await putSystemSettingsPayload();
    if (hint) {
      hint.textContent = '';
      hint.classList.remove('show');
    }
    if (msg) {
      msg.innerHTML = '<span class="text-success"><i class="bi bi-check-circle me-1"></i>' +
        (data.message || 'Admin portal tersimpan') +
        (newPass ? ' * Password admin telah diperbarui.' : '') + '</span>';
    }
  } catch (err) {
    if (msg) msg.innerHTML = '<span class="text-danger">' + err.message + '</span>';
  }
}

async function resetPortalAdminPassword() {
  const msg = document.getElementById('sys-admin-save-msg');
  const hint = document.getElementById('sys-admin-reset-hint');
  const label = SETTINGS_PORTAL_LABELS[sysActiveAdminPortal] || sysActiveAdminPortal;
  const tempPass = generateTempAdminPassword();
  if (!(await sipkeuConfirm('Reset password admin portal ' + label + '? Password sementara akan dibuat.', { title: 'Reset Password', okLabel: 'Reset', okClass: 'btn-warning' }))) return;
  try {
    const passInput = document.getElementById('sys-admin-pass');
    if (passInput) {
      passInput.value = tempPass;
      passInput.type = 'text';
    }
    collectPortalAdminFromForm(true);
    const data = await putSystemSettingsPayload();
    const passAfter = document.getElementById('sys-admin-pass');
    if (passAfter) {
      passAfter.value = tempPass;
      passAfter.type = 'text';
    }
    if (hint) {
      hint.innerHTML = `<i class="bi bi-key-fill me-1"></i>Password sementara admin <strong>${escHtml(label)}</strong>: <code>${escHtml(tempPass)}</code> — salin sekarang sebelum menutup halaman.`;
      hint.classList.add('show');
    }
    if (msg) msg.innerHTML = '<span class="text-success"><i class="bi bi-check-circle me-1"></i>' + (data.message || 'Password admin berhasil direset') + '</span>';
  } catch (err) {
    if (msg) msg.innerHTML = '<span class="text-danger">' + err.message + '</span>';
  }
}

function applyRoleUI() {
  document.body.classList.toggle('role-admin', isAdmin());
  document.body.classList.toggle('role-operator', currentUser?.role === 'operator');
  applyPermissionUI();
  const roleLabel = isAdmin() ? 'Administrator' : (currentUser?.role === 'settings-admin' ? 'Pengaturan Sistem' : 'Operator');
  const el = document.getElementById('sidebar-user-role');
  if (el) el.textContent = `${currentUser?.name || '—'} * ${roleLabel}`;
  if (currentUser && isAdmin()) {
    applyPejabatUI();
  } else if (currentUser && currentUser.role !== 'settings-admin') {
    const av = document.getElementById('topbar-avatar');
    const nama = document.getElementById('topbar-pa-nama');
    const jab = document.getElementById('topbar-pa-jabatan');
    const parts = (currentUser.name || 'AD').split(/\s+/);
    if (av) av.textContent = (parts[0]?.[0] || 'A') + (parts[1]?.[0] || 'D');
    if (nama) nama.textContent = currentUser.name || 'Administrator';
    if (jab) jab.textContent = 'Dinas Pendidikan';
  }
  updateDashGreeting();
}

async function tryRestoreSession() {
  const token = sessionStorage.getItem('sipkeu_token');
  const inApp = sessionStorage.getItem('sipkeu_in_app') === '1';
  const storedApp = sessionStorage.getItem('sipkeu_app') || 'sekretariat';

  if (!token || !inApp) {
    if (token) sessionStorage.removeItem('sipkeu_token');
    showPortal();
    return;
  }

  // Portal pengaturan tidak di-restore otomatis (hindari layar blank/stuck)
  if (storedApp === 'pengaturan') {
    sessionStorage.removeItem('sipkeu_token');
    sessionStorage.removeItem('sipkeu_in_app');
    showPortal();
    return;
  }

  selectedPortalApp = storedApp;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const res = await fetch(API + '/auth/me', {
      cache: 'no-store',
      signal: ctrl.signal,
      headers: authHeaders(),
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error('Sesi tidak valid');
    currentUser = await res.json();
    selectedPortalApp = resolvePortalApp(currentUser?.app_module);
    if (selectedPortalApp === 'pengaturan') {
      endPortalSession();
      showPortal();
      return;
    }
    sessionStorage.setItem('sipkeu_app', selectedPortalApp);
    resetPortalLocalState();
    if (selectedPortalApp === 'kas-belanja') await bootKasApp(true);
    else if (selectedPortalApp === 'gaji-asn') await bootGajiApp(true);
    else await bootApp(true);
  } catch {
    clearTimeout(timer);
    endPortalSession();
    showPortal();
  }
}

async function doLogin(e) {
  e.preventDefault();
  const btn = document.getElementById('btn-login');
  const errEl = document.getElementById('login-error');
  errEl.classList.remove('show');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-2"></span>Memproses…';
  try {
    const loginHeaders = { 'Content-Type': 'application/json' };
    if (selectedPortalApp) {
      loginHeaders['X-SIPKEU-App'] = selectedPortalApp;
    }
    const res = await fetch(API + '/auth/login', {
      method: 'POST',
      headers: loginHeaders,
      body: JSON.stringify({
        username: document.getElementById('login-username').value.trim(),
        password: document.getElementById('login-password').value,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Login gagal');
    sessionStorage.setItem('sipkeu_token', data.token);
    selectedPortalApp = resolvePortalApp(data.app_module);
    sessionStorage.setItem('sipkeu_app', selectedPortalApp);
    markInAppSession();
    resetPortalLocalState();
    currentUser = data;
    if (selectedPortalApp === 'kas-belanja') await bootKasApp(false);
    else if (selectedPortalApp === 'gaji-asn') await bootGajiApp(false);
    else if (selectedPortalApp === 'pengaturan') await bootSettingsApp(false);
    else await bootApp(false);
  } catch (err) {
    document.getElementById('login-screen')?.classList.remove('hidden');
    document.getElementById('portal-screen')?.classList.add('hidden');
    document.getElementById('settings-app-shell')?.classList.remove('visible');
    errEl.textContent = err.message || 'Login gagal';
    errEl.classList.add('show');
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-box-arrow-in-right me-2"></i>Masuk';
    const pw = document.getElementById('login-password');
    if (pw) pw.value = '';
  }
}

async function doLogout() {
  try { await apiFetch(API + '/auth/logout', { method: 'POST' }); } catch (_) {}
  showPortal();
}

async function bootApp(fromRestore = true) {
  if (!fromRestore) markInAppSession();
  resetPortalLocalState();
  showApp();
  applyPortalBranding();
  resetAppPageUI();
  try {
    const prefetch = [];
    prefetch.push(loadSettings(true));
    if (canDo('view_dashboard') || canAccessTransaksi() || canDo('view_register')) {
      prefetch.push(fetchAllTransactions(false).catch(() => {}));
    }
    await Promise.all(prefetch);
    initForm();
  } catch (e) {
    console.warn('bootApp partial load:', e);
    initForm();
  }
  // Setelah loadSettings: appSettings sudah dari server — baru sync pejabat.
  syncPortalPejabat();
  applyPejabatUI();
  fillSettingsForm();
  applyPermissionUI();
  if (canDo('view_dashboard')) {
    showPage('dashboard', document.getElementById('nav-dashboard'));
  } else if (canAccessTransaksi()) {
    showPage('transaksi', document.getElementById('nav-transaksi'));
  } else if (canDo('view_register')) {
    showPage('register', document.getElementById('nav-register'));
  } else {
    showPage('transaksi', document.getElementById('nav-transaksi'));
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────
function formatRupiah(n) {
  if (!n && n !== 0) return 'Rp 0';
  return 'Rp ' + Number(n).toLocaleString('id-ID');
}
function formatKwitansiAmount(n) {
  if (!n && n !== 0) return '0,00';
  return Number(n).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function capitalizeTerbilang(text) {
  if (!text) return '';
  return text.replace(/\b\w/g, c => c.toUpperCase());
}
function formatTanggal(s) {
  if (!s) return '-';
  const d = new Date(s + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
}
function formatTanggalShort(s) {
  if (!s) return '-';
  const d = new Date(s + 'T00:00:00');
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
}
function formatTanggalTable(s) {
  if (!s) return '—';
  const d = new Date(s + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return s;
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

// Terbilang
function terbilang(n) {
  const satuan = ['','satu','dua','tiga','empat','lima','enam','tujuh','delapan','sembilan','sepuluh','sebelas','dua belas','tiga belas','empat belas','lima belas','enam belas','tujuh belas','delapan belas','sembilan belas'];
  const ribuan = ['','ribu','juta','miliar','triliun'];
  if (n === 0) return 'nol';
  if (n < 0) return 'minus ' + terbilang(-n);
  let result = '', level = 0;
  while (n > 0) {
    const rem = n % 1000;
    if (rem !== 0) {
      result = cvtH(rem, satuan) + (ribuan[level] ? ' ' + ribuan[level] : '') + (result ? ' ' : '') + result;
    }
    n = Math.floor(n / 1000); level++;
  }
  return result.trim();
}
function cvtH(n, s) {
  if (n < 20) return s[n];
  if (n < 100) { const t=['','','dua puluh','tiga puluh','empat puluh','lima puluh','enam puluh','tujuh puluh','delapan puluh','sembilan puluh']; return t[Math.floor(n/10)] + (n%10 ? ' '+s[n%10] : ''); }
  const h = Math.floor(n/100), r = n%100;
  return (h===1?'seratus':s[h]+' ratus') + (r ? ' '+cvtH(r,s) : '');
}

// ── Navigation ──────────────────────────────────────────────────────────
function playBreathSlash() {
  const overlay = document.getElementById('breath-overlay');
  overlay.classList.remove('active');
  void overlay.offsetWidth;
  overlay.classList.add('active');
  setTimeout(() => overlay.classList.remove('active'), 600);
}

function toggleNavGroup(id) {
  document.getElementById(id)?.classList.toggle('open');
}

function syncSidebarCollapseUI() {
  const collapsed = document.body.classList.contains('sidebar-collapsed');
  const btn = document.getElementById('btn-collapse-sidebar');
  if (btn) {
    btn.title = collapsed ? 'Expand Sidebar' : 'Collapse Sidebar';
    btn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    btn.setAttribute('aria-label', collapsed ? 'Perlebar sidebar' : 'Ciutkan sidebar');
    const label = btn.querySelector('span');
    if (label) label.textContent = collapsed ? 'Expand Sidebar' : 'Collapse Sidebar';
  }
  document.querySelectorAll('#sidebar nav a').forEach(a => {
    const text = (a.querySelector('.nav-text')?.textContent || '').trim();
    if (text) {
      if (collapsed) a.setAttribute('title', text);
      else a.removeAttribute('title');
    }
  });
  try { chartForecast?.resize(); } catch (_) {}
  try { typeof resizeDashMovedCharts === 'function' && resizeDashMovedCharts(); } catch (_) {}
}

function toggleSidebarCollapse() {
  // Di mobile, sidebar memakai overlay — collapse rail tidak dipakai
  if (window.matchMedia('(max-width: 991.98px)').matches) return;
  document.body.classList.toggle('sidebar-collapsed');
  const collapsed = document.body.classList.contains('sidebar-collapsed');
  try { localStorage.setItem('sipkeu_sidebar_collapsed', collapsed ? '1' : '0'); } catch (_) {}
  syncSidebarCollapseUI();
  // pastikan layout ikut setelah transisi lebar
  requestAnimationFrame(() => {
    try { typeof resizeDashMovedCharts === 'function' && resizeDashMovedCharts(); } catch (_) {}
  });
  setTimeout(() => {
    try { typeof resizeDashMovedCharts === 'function' && resizeDashMovedCharts(); } catch (_) {}
    window.dispatchEvent(new Event('resize'));
  }, 320);
}

function initSidebarCollapse() {
  try {
    if (localStorage.getItem('sipkeu_sidebar_collapsed') === '1'
      && !window.matchMedia('(max-width: 991.98px)').matches) {
      document.body.classList.add('sidebar-collapsed');
    }
  } catch (_) {}
  syncSidebarCollapseUI();
  if (!document.documentElement.dataset.sidebarCollapseResize) {
    document.documentElement.dataset.sidebarCollapseResize = '1';
    window.addEventListener('resize', () => {
      if (window.matchMedia('(max-width: 991.98px)').matches) {
        // Biarkan class tersimpan, tapi UI mobile tidak mengandalkan rail
        syncSidebarCollapseUI();
      } else {
        syncSidebarCollapseUI();
      }
    });
  }
}

function closeMobileSidebar() {
  document.body.classList.remove('sidebar-open', 'kas-sidebar-open', 'gaji-sidebar-open');
  closeSettingsMobileSidebar();
}

function toggleMobileSidebar(which) {
  const openClass = which === 'kas' ? 'kas-sidebar-open' : which === 'gaji' ? 'gaji-sidebar-open' : 'sidebar-open';
  const willOpen = !document.body.classList.contains(openClass);
  closeMobileSidebar();
  if (willOpen) {
    if (which === 'kas') document.body.classList.add('kas-sidebar-open');
    else if (which === 'gaji') document.body.classList.add('gaji-sidebar-open');
    else document.body.classList.add('sidebar-open');
  }
}

function initMobileSidebarUx() {
  if (document.documentElement.dataset.mobileSidebarUx) return;
  document.documentElement.dataset.mobileSidebarUx = '1';
  const onBackdropTap = (e) => {
    const t = e.target;
    if (t?.classList?.contains('settings-sidebar-backdrop')) closeSettingsMobileSidebar();
    else if (t?.classList?.contains('sidebar-backdrop')) closeMobileSidebar();
  };
  document.addEventListener('click', onBackdropTap);
  document.addEventListener('touchend', (e) => {
    const t = e.target;
    if (t?.classList?.contains('sidebar-backdrop') || t?.classList?.contains('settings-sidebar-backdrop')) {
      e.preventDefault();
      onBackdropTap(e);
    }
  }, { passive: false });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (document.getElementById('dash-design-modal')?.classList.contains('open')) {
        closeDashDesignCodeModal();
        return;
      }
      if (document.getElementById('dash-action-modal')?.classList.contains('open')) {
        closeDashActionModal();
        return;
      }
      if (document.getElementById('cmd-palette-backdrop')?.classList.contains('open')) {
        closeCommandPalette();
        return;
      }
      closeNotifPanel();
      closeMobileSidebar();
    }
    const isK = e.key === 'k' || e.key === 'K';
    if ((e.ctrlKey || e.metaKey) && isK) {
      const shell = document.getElementById('app-shell');
      if (!shell?.classList.contains('visible')) return;
      e.preventDefault();
      openCommandPalette();
    }
  });
  document.addEventListener('click', (e) => {
    const pop = document.getElementById('midnight-notif-popover');
    const btn = document.getElementById('btn-notif-toggle');
    if (!pop?.classList.contains('open')) return;
    if (pop.contains(e.target) || btn?.contains(e.target)) return;
    closeNotifPanel();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth >= 992) closeMobileSidebar();
  });
}

let cmdPaletteIndex = 0;
let cmdPaletteItems = [];

function getCommandPaletteCommands() {
  const cmds = [];
  const push = (id, label, hint, run, icon) => cmds.push({ id, label, hint, run, icon });
  push('dashboard', 'Dashboard', 'Ringkasan keuangan', () => showPage('dashboard', document.getElementById('nav-dashboard')), 'bi-house-door');
  if (canDo('import_anggaran')) push('rak', 'RAK / Impor Anggaran', 'Upload Anggaran.xlsx', () => showModalImporAnggaran(), 'bi-calendar2-range');
  if (canDo('view_rekap')) push('realisasi', 'Realisasi', 'Monitoring & laporan', () => showPage('realisasi', document.getElementById('nav-realisasi')), 'bi-graph-up-arrow');
  if (canDo('view_dashboard')) {
    push('prediksi', 'Prediksi Anggaran', 'OLS & proyeksi serapan', () => showPage('prediksi', document.getElementById('nav-prediksi')), 'bi-activity');
    push('analisis', 'Analisis Akun', 'Realisasi by account', () => showPage('analisis', document.getElementById('nav-analisis')), 'bi-pie-chart');
    push('aksi', 'Aksi Cepat', 'Notifikasi & pintasan', () => showPage('aksi', document.getElementById('nav-aksi')), 'bi-lightning-charge');
    push('anomali', 'Deteksi Anomali', 'Audit transaksi mencurigakan', () => showPage('anomali', document.getElementById('nav-anomali')), 'bi-shield-exclamation');
  }
  if (canAccessTransaksi()) push('transaksi', 'Transaksi', 'Tambah / kelola transaksi', () => showPage('transaksi', document.getElementById('nav-transaksi')), 'bi-receipt-cutoff');
  if (canDo('view_register')) push('register', 'Register Pengeluaran', 'Buku register', () => showPage('register', document.getElementById('nav-register')), 'bi-wallet2');
  if (canDo('view_pejabat')) push('pejabat', 'Pejabat Keuangan', 'PA & Bendahara', () => showPage('pengaturan', document.getElementById('nav-pejabat')), 'bi-person-gear');
  if (isAdmin()) push('operators', 'Kelola Operator', 'Master data pengguna', () => showPage('operators', document.getElementById('nav-operators')), 'bi-people');
  push('portal', 'Portal Aplikasi', 'Kembali ke portal', () => backToPortal(), 'bi-grid-3x3-gap');
  push('theme-light', 'Mode Light', 'Tema terang', () => {
    document.querySelector('[data-portal-ui="app-dynamic"] [data-mode="light"]')?.click();
  }, 'bi-sun-fill');
  push('theme-dark', 'Mode Dark', 'Tema gelap Midnight', () => {
    document.querySelector('[data-portal-ui="app-dynamic"] [data-mode="dark"]')?.click();
  }, 'bi-moon-stars-fill');
  return cmds;
}

function filterCommandPalette() {
  const q = (document.getElementById('cmd-palette-input')?.value || '').trim().toLowerCase();
  const all = getCommandPaletteCommands();
  cmdPaletteItems = q
    ? all.filter(c => c.label.toLowerCase().includes(q) || (c.hint || '').toLowerCase().includes(q) || c.id.includes(q))
    : all;
  cmdPaletteIndex = 0;
  renderCommandPaletteList();
}

function renderCommandPaletteList() {
  const list = document.getElementById('cmd-palette-list');
  if (!list) return;
  if (!cmdPaletteItems.length) {
    list.innerHTML = '<div class="cmd-palette-empty">Tidak ada hasil</div>';
    return;
  }
  list.innerHTML = cmdPaletteItems.map((c, i) => `
    <button type="button" class="cmd-palette-item${i === cmdPaletteIndex ? ' is-active' : ''}" data-cmd-idx="${i}" onclick="runCommandPaletteItem(${i})">
      <i class="bi ${c.icon}"></i>
      <div><div>${escHtml(c.label)}</div><small>${escHtml(c.hint || '')}</small></div>
    </button>`).join('');
}

function runCommandPaletteItem(idx) {
  const item = cmdPaletteItems[idx];
  closeCommandPalette();
  if (item?.run) item.run();
}

function openCommandPalette() {
  closeNotifPanel();
  const bd = document.getElementById('cmd-palette-backdrop');
  if (!bd) return;
  bd.classList.add('open');
  const input = document.getElementById('cmd-palette-input');
  if (input) input.value = '';
  filterCommandPalette();
  setTimeout(() => input?.focus(), 30);
}

function closeCommandPalette() {
  document.getElementById('cmd-palette-backdrop')?.classList.remove('open');
}

function toggleNotifPanel() {
  const pop = document.getElementById('midnight-notif-popover');
  const btn = document.getElementById('btn-notif-toggle');
  if (!pop) return;
  const open = !pop.classList.contains('open');
  pop.classList.toggle('open', open);
  btn?.setAttribute('aria-expanded', open ? 'true' : 'false');
  if (open) {
    const dash = document.getElementById('page-dashboard');
    if (dash?.classList.contains('active')) {
      document.getElementById('dash-notif-list')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }
}

function closeNotifPanel() {
  document.getElementById('midnight-notif-popover')?.classList.remove('open');
  document.getElementById('btn-notif-toggle')?.setAttribute('aria-expanded', 'false');
}

document.addEventListener('keydown', (e) => {
  const bd = document.getElementById('cmd-palette-backdrop');
  if (!bd?.classList.contains('open')) return;
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    cmdPaletteIndex = Math.min(cmdPaletteItems.length - 1, cmdPaletteIndex + 1);
    renderCommandPaletteList();
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    cmdPaletteIndex = Math.max(0, cmdPaletteIndex - 1);
    renderCommandPaletteList();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    runCommandPaletteItem(cmdPaletteIndex);
  }
});

function showPage(name, el) {
  const pagePerms = {
    dashboard: 'view_dashboard',
    prediksi: 'view_dashboard',
    analisis: 'view_dashboard',
    anomali: 'view_dashboard',
    aksi: 'view_dashboard',
    realisasi: 'view_rekap',
    pengaturan: 'view_pejabat',
    register: 'view_register',
  };
  const need = pagePerms[name];
  if (need && !canDo(need)) {
    if (canAccessTransaksi()) return showPage('transaksi', document.getElementById('nav-transaksi'));
    return false;
  }
  if (name === 'operators' && !isAdmin()) {
    if (canAccessTransaksi()) return showPage('transaksi', document.getElementById('nav-transaksi'));
    return false;
  }
  const activePage = document.querySelector('#app-shell .page.active');
  if (activePage?.id === 'page-transaksi' && name !== 'transaksi') discardUnsavedTrxDraft();
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('#sidebar nav a').forEach(a => a.classList.remove('active'));
  const pageEl = document.getElementById('page-' + name);
  if (!pageEl) return false;
  pageEl.classList.add('active');
  if (el) el.classList.add('active');
  const titles = {
    dashboard: 'Dashboard',
    prediksi: 'Prediksi Anggaran',
    analisis: 'Analisis Akun',
    anomali: 'Deteksi Anomali',
    aksi: 'Aksi Cepat',
    transaksi: 'Transaksi',
    register: 'Register Pengeluaran',
    realisasi: 'Realisasi',
    pengaturan: 'Pejabat Keuangan',
    operators: 'Kelola Operator',
  };
  document.getElementById('topbar-title').textContent = titles[name] || name;
  document.getElementById('topbar-crumb').textContent = titles[name] || name;
  closeMobileSidebar();
  if (name === 'dashboard') {
    if (!pageIsFresh('dashboard')) loadDashboard().then(() => touchPage('dashboard')).catch(() => {});
    else resizeDashMovedCharts();
  } else if (name === 'prediksi' || name === 'analisis' || name === 'aksi' || name === 'anomali') {
    if (name === 'analisis') {
      refreshAnalisisPage(false);
    } else if (name === 'anomali') {
      refreshAnomaliPage();
    } else if (name === 'prediksi') {
      refreshPrediksiPage(false);
    } else {
      ensureDashDataThen();
    }
  } else if (name === 'transaksi') {
    if (!pageIsFresh('transaksi') || !allTransactions.length) {
      loadTransaksi(false).then(() => touchPage('transaksi')).catch(() => {});
    }
  } else if (name === 'register') {
    if (!pageIsFresh('register') || !allTransactions.length) {
      loadRegister(false).then(() => touchPage('register')).catch((err) => {
      console.error('loadRegister:', err);
      const tbody = document.getElementById('reg-preview-tbody');
      if (tbody) {
        const msg = (err && err.message) ? String(err.message) : 'Gagal memuat register';
        const cols = (typeof RG_REGISTER_COLS !== 'undefined') ? RG_REGISTER_COLS : 12;
        tbody.innerHTML = '<tr><td colspan="' + cols + '" style="text-align:center;padding:12px">' + escapeHtmlRegister(msg) + '</td></tr>';
      }
    });
    }
  } else if (name === 'realisasi') {
    if (!pageIsFresh('realisasi') || !realisasiReportCache) {
      loadRealisasi(false).then(() => touchPage('realisasi')).catch((err) => { console.error('loadRealisasi:', err); });
    }
  } else if (name === 'pengaturan') {
    loadSettings(true).then(() => { fillSettingsForm(); touchPage('pengaturan'); }).catch(() => fillSettingsForm());
  } else if (name === 'operators') {
    loadPortalOperators(true).then(() => touchPage('operators')).catch(() => {});
  }
}

// ── Cascading Form ──────────────────────────────────────────────────────
const BPK_UNIT = '1.01.0.00.0.00.01.0000';

function normalizeJenisTransaksi(v) {
  return String(v || 'UP').trim().toUpperCase() === 'LS' ? 'LS' : 'UP';
}

function getJenisTransaksiFromForm() {
  return normalizeJenisTransaksi(document.getElementById('f-jenis-trx')?.value);
}

function inferJenisTransaksi(t) {
  if (t?.jenis_transaksi) return normalizeJenisTransaksi(t.jenis_transaksi);
  const bpk = String(t?.no_bpk || '');
  if (bpk.includes('/BPK/LS/')) return 'LS';
  const np2d = String(t?.no_np2d || '');
  if (np2d.includes('/NP2D-PPTK/LS/')) return 'LS';
  return 'UP';
}

function trxJenisLabel(t) {
  return inferJenisTransaksi(t);
}

function np2dDocPath(jenis) {
  return `NP2D-PPTK/${normalizeJenisTransaksi(jenis)}`;
}

function parseBpkSeq(noBpk, bpkCode, jenis) {
  if (!noBpk || !String(noBpk).includes('/' + bpkCode + '/')) return 0;
  const j = normalizeJenisTransaksi(jenis);
  if (!String(noBpk).includes('/BPK/' + j + '/')) return 0;
  const m = String(noBpk).match(/^(\d+)\/BPK\//i);
  return m ? parseInt(m[1], 10) : 0;
}

function generateNoBPK(tanggal, jenis) {
  if (!tanggal) return '';
  const [year, month] = tanggal.split('-');
  const cfg = getPortalAppConfig();
  const j = normalizeJenisTransaksi(jenis);
  let maxSeq = 0;
  for (const t of allTransactions) {
    if (editingId != null && t.id === editingId) continue;
    if (inferJenisTransaksi(t) !== j) continue;
    maxSeq = Math.max(maxSeq, parseBpkSeq(t.no_bpk, cfg.bpkCode, j));
  }
  const seq = String(maxSeq + 1).padStart(4, '0');
  return `${seq}/BPK/${j}/${BPK_UNIT}/${cfg.bpkCode}/${month}/${year}`;
}

function hasTrxFormInput() {
  const v = id => (document.getElementById(id)?.value || '').trim();
  if (v('f-penerima') || v('f-nobast') || v('f-nokontrak') || v('f-uraian')) return true;
  if (v('f-kegiatan') || v('f-subkegiatan') || v('f-pekerjaan')) return true;
  if ((parseFloat(document.getElementById('f-nilai')?.value) || 0) > 0) return true;
  if (v('f-ntpn') || v('f-ntb')) return true;
  return Array.from(document.querySelectorAll('#potongan-rows .potongan-row')).some(row => {
    const j = row.querySelector('.potongan-jenis')?.value;
    return !!j;
  });
}

function updateNoBPK() {
  if (editingId != null) return;
  const el = document.getElementById('f-nobpk');
  if (!el) return;
  if (!hasTrxFormInput()) {
    el.value = '';
    updateNoNP2D(true);
    return;
  }
  el.value = generateNoBPK(document.getElementById('f-tanggal').value, getJenisTransaksiFromForm());
  updateNoNP2D();
}

function onJenisTransaksiChange() {
  updateNoBPK();
}

function parseNp2dSeq(noNp2d, bpkCode, jenis) {
  if (!noNp2d) return 0;
  const s = String(noNp2d);
  if (!s.includes('/' + bpkCode + '/')) return 0;
  const j = normalizeJenisTransaksi(jenis);
  const tagged = s.match(new RegExp('^(\d+)/NP2D-PPTK/(UP|LS)/', 'i'));
  if (tagged) return normalizeJenisTransaksi(tagged[2]) === j ? parseInt(tagged[1], 10) : 0;
  if (j === 'UP' && /\/NP2D-PPTK\//i.test(s)) {
    const m = s.match(/^(\d+)\//);
    return m ? parseInt(m[1], 10) : 0;
  }
  return 0;
}

function generateNoNP2D(tanggal, jenis) {
  if (!tanggal) return '';
  const [year, month] = tanggal.split('-');
  const cfg = getPortalAppConfig();
  const j = normalizeJenisTransaksi(jenis);
  let maxSeq = 0;
  for (const t of allTransactions) {
    if (editingId != null && t.id === editingId) continue;
    if (inferJenisTransaksi(t) !== j) continue;
    maxSeq = Math.max(maxSeq, parseNp2dSeq(t.no_np2d, cfg.bpkCode, j));
  }
  const seq = String(maxSeq + 1).padStart(4, '0');
  return `${seq}/${np2dDocPath(j)}/${BPK_UNIT}/${cfg.bpkCode}/${month}/${year}`;
}

function updateNoNP2D(clear) {
  if (editingId != null) return;
  const el = document.getElementById('f-nonp2d');
  if (!el) return;
  if (clear || !hasTrxFormInput()) { el.value = ''; return; }
  el.value = generateNoNP2D(document.getElementById('f-tanggal').value, getJenisTransaksiFromForm());
}

function initTrxFormBpkListeners() {
  const form = document.getElementById('trx-form');
  if (!form || form.dataset.bpkListen) return;
  form.dataset.bpkListen = '1';
  form.addEventListener('input', e => {
    if (editingId != null) return;
    const id = e.target?.id || '';
    if (['f-penerima', 'f-nobast', 'f-nokontrak', 'f-uraian', 'f-nilai', 'f-ntpn', 'f-ntb'].includes(id)) {
      updateNoBPK();
    }
  });
  form.addEventListener('change', e => {
    if (editingId != null) return;
    const id = e.target?.id || '';
    if (['f-tanggal', 'f-kegiatan', 'f-subkegiatan', 'f-pekerjaan', 'f-jenis-trx'].includes(id)) {
      updateNoBPK();
    }
  });
}

function initForm() {
  refreshKegiatanDropdown();
  initTrxFormBpkListeners();
  // Auto-fill static fields
  document.getElementById('f-pa').value = DB.pa.nama;
  document.getElementById('f-bendahara').value = DB.bendahara.nama;
  document.getElementById('f-tanggal').value = new Date().toISOString().slice(0, 10);
  document.getElementById('f-nobpk').value = '';
}

function refreshKegiatanDropdown(preserveSelection = true) {
  const sel = document.getElementById('f-kegiatan');
  if (!sel) return;
  const cur = preserveSelection ? sel.value : '';
  const list = dbKegiatan();
  sel.innerHTML = '<option value="">— Pilih Kegiatan —</option>';
  list.forEach(k => sel.add(new Option(k, k)));
  if (preserveSelection && cur && list.includes(cur)) sel.value = cur;
  else sel.value = '';
  sel.disabled = false;
  const hint = document.getElementById('f-kegiatan-empty-hint');
  if (hint) hint.style.display = list.length ? 'none' : '';
}

function applyRakFromServer(rakRows) {
  // Selalu reset agar tiap portal berdiri sendiri (portal kosong tidak mewarisi RAK portal sebelumnya).
  rakRows = Array.isArray(rakRows) ? rakRows : [];
  DB.rak = rakRows.map(r => [
    r.kegiatan || '',
    r.sub_kegiatan || '',
    r.kode_rekening || '',
    r.pekerjaan || '',
    r.pptk || ''
  ]);
  rakRows.forEach(r => {
    if (r.pptk && r.pptk_nip) DB.nip[r.pptk] = r.pptk_nip;
  });
}

function onKegiatanChange() {
  const keg = document.getElementById('f-kegiatan').value;
  const subSel = document.getElementById('f-subkegiatan');
  const pkSel = document.getElementById('f-pekerjaan');

  subSel.innerHTML = '<option value="">— Pilih Sub Kegiatan —</option>';
  pkSel.innerHTML = '<option value="">— Pilih Pekerjaan —</option>';
  document.getElementById('f-koderek').value = '';
  document.getElementById('f-pptk').value = '';
  document.getElementById('f-nilai').value = 0;
  updatePaguRekeningUI();
  subSel.disabled = !keg;
  pkSel.disabled = true;

  if (!keg) return;
  dbSubKegiatan(keg).forEach(s => subSel.add(new Option(s, s)));
}

function onSubKegiatanChange() {
  const keg = document.getElementById('f-kegiatan').value;
  const sub = document.getElementById('f-subkegiatan').value;
  const pkSel = document.getElementById('f-pekerjaan');

  pkSel.innerHTML = '<option value="">— Pilih Pekerjaan —</option>';
  document.getElementById('f-koderek').value = '';
  document.getElementById('f-pptk').value = '';
  document.getElementById('f-nilai').value = 0;
  updatePaguRekeningUI();
  pkSel.disabled = !sub;

  if (!sub) return;
  dbPekerjaan(keg, sub).forEach(p => {
    pkSel.add(new Option(p.pekerjaan, JSON.stringify({ kode: p.kode, pekerjaan: p.pekerjaan, pptk: p.pptk })));
  });
}

function onPekerjaanChange() {
  document.getElementById('f-nilai').value = 0;
  const val = document.getElementById('f-pekerjaan').value;
  if (!val) {
    document.getElementById('f-koderek').value = '';
    document.getElementById('f-pptk').value = '';
    updatePaguRekeningUI();
    return;
  }
  const data = JSON.parse(val);
  document.getElementById('f-koderek').value = data.kode;
  document.getElementById('f-pptk').value = data.pptk;
  updatePaguRekeningUI();
}

// ── Dashboard ──────────────────────────────────────────────────────────
function dashTimeGreeting() {
  const h = new Date().getHours();
  if (h < 11) return 'Selamat pagi';
  if (h < 15) return 'Selamat siang';
  if (h < 18) return 'Selamat sore';
  return 'Selamat malam';
}

function updateDashGreeting() {
  const name = currentUser?.name || 'Administrator';
  const salam = dashTimeGreeting();
  const salamEl = document.getElementById('dash-greeting-salam');
  const nameEl = document.getElementById('dash-greeting-name');
  if (salamEl) salamEl.textContent = salam + ',';
  if (nameEl) nameEl.textContent = name;
  const el = document.getElementById('dash-greeting');
  if (el) el.textContent = `👋 ${salam}, ${name}`;
  const th = document.getElementById('dash-tahun');
  if (th) th.textContent = String(new Date().getFullYear());
}

let dashMonthFilter = 'YTD';
let dashKpiCache = { pagu: 0, realisasi: 0, sisa: 0, pct: 0, monthlyCum: [] };
let dashBudgetCache = null;
let dashAcctCache = null;
let dashAcctFilterLimit = 5;

function shortRp(n) {
  const v = Number(n) || 0;
  if (Math.abs(v) >= 1e9) return 'Rp ' + (v / 1e9).toFixed(2).replace('.', ',') + ' M';
  if (Math.abs(v) >= 1e6) return 'Rp ' + (v / 1e6).toFixed(0) + ' Jt';
  return formatRupiah(v);
}

function buildDashMonthCum(monthlyAll, totalPagu) {
  const nm = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  const byMo = {};
  (monthlyAll || []).forEach(m => {
    const key = String(m.bulan || '');
    const mo = key.includes('-') ? key.split('-')[1] : key;
    const mi = parseInt(mo, 10);
    if (!mi || mi < 1 || mi > 12) return;
    byMo[mi] = (byMo[mi] || 0) + (Number(m.nilai) || 0);
  });
  let cum = 0;
  const rows = [];
  for (let i = 1; i <= 12; i++) {
    const inc = byMo[i] || 0;
    cum += inc;
    rows.push({
      mo: i,
      label: nm[i - 1],
      realisasi: cum,
      pct: totalPagu > 0 ? (cum / totalPagu) * 100 : 0,
      hasData: Object.prototype.hasOwnProperty.call(byMo, i),
      monthInc: inc,
    });
  }
  return rows;
}

function renderDashMonthChips() {
  const wrap = document.getElementById('dash-month-chips');
  if (!wrap) return;
  const chips = [{ id: 'YTD', label: 'YTD' }].concat(
    dashKpiCache.monthlyCum.filter(r => r.hasData || r.mo <= new Date().getMonth() + 1).map(r => ({
      id: String(r.mo), label: r.label,
    }))
  );
  wrap.innerHTML = chips.map(c =>
    `<button type="button" class="midnight-month-chip${dashMonthFilter === c.id ? ' is-on' : ''}" data-mo="${c.id}" onclick="onDashMonthFilter('${c.id}')">${c.label}</button>`
  ).join('');
}

function onDashMonthFilter(id) {
  dashMonthFilter = id;
  renderDashMonthChips();
  applyDashMonthFilterToKpis();
  if (dashMonthMatrixOpen) renderDashMonthMatrix();
  if (dashKpiDrill) {
    const keep = dashKpiDrill;
    dashKpiDrill = null;
    onDashKpiDrill(keep);
  }
}

function scrollToDashForecast() {
  showPage('prediksi', document.getElementById('nav-prediksi'));
}

function applyDashMonthFilterToKpis() {
  const pagu = Number(dashKpiCache.pagu) || 0;
  const rows = dashKpiCache.monthlyCum || [];
  let real = Number(dashKpiCache.realisasi) || 0;
  if (dashMonthFilter !== 'YTD') {
    const mo = parseInt(dashMonthFilter, 10);
    const row = rows.find(r => r.mo === mo);
    real = row ? (Number(row.realisasi) || 0) : 0;
  }
  const sisa = Math.max(0, pagu - real);
  const pct = pagu > 0 ? (real / pagu) * 100 : 0;
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('stat-pagu', formatRupiah(pagu));
  setTxt('stat-realisasi', formatRupiah(real));
  setTxt('stat-sisa-pagu', formatRupiah(sisa));
  setTxt('stat-persen-realisasi', pagu ? (pct.toFixed(1) + '%') : '—');
  setTxt('kpi-pagu-pct', '100% dari total anggaran');
  setTxt('kpi-realisasi-pct', pagu ? (pct.toFixed(1).replace('.', ',') + '% dari pagu') : '— dari pagu');
  setTxt('kpi-sisa-pct', pagu ? (((sisa / pagu) * 100).toFixed(1).replace('.', ',') + '% dari pagu') : '— dari pagu');
  const barRea = document.getElementById('bar-realisasi');
  if (barRea) barRea.style.width = Math.min(100, Math.max(0, pct)) + '%';
  const barSisa = document.getElementById('bar-sisa');
  if (barSisa) barSisa.style.width = pagu ? Math.min(100, Math.max(0, (sisa / pagu) * 100)) + '%' : '0%';
  const barPagu = document.getElementById('stat-pagu-bar');
  if (barPagu) barPagu.style.width = Math.min(100, Math.max(0, pct)) + '%';
  const gauge = document.getElementById('kpi-serapan-gauge');
  if (gauge) gauge.style.setProperty('--pct', String(Math.min(100, Math.max(0, pct))));
  setTxt('kpi-serapan-gauge-val', pagu ? (pct.toFixed(1).replace('.', ',') + '%') : '—');

  const curMo = new Date().getMonth() + 1;
  const rakCum = (typeof buildDashRakCumTargets === 'function') ? buildDashRakCumTargets(pagu) : { hasAngkas: false, byMo: {} };
  const targetMo = dashMonthFilter === 'YTD' ? curMo : (parseInt(dashMonthFilter, 10) || curMo);
  const targetNom = rakCum.hasAngkas
    ? (rakCum.byMo[targetMo] || (pagu * (targetMo / 12)))
    : (pagu * (targetMo / 12));
  const targetPct = pagu > 0 ? (targetNom / pagu) * 100 : 0;
  const gap = pct - targetPct;
  setTxt('kpi-serapan-vs', `vs target ${targetPct.toFixed(1).replace('.', ',')}% (${gap >= 0 ? '+' : ''}${gap.toFixed(1).replace('.', ',')} pp)`);
  setTxt('kpi-sisa-vs-target', pagu ? `sisa vs target ${shortRp(Math.max(0, targetNom - real))}` : 'vs target —');

  // MoM from monthly increments
  const withData = rows.filter(r => r.hasData || r.monthInc > 0);
  if (withData.length >= 2) {
    const last = withData[withData.length - 1];
    const prev = withData[withData.length - 2];
    const mom = prev.monthInc ? ((last.monthInc - prev.monthInc) / Math.abs(prev.monthInc)) * 100 : 0;
    const momEl = document.getElementById('kpi-realisasi-mom');
    if (momEl) {
      momEl.textContent = `MoM ${mom >= 0 ? '+' : ''}${mom.toFixed(1).replace('.', ',')}%`;
      momEl.classList.toggle('up', mom >= 0);
      momEl.classList.toggle('down', mom < 0);
    }
  }
}


function resizeDashMovedCharts() {
  try { chartMonthly?.resize(); } catch (_) {}
  try { chartForecast?.resize(); } catch (_) {}
  try { chartDoughnut?.resize(); } catch (_) {}
  window.setTimeout(() => {
    try { chartMonthly?.resize(); } catch (_) {}
    try { chartForecast?.resize(); } catch (_) {}
    try { chartDoughnut?.resize(); } catch (_) {}
  }, 80);
}

function ensureDashDataThen(done) {
  const run = () => {
    if (typeof done === 'function') done();
    resizeDashMovedCharts();
  };
  if (!pageIsFresh('dashboard')) {
    loadDashboard().then(() => { touchPage('dashboard'); run(); }).catch(() => run());
  } else {
    run();
  }
}

let dashAnomalyCache = [];
let dashAnomalySelectedId = null;
let dashAnomTypeFilter = 'all';
let dashRecentTxCache = [];
let dashKpiDrill = null;
let dashMonthMatrixOpen = false;
let dashForecastScenario = 'moderat';
let dashForecastAccel = 1;
let dashForecastCache = null;
let dashAnomTolerance = 110;
let dashAnomSensitivity = 'sedang';
let dashAnomOverrides = {};
let dashDesignTab = 'tokens';
let dashDrillRowsCache = [];

const DASH_ANOM_TYPE_META = {
  all: { label: 'Semua jenis', icon: 'bi-grid' },
  failed_sp2d: { label: 'SP2D gagal', icon: 'bi-x-octagon' },
  extreme_spike: { label: 'Lonjakan', icon: 'bi-graph-up-arrow' },
  budget_limit: { label: 'Toleransi belanja', icon: 'bi-sliders' },
  split_tx: { label: 'Pemecahan nilai', icon: 'bi-scissors' },
  duplicate: { label: 'Duplikat', icon: 'bi-files' },
  vendor_burst: { label: 'Burst vendor', icon: 'bi-people' },
  weekend: { label: 'Akhir pekan', icon: 'bi-calendar-week' },
  round_nominal: { label: 'Nominal bulat', icon: 'bi-cash-stack' },
  rak_monthly: { label: 'RAK bulanan', icon: 'bi-calendar2-range' },
  pending_pile: { label: 'Antrian pending', icon: 'bi-hourglass-split' },
  stale_pending: { label: 'Pending lama', icon: 'bi-clock-history' },
  incomplete: { label: 'Data kurang', icon: 'bi-exclamation-circle' },
};

try {
  const raw = localStorage.getItem('sipkeu_dash_anom_overrides');
  if (raw) dashAnomOverrides = JSON.parse(raw) || {};
  const tol = localStorage.getItem('sipkeu_dash_anom_tol');
  if (tol) dashAnomTolerance = Math.max(100, Math.min(150, Number(tol) || 110));
  const sens = localStorage.getItem('sipkeu_dash_anom_sens');
  if (sens && ['tinggi', 'sedang', 'rendah'].includes(sens)) dashAnomSensitivity = sens;
} catch (_) {}

function anomTxSource() {
  return (allTransactions && allTransactions.length) ? allTransactions : dashRecentTxCache;
}

function anomZThreshold() {
  if (dashAnomSensitivity === 'tinggi') return 1.8;
  if (dashAnomSensitivity === 'rendah') return 2.8;
  return 2.2;
}

function anomPendingPileMin() {
  if (dashAnomSensitivity === 'tinggi') return 3;
  if (dashAnomSensitivity === 'rendah') return 8;
  return 5;
}

function anomScore(sev, extras) {
  const base = sev === 'kritis' ? 88 : sev === 'tinggi' ? 72 : sev === 'sedang' ? 54 : 36;
  return Math.min(99, Math.round(base + (Number(extras) || 0)));
}

function anomStatusLabel(st) {
  if (st === 'terverifikasi_wajar') return 'Terverifikasi wajar';
  if (st === 'ditahan') return 'SP2D ditahan';
  if (st === 'dibatalkan') return 'Dibatalkan';
  return 'Perlu investigasi';
}

function anomStatusClass(st) {
  if (st === 'terverifikasi_wajar') return 'wajar';
  if (st === 'ditahan') return 'ditahan';
  if (st === 'dibatalkan') return 'batal';
  return '';
}

function anomParseDate(t) {
  const s = String(t?.tanggal || '').slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return null;
  const d = new Date(s + 'T12:00:00');
  return Number.isNaN(d.getTime()) ? null : d;
}

function pushDashAnomaly(anomalies, item) {
  anomalies.push(item);
}

function setDashForecastScenario(scen) {
  dashForecastScenario = ['optimis', 'konservatif', 'moderat'].includes(scen) ? scen : 'moderat';
  const sel = document.getElementById('fc-scenario');
  if (sel) sel.value = dashForecastScenario;
  document.querySelectorAll('.fc-pill[data-scen]').forEach(btn => {
    btn.classList.toggle('is-on', btn.getAttribute('data-scen') === dashForecastScenario);
  });
  onDashForecastScenarioChange();
}

function onDashForecastScenarioChange() {
  const sel = document.getElementById('fc-scenario');
  if (sel?.value) dashForecastScenario = sel.value;
  document.querySelectorAll('.fc-pill[data-scen]').forEach(btn => {
    btn.classList.toggle('is-on', btn.getAttribute('data-scen') === dashForecastScenario);
  });
  if (dashBudgetCache) {
    renderDashForecast(dashBudgetCache.monthly, dashKpiCache.pagu, dashKpiCache.realisasi);
  }
}

function onDashForecastAccelChange(v) {
  dashForecastAccel = Math.max(0.8, Math.min(1.3, Number(v) || 1));
  const lab = document.getElementById('fc-accel-label');
  if (lab) lab.textContent = dashForecastAccel.toFixed(2) + '×';
  onDashForecastScenarioChange();
}

function fcPendingSum() {
  const includePending = document.getElementById('fc-include-pending')?.checked !== false;
  if (!includePending) return 0;
  const src = (allTransactions && allTransactions.length) ? allTransactions : (dashRecentTxCache || []);
  return src.filter(t => trxEffectiveStatus(t) === 'pending').reduce((a, t) => a + (Number(t.nilai) || 0), 0);
}

function fcEstimateHitMonth(series, paguN, thresholdPct) {
  const nm = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  if (!paguN) return null;
  const target = paguN * (thresholdPct / 100);
  for (let i = 0; i < 12; i++) {
    if (series[i] != null && series[i] >= target) return { mo: i + 1, label: nm[i], value: series[i] };
  }
  return null;
}

function calculateDashOlsForecast(monthlyAll, pagu, realisasiYtd, scenario) {
  const paguN = Number(pagu) || 0;
  const realYtd = Number(realisasiYtd) || 0;
  const nm = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  const nmFull = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
  const allRows = buildDashMonthCum(monthlyAll || [], paguN);
  const hist = allRows.filter(r => r.hasData || r.realisasi > 0);
  const rakCum = buildDashRakCumTargets(paguN);
  const useRak = document.getElementById('fc-use-rak')?.checked !== false && rakCum.hasAngkas;
  const seriesTarget = nm.map((_, i) => {
    const mo = i + 1;
    return useRak ? (rakCum.byMo[mo] || (paguN * (mo / 12))) : (paguN * (mo / 12));
  });
  const empty = {
    ok: false, slope: 0, intercept: 0, rSquared: 0, se: 0, nHist: hist.length,
    yearEnd: realYtd, yearPct: 0, silpa: Math.max(0, paguN - realYtd),
    yearEndMod: realYtd, yearEndOpt: realYtd, yearEndKon: realYtd,
    seriesActual: nm.map(() => null), seriesMod: nm.map(() => null),
    seriesOpt: nm.map(() => null), seriesKon: nm.map(() => null),
    seriesTarget, lastMo: hist.length ? hist[hist.length - 1].mo : 0,
    formula: '—', months: [], pendingSum: 0, momentum3: 0,
    hit75: null, hit100: null, confidence: 'rendah', targetSource: useRak ? 'RAK angkas' : 'Linier pagu/12',
    gap75: Math.max(0, paguN * 0.75 - realYtd), pagu: paguN, realYtd,
  };
  if (!paguN || hist.length < 2) return empty;

  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  hist.forEach(pt => {
    sumX += pt.mo;
    sumY += pt.realisasi;
    sumXY += pt.mo * pt.realisasi;
    sumX2 += pt.mo * pt.mo;
  });
  const n = hist.length;
  const den = n * sumX2 - sumX * sumX;
  const slope = den !== 0 ? (n * sumXY - sumX * sumY) / den : (realYtd / Math.max(1, hist[hist.length - 1].mo));
  const meanX = sumX / n;
  const meanY = sumY / n;
  const intercept = meanY - slope * meanX;
  let sse = 0, sst = 0;
  hist.forEach(pt => {
    const yp = slope * pt.mo + intercept;
    sse += Math.pow(pt.realisasi - yp, 2);
    sst += Math.pow(pt.realisasi - meanY, 2);
  });
  const rSquared = sst > 0 ? Math.min(Math.max(1 - sse / sst, 0), 0.999) : 0.9;
  const se = n > 2 ? Math.sqrt(sse / (n - 2)) : Math.abs(slope) * 0.15;
  const lastMo = hist[hist.length - 1].mo;
  const lastVal = hist[hist.length - 1].realisasi;

  const pendingSum = fcPendingSum();
  const accel = dashForecastAccel || 1;

  // Momentum: rata-rata inkrement 3 bulan terakhir berdata
  const incs = hist.map(r => r.monthInc || 0).filter((v, i) => hist[i].hasData || v > 0);
  const lastIncs = incs.slice(-3);
  const momentum3 = lastIncs.length ? lastIncs.reduce((a, b) => a + b, 0) / lastIncs.length : slope;

  const seriesActual = nm.map((_, i) => {
    const row = allRows.find(r => r.mo === i + 1);
    return row && (row.hasData || row.realisasi > 0) ? row.realisasi : null;
  });

  let runM = lastVal, runO = lastVal, runK = lastVal;
  const seriesMod = nm.map(() => null);
  const seriesOpt = nm.map(() => null);
  const seriesKon = nm.map(() => null);
  for (let i = 0; i < 12; i++) {
    const mo = i + 1;
    if (mo <= lastMo) {
      seriesMod[i] = seriesActual[i];
      seriesOpt[i] = seriesActual[i];
      seriesKon[i] = seriesActual[i];
      continue;
    }
    const decay = mo >= 12 ? 0.85 : mo >= 11 ? 0.92 : mo >= 10 ? 0.98 : 1;
    // Blend OLS slope dengan momentum terkini (30%)
    const blended = (slope * 0.7 + momentum3 * 0.3) * accel * decay;
    const pend = mo === lastMo + 1 ? pendingSum : 0;
    runM = Math.min(runM + blended + pend, paguN * 0.992);
    runO = Math.min(runO + blended * 1.15 + se * 0.4 + pend, paguN);
    runK = Math.min(runK + Math.max(blended * 0.82 - se * 0.35, Math.abs(slope) * 0.25), paguN * 0.94);
    seriesMod[i] = runM;
    seriesOpt[i] = runO;
    seriesKon[i] = runK;
  }

  const pick = scenario === 'optimis' ? seriesOpt : scenario === 'konservatif' ? seriesKon : seriesMod;
  const yearEnd = pick[11] != null ? pick[11] : realYtd;
  const yearPct = paguN > 0 ? (yearEnd / paguN) * 100 : 0;
  const silpa = Math.max(0, paguN - yearEnd);
  const yearEndMod = seriesMod[11] ?? realYtd;
  const yearEndOpt = seriesOpt[11] ?? realYtd;
  const yearEndKon = seriesKon[11] ?? realYtd;

  let confidence = 'sedang';
  if (rSquared >= 0.9 && n >= 4) confidence = 'tinggi';
  else if (rSquared < 0.7 || n < 3) confidence = 'rendah';

  const months = nm.map((label, i) => {
    const mo = i + 1;
    const isHist = mo <= lastMo && seriesActual[i] != null;
    const proj = pick[i];
    const actual = seriesActual[i];
    const target = seriesTarget[i];
    const value = isHist ? actual : proj;
    const prev = i === 0 ? 0 : (isHist
      ? (seriesActual[i - 1] || 0)
      : (pick[i - 1] || seriesActual[lastMo - 1] || 0));
    const inc = value != null ? value - (i === 0 ? 0 : (seriesActual[i - 1] != null && mo <= lastMo
      ? seriesActual[i - 1]
      : (pick[i - 1] != null ? pick[i - 1] : (seriesActual[Math.min(i, lastMo) - 1] || lastVal)))) : 0;
    // cleaner increment
    let monthlyInc = 0;
    if (value != null) {
      const prevVal = i === 0 ? 0 : (
        (mo - 1 <= lastMo && seriesActual[i - 1] != null) ? seriesActual[i - 1] :
        (pick[i - 1] != null ? pick[i - 1] : 0)
      );
      monthlyInc = value - prevVal;
    }
    const gap = (value != null && target != null) ? value - target : null;
    const pct = paguN > 0 && value != null ? (value / paguN) * 100 : 0;
    let status = 'Proyeksi';
    if (isHist) {
      if (gap == null) status = 'Aktual';
      else if (gap >= 0) status = 'Di atas target';
      else if (gap >= -paguN * 0.03) status = 'Mendekati';
      else status = 'Di bawah target';
    } else if (gap != null) {
      if (gap >= 0) status = 'Proyeksi kuat';
      else if (gap >= -paguN * 0.05) status = 'Proyeksi tipis';
      else status = 'Proyeksi lemah';
    }
    return {
      mo, label, fullName: nmFull[i], isHist, actual, proj, target, value, gap, pct,
      monthlyInc, status,
      mod: seriesMod[i], opt: seriesOpt[i], kon: seriesKon[i],
    };
  });

  return {
    ok: true, slope, intercept, rSquared, se, nHist: n,
    yearEnd, yearPct, silpa, yearEndMod, yearEndOpt, yearEndKon,
    seriesActual, seriesMod, seriesOpt, seriesKon, seriesTarget, lastMo, pick,
    months, pendingSum, momentum3, confidence,
    hit75: fcEstimateHitMonth(pick, paguN, 75),
    hit100: fcEstimateHitMonth(pick, paguN, 100),
    gap75: Math.max(0, paguN * 0.75 - yearEnd),
    targetSource: useRak ? 'RAK angkas kumulatif' : (rakCum.hasAngkas ? 'Linier (RAK tersedia, opsi off)' : 'Linier pagu × bulan/12'),
    pagu: paguN, realYtd,
    formula: `y=${(slope / 1e9).toFixed(3)}M·x+${(intercept / 1e9).toFixed(3)}M · R²=${(rSquared * 100).toFixed(1)}% · accel=${accel.toFixed(2)}`,
  };
}

function renderDashForecast(monthlyAll, pagu, realisasiYtd) {
  const paguN = Number(pagu) || 0;
  const real = Number(realisasiYtd) || 0;
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  const scenSel = document.getElementById('fc-scenario');
  if (scenSel && scenSel.value) dashForecastScenario = scenSel.value;
  document.querySelectorAll('.fc-pill[data-scen]').forEach(btn => {
    btn.classList.toggle('is-on', btn.getAttribute('data-scen') === dashForecastScenario);
  });

  const model = calculateDashOlsForecast(monthlyAll, paguN, real, dashForecastScenario);
  dashForecastCache = model;

  if (!model.ok) {
    setTxt('fc-velocity', '—');
    setTxt('fc-yearend', '—');
    setTxt('fc-silpa', '—');
    setTxt('fc-rsq', '—');
    setTxt('fc-gap75', '—');
    setTxt('fc-model-formula', 'data kurang');
    setTxt('fc-diag-formula', 'Perlu ≥2 bulan realisasi');
    const list = document.getElementById('fc-insight-list');
    if (list) {
      list.innerHTML = `<div class="fc-insight is-warn"><div class="fc-insight-ico"><i class="bi bi-exclamation-triangle"></i></div><div><strong>Data belum cukup</strong><span class="fc-insight-text" data-fc-insight>Impor RAK dan pastikan ada transaksi disetujui lintas bulan untuk menjalankan OLS.</span></div></div>`;
    }
    const tb = document.getElementById('fc-month-tbody');
    if (tb) tb.innerHTML = '<tr><td colspan="7" class="text-center text-muted py-4">Belum ada matriks proyeksi</td></tr>';
    if (chartForecast) { try { chartForecast.destroy(); } catch (_) {} chartForecast = null; }
    return;
  }

  setTxt('fc-velocity', shortRp(model.slope));
  setTxt('fc-velocity-sub', `R² ${(model.rSquared * 100).toFixed(1).replace('.', ',')}% · SE ${shortRp(model.se)}`);
  setTxt('fc-yearend', shortRp(model.yearEnd));
  setTxt('fc-yearend-sub', `${model.yearPct.toFixed(1).replace('.', ',')}% pagu · ${dashForecastScenario}`);
  setTxt('fc-silpa', shortRp(model.silpa));
  setTxt('fc-silpa-sub', `${paguN ? ((model.silpa / paguN) * 100).toFixed(1).replace('.', ',') : '0'}% belum terserap`);
  setTxt('fc-rsq', `${(model.rSquared * 100).toFixed(1).replace('.', ',')}%`);
  setTxt('fc-rsq-sub', `n=${model.nHist} bulan · conf ${model.confidence}`);
  setTxt('fc-gap75', model.yearPct >= 75 ? 'Tercapai' : shortRp(model.gap75));
  setTxt('fc-gap75-sub', model.yearPct >= 75
    ? `Proyeksi ${model.yearPct.toFixed(1).replace('.', ',')}% ≥ 75%`
    : `Butuh tambahan ke ambang 75%`);
  setTxt('fc-model-formula', model.formula);
  setTxt('fc-diag-formula', model.formula);
  setTxt('fc-diag-se', shortRp(model.se));
  setTxt('fc-diag-mom', shortRp(model.momentum3) + ' /bln');
  setTxt('fc-diag-pend', shortRp(model.pendingSum));
  setTxt('fc-diag-hit75', model.hit75 ? `${model.hit75.label} (${shortRp(model.hit75.value)})` : 'Belum dalam TA');
  setTxt('fc-diag-hit100', model.hit100 ? `${model.hit100.label} (${shortRp(model.hit100.value)})` : 'Belum dalam TA');
  setTxt('fc-diag-n', `${model.nHist} bulan historis (s/d ${['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'][model.lastMo] || '—'})`);
  setTxt('fc-diag-target', model.targetSource);
  setTxt('fc-chart-caption', `Aktual s/d ${['','Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'][model.lastMo]} · proyeksi ${dashForecastScenario} · ${model.targetSource}`);

  const confBadge = document.getElementById('fc-conf-badge');
  if (confBadge) {
    confBadge.textContent = `Kepercayaan ${model.confidence}`;
    confBadge.className = 'fc-badge ' + (model.confidence === 'tinggi' ? 'ok' : model.confidence === 'rendah' ? 'bad' : 'warn');
  }

  renderFcScenarioStrip(model);
  renderFcInsights(model);
  renderFcMonthTable(model);
  renderDashForecastChart(model);

  const statusEl = document.getElementById('dash-system-status');
  if (statusEl) {
    statusEl.textContent = model.yearPct < 75
      ? `Sistem aktif — proyeksi serapan ${model.yearPct.toFixed(0)}% (perlu akselerasi)`
      : (dashAnomalyCache.length
        ? `Sistem aktif — ${dashAnomalyCache.length} anomali transaksi terpantau`
        : 'Sistem berjalan dengan normal');
  }
}

function renderFcScenarioStrip(model) {
  const host = document.getElementById('fc-scenario-strip');
  if (!host || !model) return;
  const pagu = model.pagu || 1;
  const cards = [
    { key: 'konservatif', label: 'Konservatif', end: model.yearEndKon },
    { key: 'moderat', label: 'Moderat', end: model.yearEndMod },
    { key: 'optimis', label: 'Optimis', end: model.yearEndOpt },
  ];
  host.innerHTML = cards.map(c => {
    const pct = (c.end / pagu) * 100;
    const on = dashForecastScenario === c.key ? ' is-on' : '';
    return `<div class="fc-scen-card ${c.key}${on}" onclick="setDashForecastScenario('${c.key}')">
      <div class="tag">${c.label}</div>
      <div class="pct">${pct.toFixed(1).replace('.', ',')}%</div>
      <div class="amt">${shortRp(c.end)} · SiLPA ${shortRp(Math.max(0, pagu - c.end))}</div>
    </div>`;
  }).join('');
}

function renderFcInsights(model) {
  const host = document.getElementById('fc-insight-list');
  if (!host || !model) return;
  const items = [];
  if (model.yearPct >= 95) {
    items.push({ cls: 'is-ok', icon: 'bi-check-circle', title: 'Menuju serapan penuh', body: `Skenario ${dashForecastScenario} memproyeksikan ${model.yearPct.toFixed(1).replace('.', ',')}% pagu. Pantau SiLPA ${shortRp(model.silpa)}.` });
  } else if (model.yearPct >= 75) {
    items.push({ cls: 'is-ok', icon: 'bi-graph-up-arrow', title: 'Di jalur target 75%', body: `Proyeksi akhir tahun ${shortRp(model.yearEnd)}. Pertahankan velocity ${shortRp(model.slope)}/bulan.` });
  } else {
    items.push({ cls: 'is-bad', icon: 'bi-exclamation-octagon', title: 'Di bawah target minimal', body: `Proyeksi ${model.yearPct.toFixed(1).replace('.', ',')}%. Butuh tambahan ~${shortRp(model.gap75)} atau naikkan akselerasi.` });
  }
  if (model.pendingSum > 0) {
    items.push({ cls: 'is-warn', icon: 'bi-hourglass-split', title: 'Pending masuk pipeline', body: `${shortRp(model.pendingSum)} transaksi menunggu persetujuan dialirkan ke bulan proyeksi berikutnya.` });
  }
  const momGap = model.momentum3 - model.slope;
  if (Math.abs(momGap) > Math.abs(model.slope) * 0.15) {
    items.push({
      cls: momGap > 0 ? 'is-ok' : 'is-warn',
      icon: momGap > 0 ? 'bi-speedometer2' : 'bi-arrow-down-right',
      title: momGap > 0 ? 'Momentum 3 bulan lebih cepat' : 'Momentum 3 bulan melambat',
      body: `Inkrement terkini ${shortRp(model.momentum3)} vs slope OLS ${shortRp(model.slope)}. Model memadukan keduanya (70/30).`,
    });
  }
  if (model.hit75) {
    items.push({ cls: '', icon: 'bi-flag', title: `Estimasi tembus 75%: ${model.hit75.label}`, body: `Pada skenario aktif, ambang 75% diperkirakan tercapai di ${model.hit75.label}.` });
  } else {
    items.push({ cls: 'is-bad', icon: 'bi-flag', title: '75% belum tercapai dalam TA', body: 'Bahkan dengan skenario aktif, serapan 75% belum terlihat sampai Desember — perlu intervensi belanja.' });
  }
  if (model.confidence === 'rendah') {
    items.push({ cls: 'is-warn', icon: 'bi-sliders', title: 'Kepercayaan model rendah', body: `R² ${(model.rSquared * 100).toFixed(1)}% dengan n=${model.nHist}. Tambah bulan historis agar proyeksi lebih stabil.` });
  }
  host.innerHTML = items.slice(0, 5).map(it => `
    <div class="fc-insight ${it.cls || ''}">
      <div class="fc-insight-ico"><i class="bi ${it.icon}"></i></div>
      <div><strong>${escHtml(it.title)}</strong><span>${escHtml(it.body)}</span></div>
    </div>`).join('') + `<span class="fc-insight-text d-none" data-fc-insight>${escHtml(items[0]?.body || '')}</span>`;
}

function renderFcMonthTable(model) {
  const tb = document.getElementById('fc-month-tbody');
  if (!tb || !model?.months) return;
  const curMo = new Date().getMonth() + 1;
  tb.innerHTML = model.months.map(m => {
    const gapTxt = m.gap == null ? '—' : ((m.gap >= 0 ? '+' : '') + shortRp(m.gap));
    const badgeCls = m.status.includes('kuat') || m.status.includes('atas') ? 'ok'
      : m.status.includes('lemah') || m.status.includes('bawah') ? 'bad'
      : m.status.includes('tipis') || m.status.includes('Mendekati') ? 'warn' : 'muted';
    const rowCls = [
      m.isHist ? '' : 'is-future',
      m.mo === curMo ? 'is-on' : '',
    ].filter(Boolean).join(' ');
    return `<tr class="${rowCls}">
      <td><strong>${escHtml(m.label)}</strong> <span class="small text-muted">${m.isHist ? 'aktual' : 'proyeksi'}</span></td>
      <td class="text-end">${m.actual != null ? shortRp(m.actual) : '—'}</td>
      <td class="text-end">${m.proj != null ? shortRp(m.proj) : '—'}</td>
      <td class="text-end">${m.target != null ? shortRp(m.target) : '—'}</td>
      <td class="text-end">${gapTxt}</td>
      <td class="text-end">${shortRp(m.monthlyInc)}</td>
      <td><span class="fc-badge ${badgeCls}">${escHtml(m.status)}</span></td>
    </tr>`;
  }).join('');
}

function refreshPrediksiPage(force) {
  const needDash = force || !pageIsFresh('dashboard') || !dashBudgetCache;
  Promise.resolve(needDash ? loadDashboard().then(() => touchPage('dashboard')) : Promise.resolve())
    .catch((err) => { console.error('refreshPrediksiPage:', err); })
    .finally(() => {
      if (dashBudgetCache) {
        renderDashForecast(dashBudgetCache.monthly, dashKpiCache.pagu, dashKpiCache.realisasi);
      } else {
        renderDashForecast([], dashKpiCache.pagu || 0, dashKpiCache.realisasi || 0);
      }
      try { chartForecast?.resize(); } catch (_) {}
    });
}

function toggleDashThemeQuick() {
  const next = document.body.dataset.uiMode === 'light' ? 'dark' : 'light';
  if (typeof setPortalUiMode === 'function') setPortalUiMode(next);
  else {
    document.body.dataset.uiMode = next;
    document.documentElement.dataset.uiMode = next;
  }
  syncDashThemeBanner();
}

function syncDashThemeBanner() {
  const label = document.getElementById('dash-theme-label');
  const btn = document.getElementById('dash-theme-switch');
  const isLight = document.body.dataset.uiMode === 'light';
  if (label) label.textContent = isLight ? 'LIGHT' : 'DARK';
  if (btn) btn.textContent = isLight ? 'Beralih ke Dark Mode' : 'Beralih ke Light Mode';
}

function toggleDashMonthMatrix() {
  dashMonthMatrixOpen = !dashMonthMatrixOpen;
  const box = document.getElementById('dash-month-matrix');
  const btn = document.getElementById('btn-month-matrix');
  if (box) box.classList.toggle('open', dashMonthMatrixOpen);
  if (btn) btn.classList.toggle('btn-info', dashMonthMatrixOpen);
  if (dashMonthMatrixOpen) renderDashMonthMatrix();
}

function renderDashMonthMatrix() {
  const box = document.getElementById('dash-month-matrix');
  if (!box) return;
  const pagu = dashKpiCache.pagu || 0;
  const rows = dashKpiCache.monthlyCum || [];
  if (!rows.length || !pagu) {
    box.innerHTML = '<div class="p-3 small text-muted">Belum ada data bulanan</div>';
    return;
  }
  const rakCum = buildDashRakCumTargets(pagu);
  const useRak = rakCum.hasAngkas;
  const targetLabel = useRak ? 'Target RAK kum.' : 'Target linier';
  box.innerHTML = `<table class="table table-sm mb-0">
    <thead><tr><th>Bulan</th><th>${targetLabel}</th><th>Realisasi kum.</th><th>Capaian</th><th>Varian</th><th>Status</th></tr></thead>
    <tbody>${rows.map(r => {
      const targetNom = useRak ? (rakCum.byMo[r.mo] || (pagu * (r.mo / 12))) : (pagu * (r.mo / 12));
      const targetPct = pagu > 0 ? (targetNom / pagu) * 100 : (r.mo / 12) * 100;
      const has = r.hasData || r.realisasi > 0;
      const varPct = has ? (r.pct - targetPct) : null;
      let status = 'Proyeksi';
      if (has) {
        if (varPct >= 0) status = 'Tercapai';
        else if (varPct >= -3) status = 'Mendekati';
        else status = 'Di Bawah Target';
      }
      const on = dashMonthFilter === String(r.mo) ? ' is-on' : '';
      return `<tr class="${on}" onclick="onDashMonthFilter('${r.mo}')">
        <td><strong>${escHtml(r.label)}</strong></td>
        <td>${targetPct.toFixed(1)}% · ${shortRp(targetNom)}</td>
        <td>${has ? `${r.pct.toFixed(1)}% · ${shortRp(r.realisasi)}` : '—'}</td>
        <td>${has ? r.pct.toFixed(1) + '%' : '—'}</td>
        <td>${varPct == null ? '—' : ((varPct >= 0 ? '+' : '') + varPct.toFixed(1) + '%')}</td>
        <td><span class="trx-status-badge ${status === 'Tercapai' ? 'trx-status-approved' : status === 'Mendekati' ? 'trx-status-pending' : status === 'Proyeksi' ? 'trx-status-pending' : 'trx-status-rejected'}">${status}</span></td>
      </tr>`;
    }).join('')}</tbody></table>
    <div class="px-3 py-2 small text-muted">${useRak
      ? 'Target dari jumlah angkas RAK kumulatif (field bulan di impor anggaran).'
      : 'Target linier = pagu × (bulan/12). Impor RAK ber-angkas agar memakai target kas resmi.'}</div>`;
}

function buildDashRakCumTargets(pagu) {
  const keys = (typeof KAS_BULAN_KEYS !== 'undefined' && KAS_BULAN_KEYS.length === 12)
    ? KAS_BULAN_KEYS
    : ['januari','februari','maret','april','mei','juni','juli','agustus','september','oktober','november','desember'];
  const monthInc = Array(13).fill(0);
  let hasAngkas = false;
  (appSettings.rak || []).forEach(r => {
    const bln = r && r.bulan;
    if (!bln || typeof bln !== 'object') return;
    keys.forEach((k, i) => {
      const v = Number(bln[k]) || 0;
      if (v > 0) hasAngkas = true;
      monthInc[i + 1] += v;
    });
  });
  const byMo = {};
  let cum = 0;
  for (let mo = 1; mo <= 12; mo++) {
    cum += monthInc[mo];
    byMo[mo] = hasAngkas ? cum : (pagu * (mo / 12));
  }
  return { hasAngkas, byMo, monthInc };
}

function detectDashAnomalies(txList) {
  const list = sortTransactionsNewestFirst((txList || []).slice(0, 1200));
  const anomalies = [];
  const zCut = anomZThreshold();
  const approvedVals = list.filter(t => trxIsApproved(t)).map(t => Number(t.nilai) || 0).filter(v => v > 0);
  const mean = approvedVals.length ? approvedVals.reduce((a, b) => a + b, 0) / approvedVals.length : 0;
  const variance = approvedVals.length
    ? approvedVals.reduce((a, v) => a + Math.pow(v - mean, 2), 0) / approvedVals.length
    : 0;
  const std = Math.sqrt(variance);
  const goodsCeiling = 100000000 * (dashAnomTolerance / 110);
  const seen = new Map();
  const vendorDay = new Map();
  const monthReal = {};
  const pagu = Number(dashKpiCache?.pagu) || 0;
  const rakCum = buildDashRakCumTargets(pagu);
  const today = new Date();
  today.setHours(12, 0, 0, 0);

  list.forEach((t, idx) => {
    const status = trxEffectiveStatus(t);
    const nilai = Number(t.nilai) || 0;
    const kode = String(t.kode_rekening || '').trim();
    const uraian = String(t.uraian || t.pekerjaan || '').trim();
    const penerima = String(t.penerima || '').trim().toLowerCase();
    const d = anomParseDate(t);
    const mo = d ? (d.getMonth() + 1) : parseInt(String(t.tanggal || '').slice(5, 7), 10);
    const dayKey = String(t.tanggal || '').slice(0, 10);
    const key = `${kode}|${nilai}|${dayKey}`;
    const idBase = String(t.id || idx);
    const isBosp = /bosp/i.test(uraian) || /bosp/i.test(String(t.kegiatan || ''));

    if (trxIsApproved(t) || status === 'pending') {
      if (mo >= 1 && mo <= 12) monthReal[mo] = (monthReal[mo] || 0) + nilai;
    }

    if (status === 'rejected') {
      pushDashAnomaly(anomalies, {
        id: `fail-${idBase}`, type: 'failed_sp2d', sev: 'kritis', statusAudit: 'perlu_investigasi',
        score: anomScore('kritis', 8),
        title: 'SP2D ditolak / transaksi gagal',
        reason: `Pencairan gagal pada ${kode || 'akun —'} senilai ${formatRupiah(nilai)} (${formatTanggal(t.tanggal)}).`,
        tip: 'Klarifikasi berkas SPM/SP2D, rekening tujuan Bank Riau Kepri, dan status di Bendahara sebelum penutupan buku.',
        evidence: { kode, nilai, tanggal: t.tanggal, status, penerima: t.penerima || '—', uraian: uraian || '—' },
        tx: t, txKey: idBase,
      });
    }

    const z = std > 0 ? (nilai - mean) / std : 0;
    if (status === 'approved' && !isBosp && (z > zCut || nilai >= 500000000)) {
      const sev = nilai >= 500000000 || z > zCut + 1.2 ? 'kritis' : 'tinggi';
      pushDashAnomaly(anomalies, {
        id: `spike-${idBase}`, type: 'extreme_spike', sev, statusAudit: 'perlu_investigasi',
        score: anomScore(sev, Math.min(10, z)),
        title: 'Lonjakan nominal ekstrem (outlier statistik)',
        reason: `${formatRupiah(nilai)} menyimpang dari rata-rata operasional ${formatRupiah(mean)} (Z=${z.toFixed(2)}, ambang ${zCut}).`,
        tip: 'Pastikan BAST, kontrak, dan uji petik tersedia sebelum validasi pencairan.',
        evidence: { kode, nilai, z: z.toFixed(2), mean, tanggal: t.tanggal, uraian: uraian || '—' },
        tx: t, txKey: idBase,
      });
    }

    if (kode.startsWith('5.1.02') && nilai > goodsCeiling) {
      const overPct = ((nilai - goodsCeiling) / goodsCeiling) * 100;
      const sev = overPct > 20 ? 'kritis' : 'tinggi';
      pushDashAnomaly(anomalies, {
        id: `tol-${idBase}`, type: 'budget_limit', sev, statusAudit: 'perlu_investigasi',
        score: anomScore(sev, Math.min(9, overPct / 5)),
        title: 'Melebihi toleransi belanja barang & jasa',
        reason: `${formatRupiah(nilai)} > plafon ${formatRupiah(goodsCeiling)} (tol ${dashAnomTolerance}%, +${overPct.toFixed(1)}%).`,
        tip: 'Lampirkan kontrak / e-katalog dan persetujuan PA jika melampaui pencairan langsung.',
        evidence: { kode, nilai, ceiling: goodsCeiling, overPct: overPct.toFixed(1), tanggal: t.tanggal },
        tx: t, txKey: idBase,
      });
    }

    const near50 = nilai >= 45000000 && nilai < 50000000;
    const near200 = nilai >= 190000000 && nilai < 200000000;
    if ((near50 || near200) && (status === 'approved' || status === 'pending')) {
      const ceil = near50 ? 50000000 : 200000000;
      pushDashAnomaly(anomalies, {
        id: `split-${idBase}`, type: 'split_tx', sev: 'sedang', statusAudit: 'perlu_investigasi',
        score: anomScore('sedang', 4),
        title: 'Potensi pemecahan nilai (dekat ambang pengadaan)',
        reason: `${formatRupiah(nilai)} hanya selisih ${formatRupiah(ceil - nilai)} di bawah ambang ${formatRupiah(ceil)}.`,
        tip: 'Cek riwayat SPK sejenis 3 bulan terakhir untuk menghindari temuan BPK soal pemecahan paket.',
        evidence: { kode, nilai, ceiling: ceil, tanggal: t.tanggal, uraian: uraian || '—' },
        tx: t, txKey: idBase,
      });
    }

    if (d && (status === 'approved' || status === 'pending') && nilai >= 25000000) {
      const dow = d.getDay();
      if (dow === 0 || dow === 6) {
        pushDashAnomaly(anomalies, {
          id: `wk-${idBase}`, type: 'weekend', sev: dashAnomSensitivity === 'tinggi' ? 'sedang' : 'rendah',
          statusAudit: 'perlu_investigasi', score: anomScore(dashAnomSensitivity === 'tinggi' ? 'sedang' : 'rendah', 2),
          title: 'Posting di akhir pekan',
          reason: `Transaksi ${formatRupiah(nilai)} tercatat hari ${dow === 0 ? 'Minggu' : 'Sabtu'} (${formatTanggal(t.tanggal)}).`,
          tip: 'Konfirmasi apakah pencairan darurat atau koreksi tanggal input.',
          evidence: { kode, nilai, tanggal: t.tanggal, hari: dow === 0 ? 'Minggu' : 'Sabtu' },
          tx: t, txKey: idBase,
        });
      }
    }

    if ((status === 'approved' || status === 'pending') && nilai >= 100000000) {
      const roundish = nilai % 10000000 === 0 || /^9+$/.test(String(Math.round(nilai)));
      if (roundish) {
        pushDashAnomaly(anomalies, {
          id: `rnd-${idBase}`, type: 'round_nominal', sev: 'rendah', statusAudit: 'perlu_investigasi',
          score: anomScore('rendah', 3),
          title: 'Nominal bulat / pola angka mencurigakan',
          reason: `${formatRupiah(nilai)} berbentuk plafon bulat — sering muncul pada estimasi atau input cepat.`,
          tip: 'Cocokkan dengan rincian SPJ/nota untuk memastikan bukan angka placeholder.',
          evidence: { kode, nilai, tanggal: t.tanggal, uraian: uraian || '—' },
          tx: t, txKey: idBase,
        });
      }
    }

    if (status === 'approved' && nilai >= 75000000 && (!uraian || !String(t.penerima || '').trim())) {
      pushDashAnomaly(anomalies, {
        id: `meta-${idBase}`, type: 'incomplete', sev: 'sedang', statusAudit: 'perlu_investigasi',
        score: anomScore('sedang', 3),
        title: 'Transaksi besar dengan metadata kurang',
        reason: `${formatRupiah(nilai)} disetujui tanpa ${!uraian ? 'uraian' : 'penerima'} lengkap.`,
        tip: 'Lengkapi uraian pekerjaan dan nama penerima sebelum audit eksternal.',
        evidence: { kode, nilai, tanggal: t.tanggal, uraian: uraian || '(kosong)', penerima: t.penerima || '(kosong)' },
        tx: t, txKey: idBase,
      });
    }

    if (status === 'pending' && d) {
      const age = Math.floor((today - d) / 86400000);
      const ageCut = dashAnomSensitivity === 'tinggi' ? 7 : dashAnomSensitivity === 'rendah' ? 21 : 14;
      if (age >= ageCut) {
        pushDashAnomaly(anomalies, {
          id: `stale-${idBase}`, type: 'stale_pending', sev: age >= ageCut * 2 ? 'tinggi' : 'sedang',
          statusAudit: 'perlu_investigasi', score: anomScore(age >= ageCut * 2 ? 'tinggi' : 'sedang', Math.min(8, age / 3)),
          title: `Pending menginap ${age} hari`,
          reason: `${kode || 'Transaksi'} ${formatRupiah(nilai)} menunggu persetujuan sejak ${formatTanggal(t.tanggal)}.`,
          tip: 'Prioritaskan review Admin agar tidak menunda serapan kas bulanan.',
          evidence: { kode, nilai, tanggal: t.tanggal, ageDays: age },
          tx: t, txKey: idBase,
        });
      }
    }

    if (penerima && (status === 'approved' || status === 'pending')) {
      const vk = `${penerima}|${dayKey}`;
      if (!vendorDay.has(vk)) vendorDay.set(vk, []);
      vendorDay.get(vk).push(t);
    }

    if (!seen.has(key)) seen.set(key, []);
    seen.get(key).push(t);
  });

  seen.forEach((arr) => {
    if (arr.length < 2) return;
    const t = arr[0];
    const idBase = String(t.id || t.kode_rekening || 'dup');
    pushDashAnomaly(anomalies, {
      id: `dup-${idBase}`, type: 'duplicate', sev: 'tinggi', statusAudit: 'perlu_investigasi',
      score: anomScore('tinggi', arr.length),
      title: `Dugaan duplikat pembayaran (${arr.length}×)`,
      reason: `${t.kode_rekening || '—'} · ${formatRupiah(t.nilai)} · ${formatTanggal(t.tanggal)} muncul ${arr.length} kali identik.`,
      tip: 'Cek nomor bukti SP2D dan faktur untuk memastikan bukan double entry.',
      evidence: { kode: t.kode_rekening, nilai: t.nilai, tanggal: t.tanggal, count: arr.length },
      tx: t, txKey: idBase, relatedCount: arr.length,
    });
  });

  vendorDay.forEach((arr, vk) => {
    if (arr.length < 3) return;
    const sum = arr.reduce((a, t) => a + (Number(t.nilai) || 0), 0);
    const t = arr[0];
    const idBase = String(t.id || vk);
    pushDashAnomaly(anomalies, {
      id: `vend-${idBase}`, type: 'vendor_burst', sev: sum >= 150000000 ? 'tinggi' : 'sedang',
      statusAudit: 'perlu_investigasi', score: anomScore(sum >= 150000000 ? 'tinggi' : 'sedang', arr.length),
      title: `Burst pembayaran ke penerima yang sama (${arr.length}× sehari)`,
      reason: `${t.penerima || 'Penerima'} menerima ${arr.length} transaksi (${formatRupiah(sum)}) pada ${formatTanggal(t.tanggal)}.`,
      tip: 'Pastikan bukan pemecahan paket pengadaan ke vendor yang sama.',
      evidence: { penerima: t.penerima, count: arr.length, sum, tanggal: t.tanggal },
      tx: t, txKey: idBase, relatedCount: arr.length,
    });
  });

  Object.keys(monthReal).forEach((moStr) => {
    const mo = Number(moStr);
    const real = monthReal[mo] || 0;
    const targetInc = rakCum.hasAngkas
      ? (rakCum.monthInc[mo] || 0)
      : (pagu > 0 ? pagu / 12 : 0);
    if (targetInc <= 0 || real <= 0) return;
    const limit = targetInc * (dashAnomTolerance / 100);
    if (real <= limit) return;
    const overPct = ((real - limit) / limit) * 100;
    const labels = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
    pushDashAnomaly(anomalies, {
      id: `rak-mo-${mo}`, type: 'rak_monthly', sev: overPct > 25 ? 'kritis' : 'tinggi',
      statusAudit: 'perlu_investigasi', score: anomScore(overPct > 25 ? 'kritis' : 'tinggi', Math.min(10, overPct / 4)),
      title: `Realisasi ${labels[mo]} melampaui toleransi RAK`,
      reason: `Realisasi bulan ${labels[mo]} ${formatRupiah(real)} > batas ${formatRupiah(limit)} (target kas ${formatRupiah(targetInc)}, tol ${dashAnomTolerance}%).`,
      tip: rakCum.hasAngkas
        ? 'Sesuaikan jadwal pencairan dengan angkas RAK atau revisi target kas.'
        : 'Impor angkas RAK agar batas bulanan memakai target resmi, bukan rata-rata linier.',
      evidence: { bulan: labels[mo], real, limit, targetInc, overPct: overPct.toFixed(1) },
      tx: null, txKey: `rak-${mo}`,
    });
  });

  const pending = list.filter(t => trxEffectiveStatus(t) === 'pending');
  if (pending.length >= anomPendingPileMin()) {
    const sumPend = pending.reduce((a, t) => a + (Number(t.nilai) || 0), 0);
    pushDashAnomaly(anomalies, {
      id: 'pending-pile', type: 'pending_pile', sev: pending.length >= anomPendingPileMin() * 2 ? 'tinggi' : 'sedang',
      statusAudit: 'perlu_investigasi', score: anomScore(pending.length >= anomPendingPileMin() * 2 ? 'tinggi' : 'sedang', pending.length),
      title: `${pending.length} transaksi menunggu persetujuan`,
      reason: `Antrian pending senilai ${formatRupiah(sumPend)} dapat menunda serapan dan menutup buku.`,
      tip: 'Prioritaskan review Admin pada menu Transaksi; filter status Menunggu.',
      evidence: { count: pending.length, sum: sumPend },
      tx: pending[0], txKey: 'pending-pile', relatedCount: pending.length,
    });
  }

  anomalies.forEach(a => {
    const ov = dashAnomOverrides[a.id];
    if (ov) {
      if (ov.status) a.statusAudit = ov.status;
      if (ov.note) a.auditNote = ov.note;
    }
  });

  const rank = { kritis: 0, tinggi: 1, sedang: 2, rendah: 3 };
  anomalies.sort((a, b) => {
    const sa = (a.statusAudit === 'perlu_investigasi' ? 0 : 1) - (b.statusAudit === 'perlu_investigasi' ? 0 : 1);
    if (sa !== 0) return sa;
    const r = (rank[a.sev] ?? 9) - (rank[b.sev] ?? 9);
    if (r !== 0) return r;
    return (b.score || 0) - (a.score || 0);
  });

  return anomalies.slice(0, 120);
}

function findAnomsForTx(t) {
  const id = String(t?.id || '');
  return (dashAnomalyCache || []).filter(a => a.tx && String(a.tx.id || '') === id);
}

function anomFilteredList() {
  const sev = document.getElementById('dash-anom-sev')?.value || 'all';
  const st = document.getElementById('dash-anom-status')?.value || 'all';
  const q = String(document.getElementById('dash-anom-q')?.value || '').trim().toLowerCase();
  return (dashAnomalyCache || []).filter(a => {
    if (sev !== 'all' && a.sev !== sev) return false;
    if (st !== 'all' && (a.statusAudit || 'perlu_investigasi') !== st) return false;
    if (dashAnomTypeFilter !== 'all' && a.type !== dashAnomTypeFilter) return false;
    if (q) {
      const blob = [
        a.title, a.reason, a.type, a.sev, a.statusAudit,
        a.evidence?.kode, a.evidence?.uraian, a.evidence?.penerima, a.tx?.kode_rekening, a.tx?.uraian, a.tx?.penerima,
      ].join(' ').toLowerCase();
      if (!blob.includes(q)) return false;
    }
    return true;
  });
}

function syncDashAnomalyUI(anomalies) {
  dashAnomalyCache = anomalies || [];
  const n = dashAnomalyCache.length;
  const openN = dashAnomalyCache.filter(a => (a.statusAudit || 'perlu_investigasi') === 'perlu_investigasi').length;
  const kritis = dashAnomalyCache.filter(a => a.sev === 'kritis').length;
  const tinggi = dashAnomalyCache.filter(a => a.sev === 'tinggi').length;
  const sedang = dashAnomalyCache.filter(a => a.sev === 'sedang').length;
  const nilaiRisk = dashAnomalyCache
    .filter(a => (a.statusAudit || 'perlu_investigasi') === 'perlu_investigasi')
    .reduce((s, a) => s + (Number(a.evidence?.nilai ?? a.evidence?.sum ?? a.tx?.nilai) || 0), 0);

  const banner = document.getElementById('dash-anomaly-banner');
  const countEl = document.getElementById('dash-anomaly-count');
  const navBadge = document.getElementById('nav-anomaly-badge');
  const topBtn = document.getElementById('btn-anomaly-toggle');
  const topBadge = document.getElementById('anomaly-top-badge');
  const tolInput = document.getElementById('dash-anom-tol');
  const tolLabel = document.getElementById('dash-anom-tol-label');
  const sensSel = document.getElementById('dash-anom-sens');
  if (tolInput) tolInput.value = String(dashAnomTolerance);
  if (tolLabel) tolLabel.textContent = dashAnomTolerance + '%';
  if (sensSel) sensSel.value = dashAnomSensitivity;
  if (countEl) countEl.textContent = String(openN || n);
  if (banner) banner.classList.toggle('d-none', openN === 0 && n === 0);
  if (navBadge) {
    navBadge.textContent = String(openN || n);
    navBadge.style.display = (openN || n) > 0 ? '' : 'none';
  }
  if (topBtn) {
    topBtn.style.display = (openN || n) > 0 ? '' : 'none';
    topBtn.classList.toggle('anomaly-on', (openN || n) > 0);
  }
  if (topBadge) topBadge.textContent = String(openN || n);

  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('am-kpi-kritis', String(kritis));
  setTxt('am-kpi-tinggi', String(tinggi));
  setTxt('am-kpi-sedang', String(sedang));
  setTxt('am-kpi-open', String(openN));
  setTxt('am-kpi-nilai', nilaiRisk > 0 ? shortRp(nilaiRisk) : 'Rp 0');
  setTxt('am-kpi-scan', `${n} sinyal · sens ${dashAnomSensitivity} · tol ${dashAnomTolerance}%`);

  const sum = document.getElementById('dash-anomaly-summary');
  if (sum) {
    sum.textContent = n
      ? `${n} temuan · ${openN} masih terbuka · kritis ${kritis} · tinggi ${tinggi}`
      : 'Tidak ada anomali pada sampel transaksi terkini.';
  }

  renderAnomTypeChips();
  renderDashAnomalyList();
}

function renderAnomTypeChips() {
  const host = document.getElementById('am-type-chips');
  if (!host) return;
  const counts = { all: dashAnomalyCache.length };
  dashAnomalyCache.forEach(a => { counts[a.type] = (counts[a.type] || 0) + 1; });
  const keys = Object.keys(DASH_ANOM_TYPE_META).filter(k => k === 'all' || (counts[k] || 0) > 0);
  host.innerHTML = keys.map(k => {
    const meta = DASH_ANOM_TYPE_META[k];
    const on = dashAnomTypeFilter === k ? ' is-on' : '';
    return `<button type="button" class="am-chip${on}" onclick="setDashAnomTypeFilter('${k}')"><i class="bi ${meta.icon} me-1"></i>${escHtml(meta.label)} <span class="opacity-75">(${counts[k] || 0})</span></button>`;
  }).join('');
}

function setDashAnomTypeFilter(type) {
  dashAnomTypeFilter = type || 'all';
  renderAnomTypeChips();
  renderDashAnomalyList();
}

function renderDashAnomalyList() {
  const list = document.getElementById('dash-anomaly-list');
  if (!list) return;
  const filtered = anomFilteredList();
  const countEl = document.getElementById('am-list-count');
  if (countEl) countEl.textContent = `${filtered.length} temuan ditampilkan`;
  if (!filtered.length) {
    list.innerHTML = '<div class="am-empty">Tidak ada temuan untuk filter ini.<br><span class="small">Coba ubah severity, status, jenis, atau sensitivitas.</span></div>';
    if (dashAnomalySelectedId && !dashAnomalyCache.some(a => a.id === dashAnomalySelectedId)) {
      dashAnomalySelectedId = null;
    }
    renderAnomDetailPanel();
    return;
  }
  if (!dashAnomalySelectedId || !filtered.some(a => a.id === dashAnomalySelectedId)) {
    dashAnomalySelectedId = filtered[0].id;
  }
  list.innerHTML = filtered.map(a => {
    const st = a.statusAudit || 'perlu_investigasi';
    const active = a.id === dashAnomalySelectedId ? ' is-active' : '';
    const typeLabel = DASH_ANOM_TYPE_META[a.type]?.label || a.type || 'Sinyal';
    return `<div class="am-item${active}" data-anom-id="${escHtml(a.id)}" onclick="selectDashAnomaly('${escHtml(a.id)}')">
      <div class="am-item-bar ${escHtml(a.sev)}"></div>
      <div class="am-item-top">
        <span class="am-sev ${escHtml(a.sev)}">${escHtml(a.sev)}</span>
        <span class="am-st ${anomStatusClass(st)}">${escHtml(anomStatusLabel(st))}</span>
        <span class="am-score">skor ${a.score || '—'}</span>
      </div>
      <strong>${escHtml(a.title)}</strong>
      <div class="am-reason">${escHtml(a.reason)}</div>
      <div class="am-meta">${escHtml(typeLabel)}${a.relatedCount ? ` · ${a.relatedCount} terkait` : ''}${a.tx?.kode_rekening ? ` · ${escHtml(a.tx.kode_rekening)}` : ''}</div>
    </div>`;
  }).join('');
  renderAnomDetailPanel();
}

function selectDashAnomaly(id) {
  dashAnomalySelectedId = id;
  renderDashAnomalyList();
}

function renderAnomDetailPanel() {
  const panel = document.getElementById('am-detail-panel');
  if (!panel) return;
  const a = (dashAnomalyCache || []).find(x => x.id === dashAnomalySelectedId);
  if (!a) {
    panel.innerHTML = `<div class="am-detail-empty"><i class="bi bi-crosshair"></i><div>Pilih temuan di daftar untuk melihat bukti, skor risiko, dan rekomendasi tindakan.</div></div>`;
    return;
  }
  const st = a.statusAudit || 'perlu_investigasi';
  const ev = a.evidence || {};
  const cells = [];
  const addCell = (lbl, val) => {
    if (val == null || val === '' || val === '—') return;
    cells.push(`<div class="am-detail-cell"><div class="lbl">${escHtml(lbl)}</div><div class="val">${escHtml(String(val))}</div></div>`);
  };
  addCell('Jenis sinyal', DASH_ANOM_TYPE_META[a.type]?.label || a.type);
  addCell('Severity', a.sev);
  addCell('Skor risiko', a.score != null ? `${a.score}/100` : '—');
  addCell('Status audit', anomStatusLabel(st));
  if (ev.kode) addCell('Kode rekening', ev.kode);
  if (ev.nilai != null) addCell('Nominal', formatRupiah(ev.nilai));
  if (ev.sum != null) addCell('Total terkait', formatRupiah(ev.sum));
  if (ev.ceiling != null) addCell('Ambang', formatRupiah(ev.ceiling));
  if (ev.mean != null) addCell('Rata-rata', formatRupiah(ev.mean));
  if (ev.z != null) addCell('Z-score', ev.z);
  if (ev.tanggal) addCell('Tanggal', formatTanggal(ev.tanggal));
  if (ev.bulan) addCell('Bulan', ev.bulan);
  if (ev.count != null) addCell('Jumlah kejadian', ev.count);
  if (ev.ageDays != null) addCell('Umur pending', `${ev.ageDays} hari`);
  if (ev.penerima) addCell('Penerima', ev.penerima);
  if (ev.uraian) addCell('Uraian', ev.uraian);
  if (ev.real != null) addCell('Realisasi bulan', formatRupiah(ev.real));
  if (ev.limit != null) addCell('Batas toleransi', formatRupiah(ev.limit));
  if (ev.overPct != null) addCell('Deviasi', `+${ev.overPct}%`);

  const txBtn = a.tx?.id
    ? `<button type="button" class="btn btn-sm btn-outline-info" onclick="showPage('transaksi',document.getElementById('nav-transaksi'))"><i class="bi bi-box-arrow-up-right me-1"></i>Ke transaksi</button>`
    : '';

  panel.innerHTML = `
    <div class="am-item-top">
      <span class="am-sev ${escHtml(a.sev)}">${escHtml(a.sev)}</span>
      <span class="am-st ${anomStatusClass(st)}">${escHtml(anomStatusLabel(st))}</span>
      <span class="am-score">skor ${a.score || '—'}</span>
    </div>
    <div class="am-detail-title">${escHtml(a.title)}</div>
    <div class="am-detail-grid">${cells.join('')}</div>
    <div class="am-detail-block"><h6>Temuan</h6><p>${escHtml(a.reason)}</p></div>
    <div class="am-tip"><strong>Rekomendasi:</strong> ${escHtml(a.tip || 'Lakukan verifikasi dokumen pendukung.')}</div>
    ${a.auditNote ? `<div class="am-detail-block"><h6>Catatan verifikator</h6><p>${escHtml(a.auditNote)}</p></div>` : ''}
    <div class="am-note-box">
      <label class="small text-muted">Catatan audit</label>
      <textarea id="am-note-input" placeholder="Tuliskan klarifikasi / bukti verifikasi…">${escHtml(a.auditNote || '')}</textarea>
    </div>
    <div class="am-actions">
      <button type="button" class="btn btn-sm btn-success" onclick="setDashAnomStatus('${escHtml(a.id)}','terverifikasi_wajar')">Wajar</button>
      <button type="button" class="btn btn-sm btn-warning" onclick="setDashAnomStatus('${escHtml(a.id)}','ditahan')">Tahan SP2D</button>
      <button type="button" class="btn btn-sm btn-danger" onclick="setDashAnomStatus('${escHtml(a.id)}','dibatalkan')">Batalkan</button>
      <button type="button" class="btn btn-sm btn-outline-secondary" onclick="setDashAnomStatus('${escHtml(a.id)}','perlu_investigasi')">Reset</button>
      <button type="button" class="btn btn-sm btn-outline-info" onclick="saveDashAnomNote('${escHtml(a.id)}')">Simpan catatan</button>
      ${txBtn}
    </div>`;
}

function persistDashAnomOverrides() {
  try { localStorage.setItem('sipkeu_dash_anom_overrides', JSON.stringify(dashAnomOverrides)); } catch (_) {}
}

function setDashAnomStatus(id, status) {
  dashAnomOverrides[id] = { ...(dashAnomOverrides[id] || {}), status };
  const noteEl = document.getElementById('am-note-input');
  if (noteEl && String(noteEl.value || '').trim()) {
    dashAnomOverrides[id].note = String(noteEl.value).trim();
  }
  persistDashAnomOverrides();
  dashAnomalySelectedId = id;
  syncDashAnomalyUI(detectDashAnomalies(anomTxSource()));
}

function saveDashAnomNote(id) {
  const noteEl = document.getElementById('am-note-input');
  const note = noteEl ? String(noteEl.value || '').trim() : '';
  dashAnomOverrides[id] = { ...(dashAnomOverrides[id] || {}), note };
  persistDashAnomOverrides();
  dashAnomalySelectedId = id;
  syncDashAnomalyUI(detectDashAnomalies(anomTxSource()));
}

function noteDashAnom(id) {
  dashAnomalySelectedId = id;
  renderDashAnomalyList();
  const noteEl = document.getElementById('am-note-input');
  if (noteEl) noteEl.focus();
}

function onDashAnomToleranceChange(v) {
  dashAnomTolerance = Math.max(100, Math.min(150, Number(v) || 110));
  try { localStorage.setItem('sipkeu_dash_anom_tol', String(dashAnomTolerance)); } catch (_) {}
  const lab = document.getElementById('dash-anom-tol-label');
  if (lab) lab.textContent = dashAnomTolerance + '%';
  rescanDashAnomalies();
}

function onDashAnomSensitivityChange(v) {
  dashAnomSensitivity = ['tinggi', 'sedang', 'rendah'].includes(v) ? v : 'sedang';
  try { localStorage.setItem('sipkeu_dash_anom_sens', dashAnomSensitivity); } catch (_) {}
  rescanDashAnomalies();
}

function rescanDashAnomalies(forceTx) {
  const run = () => syncDashAnomalyUI(detectDashAnomalies(anomTxSource()));
  if (forceTx || !(allTransactions && allTransactions.length)) {
    fetchAllTransactions(!!forceTx).then(tx => {
      allTransactions = tx || [];
      run();
    }).catch(run);
  } else {
    run();
  }
}

function refreshAnomaliPage() {
  const needDash = !pageIsFresh('dashboard');
  const needTx = !(allTransactions && allTransactions.length);
  Promise.all([
    needDash ? loadDashboard().then(() => touchPage('dashboard')).catch((e) => console.error('anomali dash:', e)) : Promise.resolve(),
    needTx ? fetchAllTransactions(false).then(tx => { allTransactions = tx || []; }).catch((e) => console.error('anomali tx:', e)) : Promise.resolve(),
  ]).finally(() => {
    syncDashAnomalyUI(detectDashAnomalies(anomTxSource()));
  });
}

function openDashAnomalyModal() {
  showPage('anomali', document.getElementById('nav-anomali'));
}

function closeDashAnomalyModal() {
  /* halaman penuh — tidak ada modal yang ditutup */
}

function onDashKpiDrill(type) {
  if (!type) dashKpiDrill = null;
  else dashKpiDrill = dashKpiDrill === type ? null : type;
  document.querySelectorAll('.midnight-kpi').forEach(el => {
    el.classList.toggle('is-drill', el.getAttribute('data-drill') === dashKpiDrill);
  });
  const panel = document.getElementById('dash-kpi-drilldown');
  const title = document.getElementById('dash-drill-title');
  if (!dashKpiDrill) {
    panel?.classList.add('d-none');
    dashDrillRowsCache = [];
    return;
  }
  panel?.classList.remove('d-none');
  let tx = dashRecentTxCache.slice();
  if (dashMonthFilter !== 'YTD') {
    const mo = parseInt(dashMonthFilter, 10);
    if (mo >= 1 && mo <= 12) {
      tx = tx.filter(t => parseInt(String(t.tanggal || '').slice(5, 7), 10) === mo);
    }
  }
  let filtered = tx;
  let label = 'Rincian';
  if (dashKpiDrill === 'realisasi' || dashKpiDrill === 'serapan' || dashKpiDrill === 'pagu') {
    filtered = tx.filter(t => trxIsApproved(t) || trxEffectiveStatus(t) === 'pending');
    label = dashKpiDrill === 'pagu' ? 'Rincian alokasi / SP2D terkait' : 'Rincian realisasi & pending';
  } else if (dashKpiDrill === 'sisa') {
    filtered = tx.filter(t => trxEffectiveStatus(t) === 'pending' || trxEffectiveStatus(t) === 'rejected');
    label = 'Pending & ditolak (pengaruh sisa kas)';
  }
  if (title) title.textContent = label;
  dashDrillRowsCache = filtered;
  refreshDashKpiDrillTable();
  panel?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function refreshDashKpiDrillTable() {
  const tbody = document.getElementById('dash-drill-tbody');
  const sub = document.getElementById('dash-drill-sub');
  if (!tbody) return;
  const q = (document.getElementById('dash-drill-q')?.value || '').trim().toLowerCase();
  const st = document.getElementById('dash-drill-status')?.value || 'all';
  const sort = document.getElementById('dash-drill-sort')?.value || 'date-desc';
  let rows = dashDrillRowsCache.slice();
  if (st !== 'all') rows = rows.filter(t => trxEffectiveStatus(t) === st);
  if (q) {
    rows = rows.filter(t => {
      const blob = `${t.kode_rekening || ''} ${t.uraian || ''} ${t.pekerjaan || ''} ${t.kegiatan || ''}`.toLowerCase();
      return blob.includes(q);
    });
  }
  rows.sort((a, b) => {
    const na = Number(a.nilai) || 0, nb = Number(b.nilai) || 0;
    const da = String(a.tanggal || ''), db = String(b.tanggal || '');
    if (sort === 'nilai-desc') return nb - na;
    if (sort === 'nilai-asc') return na - nb;
    if (sort === 'date-asc') return da.localeCompare(db);
    return db.localeCompare(da);
  });
  if (sub) {
    sub.textContent = rows.length
      ? `${rows.length} baris * filter bulan: ${dashMonthFilter === 'YTD' ? 'YTD' : dashMonthFilter}`
      : 'Tidak ada baris untuk filter ini';
  }
  tbody.innerHTML = rows.length ? rows.slice(0, 40).map(t => `
    <tr>
      <td style="font-size:11px">${escHtml(t.kode_rekening || '—')}</td>
      <td style="max-width:220px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escHtml(t.uraian || t.pekerjaan || t.kegiatan || '—')}</td>
      <td>${formatTanggal(t.tanggal)}</td>
      <td class="text-end">${formatRupiah(t.nilai)}</td>
      <td>${trxStatusBadge(t, 'midnight')}</td>
    </tr>`).join('') : '<tr><td colspan="5" class="text-muted text-center py-3">Kosong</td></tr>';
}

function copyDashDrillCsv() {
  const rows = dashDrillRowsCache || [];
  const lines = ['akun,uraian,tanggal,nilai,status'];
  rows.forEach(t => {
    const uraian = String(t.uraian || t.pekerjaan || t.kegiatan || '').replace(/"/g, '""');
    lines.push(`"${t.kode_rekening || ''}","${uraian}","${t.tanggal || ''}",${Number(t.nilai) || 0},"${trxEffectiveStatus(t)}"`);
  });
  navigator.clipboard?.writeText(lines.join('\n')).then(() => {
    if (typeof showToast === 'function') showToast('CSV disalin', 'success');
    else showToast('CSV disalin ke clipboard', 'success');
  }).catch(() => showToast('Gagal menyalin', 'danger'));
}

function renderDashForecastChart(model) {
  const canvas = document.getElementById('chartForecast');
  if (!canvas || typeof Chart === 'undefined' || !model) return;
  const nm = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  const ct = rlsChartTheme();
  const lastMo = model.lastMo || 0;
  const bandHi = model.seriesOpt.map((v, i) => (i + 1 >= lastMo ? v : null));
  const bandLo = model.seriesKon.map((v, i) => (i + 1 >= lastMo ? v : null));
  if (chartForecast) chartForecast.destroy();
  chartForecast = new Chart(canvas, {
    type: 'line',
    data: {
      labels: nm,
      datasets: [
        {
          label: model.targetSource?.includes('RAK') ? 'Target RAK' : 'Target linier',
          data: model.seriesTarget,
          borderColor: ct.cyan,
          borderDash: [5, 4],
          pointRadius: 0,
          borderWidth: 2,
          fill: false,
          tension: 0.15,
        },
        {
          label: 'Pita atas (optimis)',
          data: bandHi,
          borderColor: 'rgba(163,230,53,.25)',
          backgroundColor: 'rgba(163,230,53,.12)',
          pointRadius: 0,
          borderWidth: 1,
          fill: '+1',
          spanGaps: true,
          tension: 0.2,
        },
        {
          label: 'Pita bawah (konservatif)',
          data: bandLo,
          borderColor: 'rgba(251,113,133,.25)',
          backgroundColor: 'transparent',
          pointRadius: 0,
          borderWidth: 1,
          fill: false,
          spanGaps: true,
          tension: 0.2,
        },
        {
          label: 'Realisasi',
          data: model.seriesActual.map((v, i) => (i + 1 <= lastMo ? v : null)),
          borderColor: ct.violet || '#A78BFA',
          backgroundColor: 'rgba(167,139,250,.18)',
          pointRadius: 4,
          pointHoverRadius: 6,
          borderWidth: 2.75,
          fill: true,
          spanGaps: false,
          tension: 0.2,
        },
        {
          label: 'Proyeksi ' + (dashForecastScenario || 'moderat'),
          data: (model.pick || model.seriesMod).map((v, i) => (i + 1 >= lastMo ? v : null)),
          borderColor: '#FBBF24',
          borderDash: [5, 3],
          pointRadius: 3,
          borderWidth: 2.5,
          fill: false,
          spanGaps: true,
          tension: 0.2,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: {
          position: 'top',
          labels: {
            boxWidth: 10, font: { size: 10 }, color: ct.tick,
            filter: (item) => !String(item.text || '').startsWith('Pita'),
          },
        },
        tooltip: {
          callbacks: {
            label: (ctx) => {
              const v = ctx.parsed?.y;
              if (v == null) return ctx.dataset.label + ': —';
              return ctx.dataset.label + ': ' + shortRp(v);
            },
          },
        },
      },
      scales: {
        y: {
          ticks: { callback: v => 'Rp ' + (v / 1e9).toFixed(1) + 'M', font: { size: 9 }, color: ct.tick },
          grid: { color: ct.grid },
        },
        x: { ticks: { font: { size: 9 }, color: ct.tick }, grid: { display: false } },
      },
    },
  });
}

const DASH_DESIGN_TOKENS = [
  ['Canvas Background', '#F4F7FB', '#030712', 'Latar utama'],
  ['Card Container', '#FFFFFF', '#0B132B', 'Kartu & panel'],
  ['Sidebar', '#FFFFFF', '#070C1A', 'Navigasi kiri'],
  ['Accent Cyan', '#06B6D4', '#00E5FF', 'Realisasi / aksen'],
  ['Accent Purple', '#8B5CF6', '#C084FC', 'Sisa / grafik'],
  ['Primary Text', '#0F172A', '#F8FAFC', 'Judul & angka'],
  ['Muted Text', '#64748B', '#94A3B8', 'Label sekunder'],
];

function openDashDesignCodeModal() {
  document.getElementById('dash-design-modal')?.classList.add('open');
  setDashDesignTab(dashDesignTab || 'tokens');
}

function closeDashDesignCodeModal() {
  document.getElementById('dash-design-modal')?.classList.remove('open');
}

function setDashDesignTab(tab) {
  dashDesignTab = tab;
  document.querySelectorAll('#dash-design-tabs [data-tab]').forEach(btn => {
    const on = btn.getAttribute('data-tab') === tab;
    btn.className = on ? 'btn btn-sm btn-info' : 'btn btn-sm btn-outline-secondary';
  });
  const body = document.getElementById('dash-design-body');
  if (!body) return;
  if (tab === 'tokens') {
    body.innerHTML = `<table><thead><tr><th>Token</th><th>Light</th><th>Dark</th><th>Pakainya</th></tr></thead><tbody>
      ${DASH_DESIGN_TOKENS.map(t => `<tr><td>${t[0]}</td><td><code>${t[1]}</code></td><td><code>${t[2]}</code></td><td>${t[3]}</td></tr>`).join('')}
    </tbody></table>`;
  } else if (tab === 'css') {
    body.innerHTML = `<pre class="dash-design-copy" data-dash-design-copy>--background: #030712 | light #F4F7FB
--accent-cyan: #00E5FF
--primary: #1677FF
--font-sans: "Plus Jakarta Sans"
--font-display: "Space Grotesk"
body[data-ui-mode="dark|light"]</pre>`;
  } else {
    const sample = {
      pagu: dashKpiCache.pagu || 0,
      realisasi: dashKpiCache.realisasi || 0,
      sisa: dashKpiCache.sisa || 0,
      pct: dashKpiCache.pct || 0,
      forecast: dashForecastCache ? { scenario: dashForecastScenario, rSquared: dashForecastCache.rSquared, yearEnd: dashForecastCache.yearEnd } : null,
      anomalyCount: dashAnomalyCache.length,
    };
    body.innerHTML = `<pre class="dash-design-copy" data-dash-design-copy>${escHtml(JSON.stringify(sample, null, 2))}</pre>`;
  }
}

function copyDashDesignActive() {
  const el = document.querySelector('[data-dash-design-copy]') || document.getElementById('dash-design-body');
  const text = el?.innerText || '';
  navigator.clipboard?.writeText(text).then(() => {
    if (typeof showToast === 'function') showToast('Disalin', 'success');
  }).catch(() => {});
}

async function downloadDashLraPdf(btn) {
  try {
    if (typeof fetchRealisasiAllRows !== 'function' || typeof saveRealisasiPDF !== 'function') {
      showPage('realisasi', document.getElementById('nav-realisasi'));
      return;
    }
    const rows = await fetchRealisasiAllRows();
    if (!rows.length) { showToast('Belum ada data realisasi', 'warning'); return; }
    await saveRealisasiPDF(rows, { btn });
  } catch (e) {
    console.error(e);
    showToast('Gagal unduh PDF: ' + (e.message || e), 'danger');
  }
}

function printDashAnomalyReport() {
  const rows = dashAnomalyCache || [];
  const when = new Date().toLocaleString('id-ID');
  const openN = rows.filter(a => (a.statusAudit || 'perlu_investigasi') === 'perlu_investigasi').length;
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Audit Anomali</title>
    <style>
      body{font-family:Segoe UI,Arial,sans-serif;padding:24px;color:#0f172a;font-size:12px}
      h1{font-size:16px;margin:0 0 4px} .meta{color:#64748b;margin-bottom:16px}
      table{width:100%;border-collapse:collapse} th,td{border:1px solid #cbd5e1;padding:6px 8px;text-align:left;vertical-align:top}
      th{background:#f1f5f9} .sev{font-weight:700;text-transform:uppercase;font-size:10px}
    </style></head><body>
    <h1>Deteksi Anomali Anggaran — Dinas Pendidikan Kota Batam</h1>
    <div class="meta">Dicetak: ${when} · Temuan: ${rows.length} · Open: ${openN} · Toleransi: ${dashAnomTolerance}% · Sensitivitas: ${dashAnomSensitivity}</div>
    <table><thead><tr><th>Severity</th><th>Skor</th><th>Jenis</th><th>Status</th><th>Judul</th><th>Alasan</th><th>Rekomendasi</th><th>Catatan</th></tr></thead>
    <tbody>${rows.length ? rows.map(a => `<tr>
      <td class="sev">${escHtml(a.sev || '')}</td>
      <td>${escHtml(String(a.score ?? ''))}</td>
      <td>${escHtml(DASH_ANOM_TYPE_META[a.type]?.label || a.type || '')}</td>
      <td>${escHtml(anomStatusLabel(a.statusAudit || 'perlu_investigasi'))}</td>
      <td>${escHtml(a.title || '')}</td>
      <td>${escHtml(a.reason || '')}</td>
      <td>${escHtml(a.tip || '')}</td>
      <td>${escHtml(a.auditNote || '')}</td>
    </tr>`).join('') : '<tr><td colspan="8">Tidak ada temuan</td></tr>'}</tbody></table>
  </body></html>`;
  const w = window.open('', '_blank');
  if (!w) {
    if (typeof showToast === 'function') showToast('Popup diblokir — izinkan jendela baru untuk cetak', 'warning');
    else alert('Popup diblokir — izinkan jendela baru untuk cetak');
    return;
  }
  w.document.open();
  w.document.write(html);
  w.document.close();
  try { w.focus(); } catch (_) {}
  setTimeout(() => { try { w.print(); } catch (_) {} }, 250);
}


/* ═══════════════════════════════════════════════════════════
   RESTORED FROM 6e88a17: functions still called but deleted
   ═══════════════════════════════════════════════════════════ */

function addPotonganFormRow(preset, idx, opts) {
  const skipRecalc = opts?.skipRecalc;
  const wrap = document.getElementById('potongan-rows');
  if (!wrap) return;
  const rowIdx = idx != null ? idx : wrap.querySelectorAll('.potongan-row').length;
  const catalogId = preset ? resolveCatalogIdFromItem(preset) : '';
  const catalog = getCatalogItem(catalogId);
  const isCustom = catalogId === 'custom-pajak' || catalogId === 'custom-potongan';
  const row = document.createElement('div');
  row.className = 'potongan-row';
  row.dataset.idx = rowIdx;
  row.innerHTML = `
    <div>
      <select class="form-select form-select-sm potongan-jenis" onchange="onPotonganJenisChange(${rowIdx})">${buildPotonganSelectOptions(catalogId)}</select>
      <input type="text" class="form-control form-control-sm potongan-jenis-custom mt-1" placeholder="Nama pajak/potongan" style="display:${isCustom ? '' : 'none'}" value="${isCustom ? (preset?.jenis || '') : ''}" oninput="onPotonganCustomJenisInput(${rowIdx})" />
    </div>
    <div>
      <input type="text" class="form-control form-control-sm potongan-tarif manual-numeric" placeholder="—" value="${preset?.tarif ? formatTarifPct(preset.tarif) : (catalog?.tarif != null ? formatTarifPct(catalog.tarif) : '')}" ${catalog?.tarif != null && !isCustom ? 'readonly' : ''} oninput="onPotonganTarifInput(${rowIdx})" />
    </div>
    <div>
      <select class="form-select form-select-sm potongan-kategori" onchange="onPotonganKategoriChange(${rowIdx})">
        <option value="pajak"${(preset?.kategori || catalog?.kategori || 'pajak') === 'pajak' ? ' selected' : ''}>Pajak</option>
        <option value="potongan"${(preset?.kategori || catalog?.kategori) === 'potongan' ? ' selected' : ''}>Potongan Lain</option>
      </select>
    </div>
    <div>
      <input type="number" class="form-control form-control-sm potongan-nilai manual-numeric" placeholder="0" min="0" step="1" value="${preset?.nilai || ''}" oninput="onPotonganNilaiInput(${rowIdx})" />
    </div>
    <div>
      <button type="button" class="btn btn-remove-row" title="Hapus baris" onclick="removePotonganFormRow(${rowIdx})"><i class="bi bi-trash"></i></button>
    </div>
    <div class="potongan-tax-detail" style="display:${(preset?.kategori || catalog?.kategori || 'pajak') === 'pajak' ? '' : 'none'}">
      <div class="ptd-grid">
        <div class="ptd-kodemap"><label class="form-label">Kode MAP / KAP</label>${buildKodeMapControl(catalogId, preset?.kode_map)}</div>
        <div><label class="form-label">Masa Pajak</label>${buildMasaControl(preset?.masa_pajak)}</div>
        <div><label class="form-label">ID Billing</label><input type="text" class="form-control form-control-sm potongan-idbilling" placeholder="15 digit" maxlength="15" value="${preset?.id_billing || ''}" /></div>
      </div>
    </div>`;
  wrap.appendChild(row);
  if (preset?.nilai != null && preset.nilai > 0) potonganManualFlags[rowIdx] = true;
  if (!skipRecalc) recalcPotonganRow(rowIdx, !potonganManualFlags[rowIdx]);
}


function animateRlsStat(id, text) {
  const el = document.getElementById(id);
  if (!el) return;
  if (el.textContent === text) return;
  el.classList.remove('rls-pop');
  void el.offsetWidth;
  el.textContent = text;
  el.classList.add('rls-pop');
}


function applyKasBulanSelection(bulan) {
  const sel = document.getElementById('kas-bulan-select');
  if (sel) sel.value = bulan;
  updateKasBulanDisplay(bulan);
  document.querySelectorAll('.kas-bulan-opt').forEach(b => b.classList.toggle('active', b.dataset.bulan === bulan));
}


function applyKasRealisasiLockUI() {
  const locked = isKasRealisasiLocked();
  document.querySelectorAll('.kas-realisasi-input').forEach(inp => {
    inp.readOnly = locked;
    inp.classList.toggle('kas-input-locked', locked);
  });
  const btnSave = document.getElementById('btn-kas-simpan-realisasi');
  const btnFix = document.getElementById('btn-kas-perbaiki-realisasi');
  if (btnSave) btnSave.disabled = locked;
  if (btnFix) {
    btnFix.disabled = !locked;
    btnFix.classList.toggle('kas-btn-perbaiki-fire', locked);
  }
  const badge = document.getElementById('kas-realisasi-lock-badge');
  if (badge) badge.style.display = locked ? 'inline-flex' : 'none';
}


function applyNp2dDensity(sheet) {
  const wrap = sheet?.querySelector('.np-wrap');
  if (!wrap) return 0;
  const n = sheet.querySelectorAll('#np-pajak-rows tr, #np-potongan-rows tr').length;
  wrap.classList.remove('np-density-0', 'np-density-1', 'np-density-2');
  if (n >= 6) wrap.classList.add('np-density-2');
  else if (n >= 3) wrap.classList.add('np-density-1');
  else wrap.classList.add('np-density-0');
  return n;
}


function applyPejabatUI() {
  const cfg = getPortalAppConfig();
  const paNama = DB.pa?.nama || '—';
  document.getElementById('topbar-pa-nama').textContent = paNama;
  document.getElementById('topbar-pa-jabatan').textContent = cfg.paLabel;
  const parts = paNama.split(/[\s,]+/).filter(Boolean);
  document.getElementById('topbar-avatar').textContent = (parts[0]?.[0]||'P') + (parts[1]?.[0]||'A');
  const fPa = document.getElementById('f-pa');
  const fBend = document.getElementById('f-bendahara');
  if (fPa) fPa.value = DB.pa?.nama || '';
  if (fBend) fBend.value = DB.bendahara?.nama || '';
  const lblPa = document.getElementById('lbl-f-pa');
  const lblBend = document.getElementById('lbl-f-bend');
  if (lblPa) lblPa.innerHTML = `${cfg.paLabel} <span class="auto-badge">otomatis</span>`;
  if (lblBend) lblBend.innerHTML = `${cfg.bendaharaLabel} <span class="auto-badge">otomatis</span>`;
  const setPaTitle = document.getElementById('set-pa-title');
  const setBendTitle = document.getElementById('set-bend-title');
  if (setPaTitle) setPaTitle.innerHTML = `<i class="bi bi-person-badge me-2"></i>${cfg.paLabel}`;
  if (setBendTitle) setBendTitle.innerHTML = `<i class="bi bi-wallet2 me-2"></i>${cfg.bendaharaLabel}`;
  const kwPaRole = document.getElementById('kw-pa-role');
  const kwBendTitle = document.getElementById('kw-bend-title');
  if (kwPaRole) kwPaRole.textContent = cfg.paLabel;
  if (kwBendTitle) kwBendTitle.textContent = cfg.bendaharaLabel;
  applyKwitansiTerimaDari(cfg);
  const rkPaJab = document.getElementById('rk-pa-jabatan');
  const rkBendJab = document.getElementById('rk-bend-jabatan');
  if (rkPaJab) rkPaJab.textContent = cfg.paLabel + ',';
  if (rkBendJab) rkBendJab.textContent = cfg.bendaharaLabel + ',';
  const regPaJab = document.getElementById('reg-preview-pa-jab');
  const regBendJab = document.getElementById('reg-preview-bend-jab');
  const rgPaJab = document.getElementById('rg-pa-jabatan');
  const rgBendJab = document.getElementById('rg-bend-jabatan');
  if (regPaJab) regPaJab.textContent = cfg.paLabel + ',';
  if (regBendJab) regBendJab.textContent = cfg.bendaharaLabel + ',';
  if (rgPaJab) rgPaJab.textContent = cfg.paLabel + ',';
  if (rgBendJab) rgBendJab.textContent = cfg.bendaharaLabel + ',';
}


function applyPortalBranding() {
  const app = PORTAL_APPS[selectedPortalApp] || PORTAL_APPS.sekretariat;
  const cfg = getPortalAppConfig();
  applyPortalTheme(document.body, selectedPortalApp);
  applyPortalTheme(document.getElementById('login-screen'), selectedPortalApp);
  const brandIcon = document.getElementById('sidebar-brand-icon');
  if (brandIcon) {
    const brandIconByTheme = {
      frozen: '<i class="bi bi-snow2"></i>',
      onepiece: '<i class="bi bi-compass-fill"></i>',
      doraemon: '<i class="bi bi-bell-fill"></i>',
      naruto: '<i class="bi bi-fire"></i>',
      shinchan: '<i class="bi bi-pencil-fill"></i>',
    };
    brandIcon.innerHTML = brandIconByTheme[cfg.theme] || '<i class="bi bi-suit-spade-fill"></i>';
  }
  const sidebarTitle = document.getElementById('sidebar-app-title');
  const topbarApp = document.getElementById('topbar-app-name');
  if (sidebarTitle) sidebarTitle.textContent = app.label;
  if (topbarApp) topbarApp.textContent = app.label;
  // Jangan reset pejabat ke default di sini — pejabat mengikuti settings via syncPortalPejabat/loadSettings.
  applyPejabatUI();
  applyPptkRaceTheme();
}


function applyPptkRaceTheme() {
  const theme = getRaceTheme();
  const head = document.querySelector('.op-race-panel .op-race-head h6');
  if (head) head.innerHTML = theme.title;
  const badge = document.querySelector('.op-race-badge');
  if (badge) badge.textContent = theme.badge;
}


function applyRealisasiFilterOptions(opts) {
  if (!opts) return;
  fillRealisasiFilterSelect('rls-filter-sub', opts.sub_kegiatan, null, null, true);
  fillRealisasiFilterSelect('rls-filter-pptk', opts.pptk, null, null, true);
  fillRealisasiFilterSelect('rls-filter-bulan', opts.bulan || [], 'value', o => o.label, true);
  const kodeEl = document.getElementById('rls-filter-kode');
  if (kodeEl) {
    const cur = kodeEl.value;
    let html = '<option value="">Semua</option>';
    (opts.kode_rekening || []).forEach(k => {
      html += `<option value="${escapeHtmlRegister(k.kode)}">${escapeHtmlRegister(k.kode)} — ${escapeHtmlRegister(k.uraian || '')}</option>`;
    });
    kodeEl.innerHTML = html;
    if (cur && [...kodeEl.options].some(o => o.value === cur)) kodeEl.value = cur;
    else kodeEl.value = '';
  }
  initRlsCombos();
  syncRlsComboInputs();
}


function applyRlsPreviewZoom() {
  const stage = document.getElementById('rls-pdf-preview-stage');
  const label = document.getElementById('rls-pdf-preview-zoom-label');
  const btnOut = document.getElementById('rls-pdf-zoom-out');
  const btnIn = document.getElementById('rls-pdf-zoom-in');
  if (!stage) return;
  if ('zoom' in stage.style) {
    stage.style.zoom = String(rlsPreviewZoomLevel);
    stage.style.transform = '';
  } else {
    stage.style.zoom = '';
    stage.style.transform = `scale(${rlsPreviewZoomLevel})`;
    stage.style.transformOrigin = 'top center';
  }
  if (label) label.textContent = `${Math.round(rlsPreviewZoomLevel * 100)}%`;
  if (btnOut) btnOut.disabled = rlsPreviewZoomLevel <= RLS_PREVIEW_ZOOM_MIN + 0.001;
  if (btnIn) btnIn.disabled = rlsPreviewZoomLevel >= RLS_PREVIEW_ZOOM_MAX - 0.001;
}


function assignImportDocNumbers(rows) {
  const cfg = getPortalAppConfig();
  let maxSeqUp = 0, maxSeqLs = 0, maxNp2dUp = 0, maxNp2dLs = 0;
  for (const t of (allTransactions || [])) {
    const j = inferJenisTransaksi(t);
    if (j === 'LS') {
      maxSeqLs = Math.max(maxSeqLs, parseBpkSeq(t.no_bpk, cfg.bpkCode, 'LS'));
      maxNp2dLs = Math.max(maxNp2dLs, parseNp2dSeq(t.no_np2d, cfg.bpkCode, 'LS'));
    } else {
      maxSeqUp = Math.max(maxSeqUp, parseBpkSeq(t.no_bpk, cfg.bpkCode, 'UP'));
      maxNp2dUp = Math.max(maxNp2dUp, parseNp2dSeq(t.no_np2d, cfg.bpkCode, 'UP'));
    }
  }
  return rows.map(t => {
    const jenis = inferJenisTransaksi(t);
    let noBpk = String(t.no_bpk || '').trim();
    let noNp2d = String(t.no_np2d || '').trim();
    const tanggal = parseImportDate(t.tanggal);
    const [year, month] = String(tanggal || '').split('-');
    if (!noBpk && year && month) {
      if (jenis === 'LS') {
        maxSeqLs += 1;
        noBpk = `${String(maxSeqLs).padStart(4, '0')}/BPK/LS/${BPK_UNIT}/${cfg.bpkCode}/${month}/${year}`;
      } else {
        maxSeqUp += 1;
        noBpk = `${String(maxSeqUp).padStart(4, '0')}/BPK/UP/${BPK_UNIT}/${cfg.bpkCode}/${month}/${year}`;
      }
    }
    if (!noNp2d && year && month) {
      if (jenis === 'LS') {
        maxNp2dLs += 1;
        noNp2d = `${String(maxNp2dLs).padStart(4, '0')}/${np2dDocPath('LS')}/${BPK_UNIT}/${cfg.bpkCode}/${month}/${year}`;
      } else {
        maxNp2dUp += 1;
        noNp2d = `${String(maxNp2dUp).padStart(4, '0')}/${np2dDocPath('UP')}/${BPK_UNIT}/${cfg.bpkCode}/${month}/${year}`;
      }
    }
    return { ...t, tanggal, jenis_transaksi: jenis, no_bpk: noBpk, no_np2d: noNp2d };
  });
}


async function bootGajiApp(fromRestore = true) {
  if (!fromRestore) markInAppSession();
  resetPortalLocalState();
  showGajiApp();
  setDefaultGajiBulan();
  gajiActiveGrup = 'gaji';
  showGajiPage('dashboard', document.getElementById('gaji-nav-dashboard'));
  loadGajiBuildLabel();
  await loadGajiData();
}


async function bootKasApp(fromRestore = true) {
  if (!fromRestore) markInAppSession();
  resetPortalLocalState();
  showKasApp();
  setDefaultKasBulan();
  initKasBulanPicker();
  showKasPage('dashboard', document.getElementById('kas-nav-dashboard'));
  await loadKasData();
  const best = pickBestKasBulan(kasStateCache);
  if (best && best !== getKasBulan()) {
    applyKasBulanSelection(best);
    await loadKasData();
  }
}


function buildColMapFromDefs(headers, defs) {
  const colMap = {};
  const norms = headers.map(normImportHeader);
  defs.forEach(c => {
    const want = (c.labels || []).map(normImportHeader);
    const idx = norms.findIndex(h => want.includes(h));
    if (idx >= 0) colMap[c.key] = idx;
  });
  return colMap;
}


function buildImportColMap(headers) {
  const format = detectImportFormat(headers);
  if (format === 'realisasi') {
    return { format, map: buildColMapFromDefs(headers, IMPORT_REALISASI_COLS) };
  }
  const colMap = {};
  const norms = headers.map(normImportHeader);
  EXPORT_COLS.forEach(c => {
    const want = [normImportHeader(c.label), ...(IMPORT_COL_ALIASES[c.key] || [])];
    const idx = norms.findIndex(h => want.includes(h));
    if (idx >= 0) colMap[c.key] = idx;
  });
  return { format: 'legacy', map: colMap };
}


function buildKasFlameChartData() {
  const rows = kasReportCache.filter(r => r.level === 2 && !String(r.uraian || '').startsWith('TOTAL'));
  const labels = rows.map(r => {
    const u = r.uraian || '';
    return u.length > 22 ? u.slice(0, 20) + '…' : u;
  });
  return {
    labels,
    fullLabels: rows.map(r => r.uraian || ''),
    anggaran: rows.map(r => r.anggaran_kas || 0),
    realisasi: rows.map(r => r.realisasi || 0),
    persen: rows.map(r => r.persen || 0),
  };
}


function buildKasLaporanHTML() {
  const bulan = getKasBulan();
  const bl = KAS_BULAN_LABEL[bulan] || bulan.toUpperCase();
  const pengecualianRows = buildKasPengecualianRows(bulan);
  const tglCetak = formatKasTglCetak();

  const page1 = `<div class="kp-page kp-page-1">
  <div class="kp-page-hdr"></div>
  <div class="kp-page-body">
  <div class="kp-report-main">
  ${kasTitleBlockHTML(bl)}
  <div class="kp-table-wrap">
  <table class="kp-table">
    ${kasTableHeadHTML(bl)}
    <tbody>${kasRowsToHTML(kasReportCache)}</tbody>
  </table>
  </div>
  ${kasRekonBlockHTML()}
  </div>
  </div>
  <div class="kp-page-ftr"></div>
  </div>`;

  const page2 = `<div class="kp-page kp-page-2">
  <div class="kp-page-hdr"></div>
  <div class="kp-page-body">
  <div class="kp-pen-content">
  <div class="kp-table-wrap">
  <table class="kp-table pengecualian-table">
    ${kasTableHeadHTML(bl, { pengecualian: true })}
    <tbody>${kasRowsToHTML(pengecualianRows, { pengecualian: true })}</tbody>
  </table>
  </div>
  <div class="kp-ttd-row">
  <div class="kp-ttd-single">
    <div>${tglCetak}</div>
    <div>PENGGUNA ANGGARAN</div>
    <div class="kp-ttd-space"></div>
    <div class="kp-ttd-name">Hendri Arulan, S.Pd., M.M</div>
    <div>NIP. 19670719 199103 1 009</div>
  </div>
  </div>
  </div>
  </div>
  <div class="kp-page-ftr"></div>
  </div>`;

  return page1 + page2;
}


function buildKasPengecualianRows(bulan) {
  const rakMap = kasRakMap();
  const details5102 = KAS_PEN_DETAIL_ROWS.map(t => kasPenDetailFromTemplate(t, bulan, rakMap));
  const pen5102 = kasPenAggDetails(details5102);

  const vals = {};
  vals['5.1.02.'] = pen5102;
  vals['5.1.01.'] = kasPenMainRowVals('5.1.01.', bulan, rakMap);
  vals['5.1.05.'] = kasPenMainRowVals('5.1.05.', bulan, rakMap);
  vals['5.1.06.'] = kasPenMainRowVals('5.1.06.', bulan, rakMap);
  vals['5.3.01.'] = kasPenMainRowVals('5.3.01.', bulan, rakMap);
  vals['5.1.'] = kasPenAggDetails([
    kasPenHierarchyRow({ kode: '5.1.01.' }, vals['5.1.01.']),
    kasPenHierarchyRow({ kode: '5.1.02.' }, pen5102),
    kasPenHierarchyRow({ kode: '5.1.05.' }, vals['5.1.05.']),
    kasPenHierarchyRow({ kode: '5.1.06.' }, vals['5.1.06.']),
  ]);
  vals['5.3.'] = { ...vals['5.3.01.'] };
  vals['5.'] = kasPenAggDetails([
    kasPenHierarchyRow({ kode: '5.1.' }, vals['5.1.']),
    kasPenHierarchyRow({ kode: '5.3.' }, vals['5.3.']),
  ]);

  const out = [];
  KAS_PEN_HIERARCHY.forEach(def => {
    out.push(kasPenHierarchyRow(def, vals[def.kode] || {}));
    if (def.insertDetails) details5102.forEach(d => out.push(d));
  });

  const totalBelanja = kasReportCache.find(r => r.uraian === 'TOTAL BELANJA') || {};
  const pen5ang = vals['5.'].anggaran_kas || 0;
  const pen5real = vals['5.'].realisasi || 0;
  // Sisa pengecualian harus kumulatif (s/d bulan ini), sama seperti TOTAL BELANJA,
  // agar pengurangan untuk TOTAL SERAPAN konsisten di bulan selain Januari.
  const penSisaSD = vals['5.'].sisa_sd || 0;
  const penSisaLalu = vals['5.'].sisa_bulan_lalu || 0;
  const serapanAngkas = (totalBelanja.anggaran_kas || 0) - pen5ang;
  const serapanReal = (totalBelanja.realisasi || 0) - pen5real;
  const serapanSisaSD = (totalBelanja.sisa_sd || 0) - penSisaSD;
  const serapanSisaLalu = (totalBelanja.sisa_bulan_lalu || 0) - penSisaLalu;

  out.push({
    kode: '', uraian: 'TOTAL BELANJA PENGECUALIAN', level: 0,
    sisa_bulan_lalu: penSisaLalu, anggaran_kas: pen5ang, realisasi: pen5real,
    sisa_sd: penSisaSD, persen: pen5ang > 0 ? (pen5real / pen5ang) * 100 : 0,
  });
  out.push({
    kode: '', uraian: 'TOTAL SERAPAN ANGGARAN', level: 0,
    sisa_bulan_lalu: serapanSisaLalu, anggaran_kas: serapanAngkas,
    realisasi: serapanReal,
    sisa_sd: serapanSisaSD,
    persen: serapanAngkas !== 0 ? (serapanReal / serapanAngkas) * 100 : 0,
  });

  return out;
}


function buildKasPengecualianRowsRange(fromBulan, toBulan, reportCache, state, monthlyReports) {
  const fromIdx = KAS_BULAN_KEYS.indexOf(fromBulan);
  const toIdx = KAS_BULAN_KEYS.indexOf(toBulan);
  if (fromIdx < 0 || toIdx < 0) return [];

  const details5102 = KAS_PEN_DETAIL_ROWS.map(t => {
    if (monthlyReports?.length) {
      const rakMap = kasRakMapFromState(state);
      const rak = kasFindRak(t.kode, rakMap);
      let angkas = 0, realisasi = 0;
      monthlyReports.forEach(snap => {
        angkas += kasRakAngkas(rak, snap.bulan);
        realisasi += kasGetStoredRealisasiFromState(state, snap.bulan, t.kode);
      });
      const uraian = (rak && (rak.nama_rekening || rak.nama_sub_kegiatan)) ? (rak.nama_rekening || rak.nama_sub_kegiatan).trim() : t.uraian;
      const { cumAng, cumReal } = kasDetailCumSisaToIdx(rak, t.kode, toIdx, state);
      const sisaSd = (cumAng || cumReal) ? (cumAng - cumReal) : null;
      const sisaLalu = sisaSd != null ? (sisaSd - (angkas - realisasi)) : null;
      const persen = angkas > 0 ? (realisasi / angkas) * 100 : null;
      return { kode: t.kode, uraian, level: 3, isDetail: true,
        sisa_bulan_lalu: sisaLalu, anggaran_kas: angkas, realisasi, sisa_sd: sisaSd, persen };
    }
    return kasPenDetailForPeriod(t, fromIdx, toIdx, kasRakMapFromState(state), state);
  });
  const pen5102 = kasPenAggDetails(details5102);
  const vals = {};
  vals['5.1.02.'] = pen5102;
  vals['5.1.01.'] = kasPenMainRowValsPeriod('5.1.01.', reportCache);
  vals['5.1.05.'] = kasPenMainRowValsPeriod('5.1.05.', reportCache);
  vals['5.1.06.'] = kasPenMainRowValsPeriod('5.1.06.', reportCache);
  vals['5.3.01.'] = kasPenMainRowValsPeriod('5.3.01.', reportCache);
  vals['5.1.'] = kasPenAggDetails([
    kasPenHierarchyRow({ kode: '5.1.01.' }, vals['5.1.01.']),
    kasPenHierarchyRow({ kode: '5.1.02.' }, pen5102),
    kasPenHierarchyRow({ kode: '5.1.05.' }, vals['5.1.05.']),
    kasPenHierarchyRow({ kode: '5.1.06.' }, vals['5.1.06.']),
  ]);
  vals['5.3.'] = { ...vals['5.3.01.'] };
  vals['5.'] = kasPenAggDetails([
    kasPenHierarchyRow({ kode: '5.1.' }, vals['5.1.']),
    kasPenHierarchyRow({ kode: '5.3.' }, vals['5.3.']),
  ]);

  const out = [];
  KAS_PEN_HIERARCHY.forEach(def => {
    out.push(kasPenHierarchyRow(def, vals[def.kode] || {}));
    if (def.insertDetails) details5102.forEach(d => out.push(d));
  });

  const totalBelanja = reportCache.find(r => r.uraian === 'TOTAL BELANJA') || {};
  const pen5ang = vals['5.'].anggaran_kas || 0;
  const pen5real = vals['5.'].realisasi || 0;
  const penSisaSD = vals['5.'].sisa_sd || 0;
  const penSisaLalu = vals['5.'].sisa_bulan_lalu || 0;
  const serapanAngkas = (totalBelanja.anggaran_kas || 0) - pen5ang;
  const serapanReal = (totalBelanja.realisasi || 0) - pen5real;
  const serapanSisaSD = (totalBelanja.sisa_sd || 0) - penSisaSD;
  const serapanSisaLalu = (totalBelanja.sisa_bulan_lalu || 0) - penSisaLalu;
  out.push({
    uraian: 'TOTAL BELANJA PENGECUALIAN', level: 0,
    sisa_bulan_lalu: penSisaLalu, anggaran_kas: pen5ang, realisasi: pen5real,
    sisa_sd: penSisaSD,
    persen: pen5ang !== 0 ? (pen5real / pen5ang) * 100 : 0,
  });
  out.push({
    uraian: 'TOTAL SERAPAN ANGGARAN', level: 0, afterTotal: true,
    sisa_bulan_lalu: serapanSisaLalu, anggaran_kas: serapanAngkas, realisasi: serapanReal,
    sisa_sd: serapanSisaSD,
    persen: serapanAngkas !== 0 ? (serapanReal / serapanAngkas) * 100 : 0,
  });
  return out;
}


function buildKasTahunanHTML() {
  const pl = kasTahunanStateCache.periode_label || '—';
  const fromBulan = kasTahunanStateCache.from_bulan;
  const toBulan = kasTahunanStateCache.to_bulan;
  const periodRange = kasTahunanPeriodRangeLabel(fromBulan, toBulan);
  const pengecualianRows = buildKasPengecualianRowsRange(fromBulan, toBulan, kasTahunanReportCache, kasTahunanStateCache, kasTahunanStateCache.monthly_reports);
  const tglCetak = formatKasTahunanTglCetak();
  const headOpts = { periodMode: true };
  const titleOpts = { metaKey: 'PERIODE', periodRange };

  const page1 = `<div class="kp-page kp-page-1">
  <div class="kp-page-hdr"></div>
  <div class="kp-page-body">
  <div class="kp-report-main">
  ${kasTitleBlockHTML(pl, titleOpts)}
  <div class="kp-table-wrap">
  <table class="kp-table">
    ${kasTableHeadHTML(pl, headOpts)}
    <tbody>${kasRowsToHTML(kasTahunanReportCache)}</tbody>
  </table>
  </div>
  ${kasRekonBlockHTML(kasTahunanRekonValues())}
  </div>
  </div>
  <div class="kp-page-ftr"></div>
  </div>`;

  const page2 = `<div class="kp-page kp-page-2">
  <div class="kp-page-hdr"></div>
  <div class="kp-page-body">
  <div class="kp-pen-content">
  <div class="kp-table-wrap">
  <table class="kp-table pengecualian-table">
    ${kasTableHeadHTML(pl, { pengecualian: true, periodMode: true })}
    <tbody>${kasRowsToHTML(pengecualianRows, { pengecualian: true })}</tbody>
  </table>
  </div>
  <div class="kp-ttd-row">
  <div class="kp-ttd-single">
    <div>${tglCetak}</div>
    <div>PENGGUNA ANGGARAN</div>
    <div class="kp-ttd-space"></div>
    <div class="kp-ttd-name">Hendri Arulan, S.Pd., M.M</div>
    <div>NIP. 19670719 199103 1 009</div>
  </div>
  </div>
  </div>
  </div>
  <div class="kp-page-ftr"></div>
  </div>`;

  return page1 + page2;
}


function buildKodeMapControl(catalogId, presetVal) {
  const opts = kodeMapOptionsForCatalog(catalogId);
  if (!opts) {
    return `<input type="text" class="form-control form-control-sm potongan-kodemap" placeholder="Kode MAP/KAP (manual)" value="${presetVal || defaultKapForCatalog(catalogId) || ''}" />`;
  }
  const def = presetVal || defaultKapForCatalog(catalogId);
  let html = '<select class="form-select form-select-sm potongan-kodemap"><option value="">— Pilih Kode MAP —</option>';
  if (def && !opts.some(o => o.value === def)) html += `<option value="${def}" selected>${def}</option>`;
  opts.forEach(o => { html += `<option value="${o.value}"${o.value === def ? ' selected' : ''}>${o.label}</option>`; });
  html += '</select>';
  return html;
}


async function buildKwitansiCaptureNode() {
  const source = syncKwitansiBeforeExport();
  if (!source) throw new Error('Data kwitansi tidak ditemukan.');
  const host = document.getElementById('kw-capture-host');
  host.innerHTML = '';
  const clone = source.cloneNode(true);
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';
  clone.querySelectorAll('.kw-scale-box').forEach(el => {
    el.style.transform = 'none';
    el.style.zoom = '1';
  });
  host.appendChild(clone);
  fitKwitansiSheet(clone);
  clone.querySelectorAll('img').forEach(img => {
    const src = img.getAttribute('src');
    if (src) img.src = new URL(src, window.location.origin).href;
  });
  await ensureKwitansiImagesLoaded(clone);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  return clone;
}


function buildMasaControl(presetVal) {
  const def = presetVal || currentMasaFromForm();
  let html = '<select class="form-select form-select-sm potongan-masa"><option value="">— Pilih Masa —</option>';
  if (def && !MASA_PAJAK_OPTIONS.includes(def)) html += `<option value="${def}" selected>${def}</option>`;
  MASA_PAJAK_OPTIONS.forEach(m => { html += `<option value="${m}"${m === def ? ' selected' : ''}>${m}</option>`; });
  html += '</select>';
  return html;
}


async function buildNp2dCaptureNode() {
  const source = getNp2dPrintElement();
  if (!source) throw new Error('Data NP2D tidak ditemukan.');
  fitNp2dSheet(source);
  const host = document.getElementById('kw-capture-host');
  host.innerHTML = '';
  const clone = source.cloneNode(true);
  clone.style.transform = 'none';
  clone.style.boxShadow = 'none';
  clone.querySelectorAll('.kw-scale-box').forEach(el => { el.style.transform = 'none'; el.style.zoom = '1'; });
  host.appendChild(clone);
  fitNp2dSheet(clone);
  clone.querySelectorAll('img').forEach(img => {
    const src = img.getAttribute('src');
    if (src) img.src = new URL(src, window.location.origin).href;
  });
  await ensureKwitansiImagesLoaded(clone);
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  return clone;
}


function buildPortalPptkAssignmentMaps(rows) {
  const byPortal = new Map();
  for (const row of rows) {
    const portalId = row.portal_id || 'sekretariat';
    if (!byPortal.has(portalId)) byPortal.set(portalId, []);
    byPortal.get(portalId).push(row.pptk);
  }
  const result = new Map();
  for (const [portalId, names] of byPortal) {
    result.set(portalId, {
      runnerSet: getPptkRunnerSetForPortal(portalId),
      map: buildUniqueRunnerAssignments(names, portalId),
    });
  }
  return result;
}


function buildPotonganSelectOptions(selectedId) {
  const groups = {};
  PAJAK_POTONGAN_CATALOG.forEach(c => {
    if (!groups[c.group]) groups[c.group] = [];
    groups[c.group].push(c);
  });
  let html = '<option value="">— Pilih Jenis —</option>';
  Object.entries(groups).forEach(([group, items]) => {
    html += `<optgroup label="${group}">`;
    items.forEach(c => {
      html += `<option value="${c.id}"${selectedId === c.id ? ' selected' : ''}>${c.label}</option>`;
    });
    html += '</optgroup>';
  });
  return html;
}


async function buildRealisasiCapturePages(rows) {
  fillRealisasiPrint(rows);
  const sourcePages = [...document.querySelectorAll('#realisasi-print .rls-page')];
  if (!sourcePages.length) throw new Error('Template realisasi tidak ditemukan.');
  const host = document.getElementById('rls-capture-host');
  if (!host) throw new Error('Capture host realisasi tidak ditemukan.');
  host.innerHTML = '';
  const clones = sourcePages.map(page => {
    const clone = page.cloneNode(true);
    clone.style.display = 'flex';
    clone.style.visibility = 'visible';
    clone.style.background = '#fff';
    clone.style.color = '#111';
    clone.style.width = RLS_A4_LANDSCAPE_W_MM + 'mm';
    clone.style.minHeight = RLS_A4_LANDSCAPE_H_MM + 'mm';
    clone.style.maxHeight = RLS_A4_LANDSCAPE_H_MM + 'mm';
    clone.style.boxShadow = 'none';
    host.appendChild(clone);
    return clone;
  });
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  return clones;
}


function buildRealisasiFilterBlock(meta) {
  return `<div class="rls-filter-line">
    <div>Sub Kegiatan: ${escapeHtmlRegister(meta.f.sub_kegiatan || 'Semua')} · Kode Rekening: ${escapeHtmlRegister(meta.f.kode_rekening || 'Semua')}</div>
    <div>Periode: ${escapeHtmlRegister(meta.periode)} · PPTK: ${escapeHtmlRegister(meta.f.pptk || 'Semua')}</div>
  </div>`;
}


function buildRealisasiPageHeader(meta, pageNum, totalPages, isFirstPage) {
  if (isFirstPage) {
    return `${buildRealisasiTitleBlock(meta)}${buildRealisasiFilterBlock(meta)}
      <div class="rls-meta"><div>Dicetak: ${escapeHtmlRegister(meta.tanggal)} · Hal. ${pageNum} / ${totalPages}</div></div>`;
  }
  return `<div class="rls-meta rls-meta-cont"><div>${escapeHtmlRegister(meta.portalTitle)} · Laporan Realisasi · Hal. ${pageNum} / ${totalPages}</div></div>`;
}


function buildRealisasiPagesHtml(rows) {
  const meta = getRealisasiPrintMeta();
  const chunks = paginateRealisasiRows(rows);
  const totalPages = chunks.length;
  const tfootHtml = buildRealisasiTableFootHtml(rows);
  let startIndex = 0;

  return chunks.map((chunk, idx) => {
    const pageNum = idx + 1;
    const isFirstPage = pageNum === 1;
    const isLast = pageNum === totalPages;
    const tbody = buildRealisasiTableBodyHtml(chunk, startIndex);
    startIndex += chunk.length;
    const tfoot = isLast ? `<tfoot>${tfootHtml}</tfoot>` : '';
    const signature = isLast ? buildRealisasiSignatureHtml() : '';
    return `<div class="rls-page">
      <div class="rls-page-inner">
        ${buildRealisasiPageHeader(meta, pageNum, totalPages, isFirstPage)}
        <table class="rls-table">${getRealisasiTheadHtml()}<tbody>${tbody}</tbody>${tfoot}</table>
        ${signature}
      </div>
    </div>`;
  }).join('');
}


function buildRealisasiPayload() {
  recalcKasAllTables();
  const map = {};
  document.querySelectorAll('.kas-realisasi-main-input, .kas-realisasi-pen-input').forEach(inp => {
    map[inp.dataset.kode] = parseKasNumber(inp.value);
  });
  Object.keys(KAS_MAIN_CHILDREN).forEach(parent => {
    map[parent] = kasSumChildRealisasi(map, KAS_MAIN_CHILDREN[parent]);
  });
  return map;
}


function buildRealisasiQuery(extra = {}) {
  const p = { ...getRealisasiFilterParams(), ...extra };
  const q = new URLSearchParams();
  Object.entries(p).forEach(([k, v]) => { if (v !== '' && v != null) q.set(k, v); });
  return q.toString();
}


function buildRealisasiRowHtml(r, rowNo) {
  return `<tr>
    <td class="rls-c">${rowNo}</td>
    <td>${escapeHtmlRegister(r.sub_kegiatan)}</td>
    <td class="rls-c"><code>${escapeHtmlRegister(r.kode_rekening)}</code></td>
    <td>${escapeHtmlRegister(r.uraian_rekening)}</td>
    <td>${escapeHtmlRegister(r.pptk)}</td>
    <td class="rls-num">${formatRupiah(r.anggaran)}</td>
    <td class="rls-num">${formatRupiah(r.realisasi)}</td>
    <td class="rls-num">${formatRupiah(r.sisa)}</td>
    <td class="rls-c">${(r.pct || 0).toFixed(1)}%</td>
  </tr>`;
}


function buildRealisasiSignatureHtml() {
  syncPortalPejabat();
  const cfg = getPortalAppConfig();
  return `<div class="rls-ttd">
    <div class="rls-ttd-box">
      <div>${escapeHtmlRegister(cfg.paLabel)},</div>
      <div class="rls-ttd-space"></div>
      <div><strong>${escapeHtmlRegister(DB.pa?.nama || '—')}</strong></div>
      <div style="font-size:7px">${escapeHtmlRegister(DB.pa?.nip || '—')}</div>
    </div>
    <div class="rls-ttd-box">
      <div>${escapeHtmlRegister(cfg.bendaharaLabel)},</div>
      <div class="rls-ttd-space"></div>
      <div><strong>${escapeHtmlRegister(DB.bendahara?.nama || '—')}</strong></div>
      <div style="font-size:7px">${escapeHtmlRegister(DB.bendahara?.nip || '—')}</div>
    </div>
  </div>`;
}


function buildRealisasiTableBodyHtml(rows, startIndex = 0) {
  return rows.map((r, i) => buildRealisasiRowHtml(r, startIndex + i + 1)).join('');
}


function buildRealisasiTableFootHtml(rows) {
  if (!rows.length) return '';
  let totAng = 0, totReal = 0, totSisa = 0;
  rows.forEach(r => { totAng += r.anggaran; totReal += r.realisasi; totSisa += r.sisa; });
  const totPct = totAng ? ((totReal / totAng) * 100).toFixed(1) : '0.0';
  return `<tr>
    <td colspan="5" class="rls-foot-label"><strong>JUMLAH</strong></td>
    <td class="rls-num"><strong>${formatRupiah(totAng)}</strong></td>
    <td class="rls-num"><strong>${formatRupiah(totReal)}</strong></td>
    <td class="rls-num"><strong>${formatRupiah(totSisa)}</strong></td>
    <td class="rls-c"><strong>${totPct}%</strong></td>
  </tr>`;
}


function buildRealisasiTitleBlock(meta) {
  return `<div class="rls-doc-title">
    <h4>${escapeHtmlRegister(meta.portalTitle)}</h4>
    <p class="rls-doc-subtitle">LAPORAN REALISASI ANGGARAN</p>
    <p class="rls-doc-meta">PEMERINTAH KOTA BATAM — DINAS PENDIDIKAN · TA ${escapeHtmlRegister(String(meta.tahun))}</p>
  </div>`;
}


async function buildRegisterCapturePages() {
  fillRegisterPrint();
  const sourcePages = [...document.querySelectorAll('#register-print .rg-page')];
  if (!sourcePages.length) throw new Error('Template register tidak ditemukan.');
  const host = document.getElementById('rg-capture-host');
  if (!host) throw new Error('Capture host register tidak ditemukan.');
  host.innerHTML = '';
  const clones = sourcePages.map(page => {
    const clone = page.cloneNode(true);
    clone.style.display = 'flex';
    clone.style.visibility = 'visible';
    clone.style.background = '#fff';
    clone.style.color = '#111';
    clone.style.width = RG_A4_LANDSCAPE_W_MM + 'mm';
    clone.style.minHeight = RG_A4_LANDSCAPE_H_MM + 'mm';
    clone.style.maxHeight = RG_A4_LANDSCAPE_H_MM + 'mm';
    clone.style.boxShadow = 'none';
    host.appendChild(clone);
    return clone;
  });
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  return clones;
}


function buildRegisterFilterLabel() {
  const parts = [];
  const dariTgl = document.getElementById('reg-filter-dari-tgl')?.value;
  const sampaiTgl = document.getElementById('reg-filter-sampai-tgl')?.value;
  const kegiatan = document.getElementById('reg-filter-kegiatan')?.value;
  const sub = document.getElementById('reg-filter-sub')?.value;
  const pekerjaan = document.getElementById('reg-filter-pekerjaan')?.value;
  if (dariTgl && sampaiTgl) {
    if (dariTgl === sampaiTgl) parts.push('Tanggal ' + formatTanggalShort(dariTgl));
    else parts.push('Periode ' + formatTanggalShort(dariTgl) + ' – ' + formatTanggalShort(sampaiTgl));
  } else if (dariTgl) {
    parts.push('Dari ' + formatTanggalShort(dariTgl));
  } else if (sampaiTgl) {
    parts.push('Sampai ' + formatTanggalShort(sampaiTgl));
  }
  if (kegiatan) parts.push('Kegiatan: ' + kegiatan);
  if (sub) parts.push('Sub: ' + sub);
  if (pekerjaan) parts.push('Pekerjaan: ' + pekerjaan);
  return parts.length ? parts.join(' · ') : 'Semua data';
}


function buildRegisterPageHeader(tanggal, pageNum, totalPages, isFirstPage) {
  if (isFirstPage) {
    return `${buildRegisterTitleBlock()}<div class="rg-meta"><div>Dicetak: ${escapeHtmlRegister(tanggal)} · Hal. ${pageNum} / ${totalPages}</div></div>`;
  }
  const periode = buildRegisterPeriodDisplayLabel();
  return `<div class="rg-meta rg-meta-cont"><div>Register Pengeluaran · ${escapeHtmlRegister(periode)} · Hal. ${pageNum} / ${totalPages}</div></div>`;
}


function buildRegisterPagesHtml(rows) {
  const tanggal = getRegisterDicetakDate();
  const chunks = paginateRegisterRows(rows);
  const totalPages = chunks.length;
  const tfootHtml = buildRegisterTableFootHtml(rows);

  return chunks.map((chunk, idx) => {
    const pageNum = idx + 1;
    const isFirstPage = pageNum === 1;
    const isLast = pageNum === totalPages;
    const tbody = buildRegisterTableBodyHtml(chunk);
    const tfoot = isLast ? `<tfoot>${tfootHtml}</tfoot>` : '';
    const signature = isLast ? buildRegisterSignatureHtml() : '';
    return `<div class="rg-page">
      <div class="rg-page-inner">
        ${buildRegisterPageHeader(tanggal, pageNum, totalPages, isFirstPage)}
        <table class="rg-table">${getRegisterTheadHtml()}<tbody>${tbody}</tbody>${tfoot}</table>
        ${signature}
      </div>
    </div>`;
  }).join('');
}


function buildRegisterPeriodDisplayLabel() {
  const dariTgl = document.getElementById('reg-filter-dari-tgl')?.value;
  const sampaiTgl = document.getElementById('reg-filter-sampai-tgl')?.value;
  if (dariTgl && sampaiTgl) {
    if (dariTgl === sampaiTgl) return formatTanggalShort(dariTgl);
    return formatTanggalShort(dariTgl) + ' s/d ' + formatTanggalShort(sampaiTgl);
  }
  if (dariTgl) return 'Dari ' + formatTanggalShort(dariTgl);
  if (sampaiTgl) return 'Sampai ' + formatTanggalShort(sampaiTgl);
  return 'Semua Periode';
}


function buildRegisterSignatureHtml() {
  syncPortalPejabat();
  const cfg = getPortalAppConfig();
  return `
    <div class="rg-ttd">
      <div class="rg-ttd-box">
        <div>${escapeHtmlRegister(cfg.paLabel)},</div>
        <div class="rg-ttd-space"></div>
        <div><strong>${escapeHtmlRegister(DB.pa?.nama || '—')}</strong></div>
        <div style="font-size:8px">${escapeHtmlRegister(DB.pa?.nip || '—')}</div>
      </div>
      <div class="rg-ttd-box">
        <div>${escapeHtmlRegister(cfg.bendaharaLabel)},</div>
        <div class="rg-ttd-space"></div>
        <div><strong>${escapeHtmlRegister(DB.bendahara?.nama || '—')}</strong></div>
        <div style="font-size:8px">${escapeHtmlRegister(DB.bendahara?.nip || '—')}</div>
      </div>
    </div>`;
}


function escapeHtmlRegister(s) {
  return String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

const RG_REGISTER_COLS = 12;

function buildRegisterRowHtml(t) {
  const pot = trxPotonganTotal(t);
  const netto = trxNetto(t);
  return `<tr>
    <td>${escapeHtmlRegister(t.no_bpk || '—')}</td>
    <td class="rg-c">${escapeHtmlRegister(formatTanggalShort(t.tanggal))}</td>
    <td>${escapeHtmlRegister(t.kegiatan || '—')}</td>
    <td>${escapeHtmlRegister(t.sub_kegiatan || '—')}</td>
    <td class="rg-c">${escapeHtmlRegister(t.kode_rekening || '—')}</td>
    <td>${escapeHtmlRegister(t.pekerjaan || '—')}</td>
    <td>${escapeHtmlRegister(t.uraian || '—')}</td>
    <td>${escapeHtmlRegister(t.penerima || '—')}</td>
    <td>${escapeHtmlRegister(trxJenisPotonganLabel(t))}</td>
    <td class="rg-num">${formatRupiah(t.nilai || 0)}</td>
    <td class="rg-num">${formatRupiah(pot)}</td>
    <td class="rg-num">${formatRupiah(netto)}</td>
  </tr>`;
}


function buildRegisterTableBodyHtml(rows) {
  if (!rows.length) {
    return `<tr><td colspan="${RG_REGISTER_COLS}" style="text-align:center;padding:12px">Tidak ada transaksi untuk filter ini.</td></tr>`;
  }
  return rows.map(buildRegisterRowHtml).join('');
}


function buildRegisterTableFootHtml(rows) {
  if (!rows.length) return '';
  const { totBruto, totPot, totNetto } = computeRegisterTotals(rows);
  return `<tr>
    <td colspan="8" style="text-align:right"><strong>JUMLAH</strong></td>
    <td></td>
    <td class="rg-num"><strong>${formatRupiah(totBruto)}</strong></td>
    <td class="rg-num"><strong>${formatRupiah(totPot)}</strong></td>
    <td class="rg-num"><strong>${formatRupiah(totNetto)}</strong></td>
  </tr>`;
}


function buildRegisterTitleBlock() {
  const tahun = DB.tahun || 2026;
  const periode = buildRegisterPeriodDisplayLabel();
  return `<div class="rg-doc-title"><h4>Register Pengeluaran</h4><p class="rg-doc-period">${escapeHtmlRegister(periode)}</p><p class="rg-doc-tahun">Tahun Anggaran ${escapeHtmlRegister(String(tahun))}</p></div>`;
}


function buildUniqueRunnerAssignments(pptkNames, portalId) {
  const names = [...new Set(pptkNames.filter(Boolean))].sort((a, b) =>
    a.localeCompare(b, 'id', { sensitivity: 'base' })
  );
  const taken = new Set();
  const map = new Map();
  const runnerSet = getPptkRunnerSetForPortal(portalId || selectedPortalApp);
  const n = runnerSet.chars.length;
  for (const name of names) {
    let idx = pptkRunnerHash(name) % n;
    let attempts = 0;
    while (taken.has(idx) && attempts < n) {
      idx = (idx + 1) % n;
      attempts++;
    }
    if (!taken.has(idx)) {
      taken.add(idx);
      map.set(name, idx);
    } else {
      map.set(name, -1);
    }
  }
  return map;
}


function calcNettoFromPotongan(dpp, items) {
  const { ppn, pph, pot } = splitPotonganTotals(items);
  return Math.max(0, dpp - ppn - pph - pot);
}


function calcPotonganNilai(dpp, catalogItem, tarifOverride, opts) {
  if (!catalogItem || catalogItem.base === 'manual') return null;
  const tarif = tarifOverride != null ? tarifOverride : catalogItem.tarif;
  if (tarif == null) return null;
  const ppnTotal = (opts && opts.ppnTotal) || 0;
  if (catalogItem.base === 'dpp') {
    return Math.round(dpp * tarif / (1 + tarif));
  }
  const pphBase = ppnTotal > 0 ? Math.max(0, dpp - ppnTotal) : dpp;
  return Math.round(pphBase * tarif);
}


function cetakKwitansi(id) {
  syncPortalPejabat();
  applyKwitansiTerimaDari(getPortalAppConfig());
  const t = allTransactions.find(x => x.id === id);
  if (!t) return;
  if (!trxIsApproved(t)) {
    alert('Kwitansi hanya dapat dicetak untuk transaksi yang sudah disetujui Admin.');
    return;
  }

  const pptkNip = t.pptk_nip || dbPPTKNip(t.pptk) || '—';
  const tgl = formatTanggalShort(t.tanggal);
  const yaitu = t.uraian || t.pekerjaan || '—';
  const pej = pejabatFromTransaction(t);

  document.getElementById('kw-tahun').textContent = DB.tahun || 2026;
  document.getElementById('kw-nobpk').textContent = t.no_bpk || '—';
  document.getElementById('kw-koderek').textContent = t.kode_rekening || '—';
  document.getElementById('kw-kegiatan').textContent = t.kegiatan || '—';
  document.getElementById('kw-pekerjaan').textContent = t.pekerjaan || '—';
  document.getElementById('kw-subkegiatan').textContent = t.sub_kegiatan || '—';
  document.getElementById('kw-nilai-num').textContent = formatKwitansiAmount(t.nilai);
  renderKwitansiPotongan(t);
  const penerima = trxPenerimaNama(t);
  document.getElementById('kw-penerima').innerHTML = penerima ? '<strong>' + escHtml(penerima) + '</strong>' : '';
  document.getElementById('kw-yaitu').textContent = yaitu;
  document.getElementById('kw-penerima-ttd').textContent = penerima;
  document.getElementById('kw-penerima-nip').innerHTML = '&nbsp;';
  document.getElementById('kw-bayar-tgl').textContent = tgl;
  document.getElementById('kw-pptk-subkeg').textContent = t.sub_kegiatan || '—';
  document.getElementById('kw-pptk-nama').textContent = t.pptk || '—';
  document.getElementById('kw-pptk-nip').textContent = pptkNip !== '—'
    ? (String(pptkNip).startsWith('NIP') ? pptkNip : 'NIP. ' + pptkNip)
    : '—';
  document.getElementById('kw-pa-nama').textContent = pej.pa.nama;
  document.getElementById('kw-pa-nip').textContent = pej.pa.nip;
  document.getElementById('kw-bend-nama').textContent = pej.bendahara.nama;
  document.getElementById('kw-bend-nip').textContent = pej.bendahara.nip;

  const tb = terbilang(Math.round(t.nilai || 0));
  document.getElementById('kw-terbilang').textContent = capitalizeTerbilang(tb) + ' Rupiah';

  const bpkSlug = (t.no_bpk || 'BPK-' + t.id).replace(/[\\/:*?"<>|]/g, '_');
  const penerimaSlug = (trxPenerimaNama(t) || 'TanpaPenerima').replace(/[\\/:*?"<>|]/g, '_').slice(0, 40);
  kwitansiFilenameBase = `Kwitansi_${bpkSlug}_${penerimaSlug}`;

  const sheet = document.querySelector('#kwitansi-print .kw-a4-sheet');
  fitKwitansiSheet(sheet);
  document.getElementById('kwitansi-preview').innerHTML = sheet.outerHTML;
  fitKwitansiSheet(document.querySelector('#kwitansi-preview .kw-a4-sheet'));
  new bootstrap.Modal(document.getElementById('modalKwitansi')).show();
}


function cetakNP2D(id) {
  syncPortalPejabat();
  const t = allTransactions.find(x => x.id === id);
  if (!t) return;
  if (!trxIsApproved(t)) {
    alert('NP2D hanya dapat dicetak untuk transaksi yang sudah disetujui Admin.');
    return;
  }
  const cfg = getPortalAppConfig();
  const items = getPotonganItemsFromTransaction(t);
  const pajakItems = items.filter(i => i.kategori === 'pajak');
  const potItems = items.filter(i => i.kategori === 'potongan');
  const { ppn, pph, pot, totalPajak } = splitPotonganTotals(items);
  const totalPajakLegacy = totalPajak || (t.pajak || 0);
  const totalPot = pot || (t.nilai_potongan || 0);
  const bruto = t.nilai || 0;
  const netto = items.length ? calcNettoFromPotongan(bruto, items) : Math.max(0, bruto - totalPajakLegacy - totalPot);
  const tahun = DB.tahun || 2026;
  const keperluan = t.uraian || t.pekerjaan || '—';
  let pptkNip = t.pptk_nip || dbPPTKNip(t.pptk) || '';
  if (pptkNip && !String(pptkNip).startsWith('NIP')) pptkNip = 'NIP. ' + pptkNip;

  npSetTxt('np-nomor', t.no_np2d);
  npSetTxt('np-dari', t.pptk);
  npSetTxt('np-tahun', tahun);
  npSetTxt('np-kegiatan', [t.kegiatan, t.sub_kegiatan].filter(Boolean).join(' , '));
  npSetTxt('np-kepada', `${cfg.bendaharaLabel} ${pejabatFromTransaction(t).bendahara.nama || ''}`.trim() + ' — Dinas Pendidikan Kota Batam');
  npSetTxt('np-total-num', formatKwitansiAmount(bruto));
  npSetTxt('np-terbilang', capitalizeTerbilang(terbilang(Math.round(bruto))));
  npSetTxt('np-keperluan', keperluan);
  npSetOptional('np-penerima', trxPenerimaNama(t));
  npSetOptional('np-nama-rekening', t.nama_rekening);
  npSetTxt('np-no-rekening', t.no_rekening);
  npSetTxt('np-bank', t.bank);
  npSetTxt('np-koderek', t.kode_rekening);
  npSetTxt('np-nokwitansi', t.no_bpk);
  npSetTxt('np-uraian', keperluan);
  npSetTxt('np-netto', formatKwitansiAmount(netto));
  npSetTxt('np-jumlah1', formatKwitansiAmount(netto));

  const sec2 = document.getElementById('np-sec2');
  const sec3 = document.getElementById('np-sec3');
  const hasPajak = pajakItems.length > 0 && totalPajakLegacy > 0;
  const potonganRows = potItems.length
    ? potItems.filter(it => (it.nilai || 0) > 0 || it.jenis)
    : (totalPot > 0 ? [{ jenis: t.jenis_potongan || 'Potongan Lainnya', nilai: totalPot }] : []);
  const hasPotongan = potonganRows.some(it => (it.nilai || 0) > 0);
  let sectionNo = 1;

  if (hasPajak) {
    sectionNo++;
    const secPajak = sectionNo;
    sec2.style.display = '';
    npSetTxt('np-sec2-title', `${npRomanSection(secPajak)}. Kepada : KAS Negara`);
    npSetTxt('np-npwp', t.npwp || '-');
    npSetOptional('np-nama-wp', t.nama_wp);
    document.getElementById('np-pajak-rows').innerHTML = pajakItems.map((it, i) => {
      const artikel = taxArticleLabel(it);
      const uraianPajak = artikel ? `${artikel} - ${keperluan}` : keperluan;
      return `<tr>`
        + `<td class="np-c">${i + 1}</td>`
        + `<td class="np-c">${it.kode_map || '-'}</td>`
        + `<td class="np-c">${it.masa_pajak || '-'}</td>`
        + `<td class="np-c">${tahun}</td>`
        + `<td>${it.id_billing || '-'}</td>`
        + `<td>${it.jenis || '-'}</td>`
        + `<td>${uraianPajak}</td>`
        + `<td class="np-amt">${formatKwitansiAmount(it.nilai || 0)}</td>`
        + `</tr>`;
    }).join('');
    npSetTxt('np-jumlah2-lbl', `Jumlah ${npRomanSection(secPajak)}`);
    npSetTxt('np-jumlah2', formatKwitansiAmount(totalPajakLegacy));
  } else {
    sec2.style.display = 'none';
  }

  if (hasPotongan) {
    sectionNo++;
    const secPot = sectionNo;
    sec3.style.display = '';
    npSetTxt('np-sec3-title', `${npRomanSection(secPot)}. Potongan Lainnya`);
    document.getElementById('np-potongan-rows').innerHTML = potonganRows
      .filter(it => (it.nilai || 0) > 0)
      .map((it, i) => `<tr>`
        + `<td class="np-c">${i + 1}</td>`
        + `<td>${escHtml(it.jenis || '—')}</td>`
        + `<td>${escHtml(npPotonganUraian(it, keperluan))}</td>`
        + `<td class="np-amt">${formatKwitansiAmount(it.nilai || 0)}</td>`
        + `</tr>`)
      .join('');
    npSetTxt('np-jumlah3-lbl', `Jumlah ${npRomanSection(secPot)}`);
    npSetTxt('np-jumlah3', formatKwitansiAmount(totalPot));
  } else {
    sec3.style.display = 'none';
    document.getElementById('np-potongan-rows').innerHTML = '';
  }

  npSetTxt('np-pa-role', cfg.paLabel);
  const pej = pejabatFromTransaction(t);
  npSetTxt('np-pa-nama', pej.pa.nama);
  npSetTxt('np-pa-nip', pej.pa.nip);
  npSetTxt('np-tgl', formatTanggalShort(t.tanggal));
  npSetTxt('np-pptk-nama', t.pptk);
  npSetTxt('np-pptk-nip', pptkNip || '—');

  const slug = (t.no_np2d || ('NP2D-' + t.id)).replace(/[\\/:*?"<>|]/g, '_');
  const penerimaSlug = (trxPenerimaNama(t) || 'TanpaPenerima').replace(/[\\/:*?"<>|]/g, '_').slice(0, 40);
  np2dFilenameBase = `NP2D_${slug}_${penerimaSlug}`;

  const sheet = document.querySelector('#np2d-print .kw-a4-sheet');
  document.getElementById('np2d-preview').innerHTML = `<div class="np2d-preview-frame">${sheet.outerHTML}</div>`;
  fitNp2dPreviewView();
  fitNp2dSheet(sheet);
  const modalEl = document.getElementById('modalNP2D');
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  modalEl.addEventListener('shown.bs.modal', fitNp2dPreviewView, { once: true });
  modal.show();
}


function cetakRegisterPDF() {
  const rows = registerRowsCache.length ? registerRowsCache : getRegisterFilteredTransactions();
  if (!rows.length) { alert('Tidak ada data register untuk filter ini.'); return; }
  fillRegisterPrint();
  let styleEl = document.getElementById('register-print-page-style');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'register-print-page-style';
    styleEl.textContent = '@media print { @page { size: A4 landscape; margin: 5mm; } }';
    document.head.appendChild(styleEl);
  }
  openPrintPreview('register-printing', fillRegisterPrint);
}


function classifyGajiRakCategory(kode, nama) {
  const k = String(kode || '').trim();
  const n = String(nama || '').toUpperCase();
  if (!k.startsWith('5.1.01.')) return '';
  if (k.startsWith('5.1.01.02.006')) {
    const jenis = gajiRekJenis(nama, kode);
    if (n.includes('TPG') || n.includes('TUNJANGAN PROFESI')) {
      return jenis === 'pppk' ? 'tpg_pppk' : 'tpg_pns';
    }
    if (n.includes('TAMSIL')) {
      return jenis === 'pppk' ? 'tamsil_pppk' : 'tamsil_pns';
    }
    return '';
  }
  if (k.startsWith('5.1.01.02.')) {
    if (n.includes('PPPK')) return 'tpp_pppk';
    if (n.includes('PNS')) return 'tpp_pns';
    return '';
  }
  if (n.includes('PPPK')) return 'gaji_pppk';
  if (n.includes('PNS')) return 'gaji_pns';
  return '';
}


function classifyGajiRekMeta(kode, nama) {
  const k = String(kode || '');
  const n = String(nama || '').toUpperCase();
  const jenis = gajiRekJenis(nama, kode);
  const isPot = k.includes('.007.') || k.includes('.009.') || k.includes('.010.') || k.includes('.011.') || k.includes('.012.') ||
    n.includes('PPh') || n.includes('IURAN JAMINAN') || n.includes('IURAN SIMPANAN');
  if (isPot) {
    let grup = 'gaji';
    if (n.includes('TPP') || n.includes('TUNJANGAN PENGHASILAN')) grup = 'tpp';
    else if (n.includes('TAMSIL')) grup = 'tamsil';
    else if (n.includes('TPG') || n.includes('TUNJANGAN PROFESI')) grup = 'tpg';
    const isJaminanKes = n.includes('JAMINAN KESEHATAN') || n.includes('BPJS KESEHATAN') ||
      (n.includes('IURAN JAMINAN') && n.includes('KESEHATAN'));
    if ((grup === 'tpg' || grup === 'tamsil') && !isJaminanKes) {
      grup = n.includes('TPP') ? 'tpp' : 'gaji';
    }
    return { grup, jenis, potongan: true };
  }
  if (k.includes('5.1.01.02.006') || n.includes('TPG') || n.includes('TAMSIL')) {
    if (n.includes('TAMSIL')) return { grup: 'tamsil', jenis, potongan: false };
    return { grup: 'tpg', jenis, potongan: false };
  }
  if (k.startsWith('5.1.01.02.')) return { grup: 'tpp', jenis, potongan: false };
  return { grup: 'gaji', jenis, potongan: false };
}


function clearKwitansiCaptureNode() {
  const host = document.getElementById('kw-capture-host');
  if (host) host.innerHTML = '';
}


function clearPotonganFormRows() {
  potonganManualFlags = {};
  const wrap = document.getElementById('potongan-rows');
  if (wrap) wrap.innerHTML = '';
  updatePotonganSummaryDisplay();
  syncTaxFieldVisibility();
}


function clearRealisasiCaptureNode() {
  const host = document.getElementById('rls-capture-host');
  if (host) host.innerHTML = '';
}


function clearRegisterCaptureNode() {
  const host = document.getElementById('rg-capture-host');
  if (host) host.innerHTML = '';
}


function closeAllRlsComboMenus(exceptMenu) {
  document.querySelectorAll('.rls-combo-menu').forEach(menu => {
    if (menu === exceptMenu) return;
    menu.hidden = true;
    resetRlsComboMenu(menu);
  });
  if (!exceptMenu) setRlsFilterPanelOpen(false);
}


function closeRealisasiDrawer() {
  document.getElementById('rls-drawer')?.classList.remove('open');
  document.getElementById('rls-drawer-backdrop')?.classList.remove('open');
}


function closeRealisasiPdfPreview() {
  document.getElementById('rls-pdf-preview-backdrop')?.classList.remove('open');
  document.getElementById('rls-pdf-preview-modal')?.classList.remove('open');
  rlsPreviewZoomReset();
}


function colContainsAnggaran(header, ...needles) {
  for (let i = 0; i < header.length; i++) {
    const h = header[i];
    if (!h) continue;
    if (/SUB KEG|KODE REK|NIP|NO\.|NOMOR|TAHUN|BULAN|SIFAT|SKPD|OPD/i.test(h) && !/ANGGARAN|PAGU|JUMLAH|NILAI|TOTAL|BIAYA/i.test(h)) continue;
    for (const n of needles) {
      if (h.includes(String(n).toUpperCase())) return i;
    }
  }
  return -1;
}


function colExactAnggaran(header, ...names) {
  for (const n of names) {
    const i = header.indexOf(String(n).toUpperCase());
    if (i >= 0) return i;
  }
  return -1;
}


function collectPortalOperatorPerms() {
  const out = {};
  OPERATOR_PERM_DEFS.forEach(def => { out[def.key] = false; });
  document.querySelectorAll('#op-perm-checkboxes input[data-op-perm-key]').forEach(cb => {
    out[cb.getAttribute('data-op-perm-key')] = !!cb.checked;
  });
  return out;
}


function collectPotonganFromForm() {
  const items = [];
  document.querySelectorAll('#potongan-rows .potongan-row').forEach(row => {
    const catalogId = row.querySelector('.potongan-jenis').value;
    const catalog = getCatalogItem(catalogId);
    const isCustom = catalogId === 'custom-pajak' || catalogId === 'custom-potongan';
    const customJenis = row.querySelector('.potongan-jenis-custom')?.value?.trim();
    const jenis = isCustom ? customJenis : (catalog?.label || customJenis || '');
    const nilai = parseFloat(row.querySelector('.potongan-nilai').value) || 0;
    const tarif = parseTarifInput(row.querySelector('.potongan-tarif').value) || 0;
    const kategori = row.querySelector('.potongan-kategori').value || 'pajak';
    if (!catalogId && !jenis && !nilai) return;
    const item = { jenis, tarif, nilai, kategori };
    if (kategori === 'pajak') {
      const kodeMap = row.querySelector('.potongan-kodemap')?.value?.trim() || '';
      const masa = row.querySelector('.potongan-masa')?.value?.trim() || '';
      const idBilling = row.querySelector('.potongan-idbilling')?.value?.trim() || '';
      if (kodeMap) item.kode_map = kodeMap;
      if (masa) item.masa_pajak = masa;
      if (idBilling) item.id_billing = idBilling;
    }
    items.push(item);
  });
  return items;
}


function computeRegisterTotals(rows) {
  let totBruto = 0, totPot = 0, totNetto = 0;
  rows.forEach(t => {
    totBruto += t.nilai || 0;
    totPot += trxPotonganTotal(t);
    totNetto += trxNetto(t);
  });
  return { totBruto, totPot, totNetto };
}


function confirmHapus(id) {
  deleteId = id;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('modalHapus')).show();
}


function confirmHapusSemua() {
  if (!canDo('delete_all')) { alert('Anda tidak memiliki hak untuk menghapus semua transaksi.'); return; }
  const n = allTransactions.length;
  if (!n) { alert('Tidak ada transaksi untuk dihapus.'); return; }
  document.getElementById('hapus-semua-count').textContent = n;
  const inp = document.getElementById('hapus-semua-confirm-input');
  const btn = document.getElementById('btn-confirm-hapus-semua');
  if (inp) inp.value = '';
  if (btn) btn.disabled = true;
  bootstrap.Modal.getOrCreateInstance(document.getElementById('modalHapusSemua')).show();
  setTimeout(() => inp?.focus(), 300);
}


function confirmHapusTerpilih() {
  const ids = Array.from(selectedTrxIds);
  if (!ids.length) { alert('Pilih dulu transaksi yang ingin dihapus (centang kotak di kolom kiri).'); return; }
  if (!confirm(`Hapus ${ids.length} transaksi terpilih? Tindakan ini tidak dapat dibatalkan.`)) return;
  doHapusTerpilih(ids);
}


function cropCanvasToA4(source) {
  const ratio = KW_A4_H_MM / KW_A4_W_MM;
  const outW = source.width;
  const outH = Math.round(outW * ratio);
  const cropH = Math.min(source.height, outH);
  const out = document.createElement('canvas');
  out.width = outW;
  out.height = outH;
  const ctx = out.getContext('2d');
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, outW, outH);
  ctx.drawImage(source, 0, 0, outW, cropH, 0, 0, outW, outH);
  return out;
}


function currentMasaFromForm() {
  const tgl = document.getElementById('f-tanggal')?.value;
  if (!tgl) return '';
  const mi = parseInt(tgl.split('-')[1], 10) - 1;
  return MASA_PAJAK_OPTIONS[mi] || '';
}


function dataUrlToBytes(dataUrl) {
  const b64 = dataUrl.split(',')[1];
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}


function defaultKapForCatalog(catalogId) {
  const c = getCatalogItem(catalogId);
  return c?.kap || KODE_MAP_DEFAULT_BY_ID[catalogId] || '';
}


function defaultKasTahunanJenis() {
  const m = new Date().getMonth();
  if (m <= 5) return 'sem1';
  return 'sem2';
}


function defaultKasTahunanPeriode() {
  const m = new Date().getMonth();
  if (m <= 2) return 'tw1';
  if (m <= 5) return 'tw2';
  if (m <= 8) return 'tw3';
  return 'tw4';
}


async function deletePortalOperator(id) {
  if (!isAdmin()) return;
  const op = portalOperatorsCache.find(x => x.id === id);
  if (!op) return;
  if (!confirm(`Hapus operator "${op.username}"? Akun ini tidak bisa login lagi.`)) return;
  try {
    const res = await apiFetch(API + '/operators/' + encodeURIComponent(id), { method: 'DELETE' });
    const data = await res.json();
    portalOperatorsCache = data.operators || [];
    renderPortalOperatorsTable(portalOperatorsCache);
    if (document.getElementById('op-edit-id')?.value === id) resetOperatorForm();
    alert(data.message || 'Operator dihapus.');
  } catch (err) {
    alert(err.message || 'Gagal menghapus operator.');
  }
}


function deriveRealisasiTahun() {
  const dari = document.getElementById('rls-filter-dari')?.value || '';
  const sampai = document.getElementById('rls-filter-sampai')?.value || '';
  if (dari.length >= 4) return dari.slice(0, 4);
  if (sampai.length >= 4) return sampai.slice(0, 4);
  return realisasiReportCache?.tahun_label || String(DB.tahun || 2026);
}


function destroyRealisasiCharts() {
  Object.values(realisasiCharts).forEach(c => { try { c.destroy(); } catch (_) {} });
  realisasiCharts = {};
}


function detectImportFormat(headers) {
  const norms = headers.map(normImportHeader);
  if (norms.includes('nilai realisasi') || (norms.includes('nama kegiatan') && norms.includes('keterangan dokumen'))) {
    return 'realisasi';
  }
  return 'legacy';
}


function doCetak() {
  fitKwitansiSheet(getKwitansiPrintElement());
  bootstrap.Modal.getInstance(document.getElementById('modalKwitansi'))?.hide();
  openPrintPreview('kwitansi-printing', () => fitKwitansiSheet(getKwitansiPrintElement()));
}


function doCetakNP2D() {
  fitNp2dSheet(getNp2dPrintElement());
  bootstrap.Modal.getInstance(document.getElementById('modalNP2D'))?.hide();
  openPrintPreview('np2d-printing', () => fitNp2dSheet(getNp2dPrintElement()));
}


async function doEkspor() {
  await ensureXlsx();
  const bulan = document.getElementById('export-bulan').value;
  const kegiatan = document.getElementById('export-kegiatan').value;

  let data = [...allTransactions];
  if (bulan) data = data.filter(t => (t.tanggal||'').startsWith(bulan));
  if (kegiatan) data = data.filter(t => t.kegiatan === kegiatan);

  if (!data.length) {
    alert('Tidak ada data untuk filter yang dipilih.');
    return;
  }

  const header = EXPORT_COLS.map(c => c.label);
  const rows = data.map(t => EXPORT_COLS.map(c =>
    c.type === 'number' ? (t[c.key] || 0) : (t[c.key] || '')
  ));

  const ws = XLSX.utils.aoa_to_sheet([header, ...rows]);
  // Column widths
  ws['!cols'] = EXPORT_COLS.map((c, i) => ({ wch: [6,40,40,20,30,32,24,24,40,50,12,14,14,14,14,18,16,14,14,30,30,25][i] || 15 }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Transaksi');

  const nm = bulan ? `SIPKEU_${bulan}` : `SIPKEU_SemuaTransaksi`;
  XLSX.writeFile(wb, nm + '.xlsx');
  bootstrap.Modal.getInstance(document.getElementById('modalEkspor')).hide();
}


async function doGajiImportAnggaran() {
  if (gajiRakImportData) return doGajiImportRakAnggaran();
  if (!gajiAnggaranImportRows.length) return alert('Tidak ada data untuk diimpor.');
  const version = getGajiRakVersion();
  try {
    const res = await apiFetch(API + '/gaji-tunjangan/import-anggaran', {
      method: 'POST',
      body: JSON.stringify({
        tahun: gajiStateCache?.tahun || 2026,
        version,
        version_label: gajiRakVersionLabel(version),
        rows: gajiAnggaranImportRows.map(r => ({
          category: r.category,
          bulan: r.bulan,
          jumlah_pegawai: r.jumlah_pegawai,
          anggaran: r.anggaran,
        })),
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal import');
    gajiAnggaranImportRows = [];
    const fileEl = document.getElementById('gaji-anggaran-file');
    if (fileEl) fileEl.value = '';
    document.getElementById('gaji-anggaran-preview').style.display = 'none';
    await loadGajiData();
    alert(data.message || 'Anggaran berhasil diimpor');
  } catch (err) {
    alert(err.message || 'Gagal import');
  }
}


async function doGajiImportRakAnggaran() {
  if (!gajiRakImportData) return alert('Tidak ada data RAK untuk diimpor.');
  const version = getGajiRakVersion();
  try {
    const parsed = gajiRakImportData;
    const res = await apiFetch(API + '/gaji-tunjangan/import-anggaran', {
      method: 'POST',
      body: JSON.stringify({
        tahun: gajiStateCache?.tahun || 2026,
        version,
        version_label: gajiRakVersionLabel(version),
        pagu: parsed.pagu,
        cells: parsed.cells,
        rekening: parsed.rekening,
        rekening_cells: parsed.rekening_cells,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal import');
    gajiRakImportData = null;
    const fileEl = document.getElementById('gaji-anggaran-file');
    if (fileEl) fileEl.value = '';
    document.getElementById('gaji-anggaran-preview').style.display = 'none';
    await loadGajiData();
    alert(data.message || 'Anggaran RAK berhasil diimpor');
  } catch (err) {
    alert(err.message || 'Gagal import RAK anggaran');
  }
}


async function doGajiImportTemplate() {
  if (!gajiTemplateFileBuffer) return alert('Pilih file template .xls/.xlsx terlebih dahulu.');
  try {
    await ensureXlsx();
    const wb = XLSX.read(gajiTemplateFileBuffer, { type: 'array', cellDates: false });
    const parsed = parseGajiTemplateWorkbook(wb);
    if (!parsed || !Object.keys(parsed.cells || {}).length) {
      throw new Error('Tidak ada data valid — pastikan sheet Realisasi Gaji/TPP ada.');
    }
    const res = await apiFetch(API + '/gaji-tunjangan/import-anggaran', {
      method: 'POST',
      body: JSON.stringify({
        tahun: 2026,
        version: 'template-perhitungan',
        version_label: 'Template Perhitungan Gaji TA 2026',
        pagu: parsed.pagu,
        pegawai: parsed.pegawai,
        cells: parsed.cells,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal import');
    gajiTemplateFileBuffer = null;
    const fileEl = document.getElementById('gaji-anggaran-file');
    if (fileEl) fileEl.value = '';
    document.getElementById('gaji-template-import-actions').style.display = 'none';
    await loadGajiData();
    alert(data.message || 'Template berhasil diimpor');
  } catch (err) {
    alert(err.message || 'Gagal import template');
  }
}


async function doHapusTerpilih(ids) {
  const btn = document.getElementById('btn-hapus-terpilih');
  const original = btn ? btn.innerHTML : '';
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menghapus…'; }
  try {
    const res = await apiFetch(API + '/transactions/delete-bulk', {
      method: 'POST',
      body: JSON.stringify({ ids }),
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(result.error || ('Gagal hapus (HTTP ' + res.status + ')'));
    selectedTrxIds.clear();
    invalidateTxCache();
    await loadTransaksi(true);
    alert(result.message || `${ids.length} transaksi berhasil dihapus.`);
  } catch (e) {
    alert(e.message || 'Gagal menghapus transaksi terpilih.');
  } finally {
    if (btn) { btn.innerHTML = original; }
    updateTrxSelectionUI();
  }
}


async function doImpor() {
  if (!importData.length) return;
  const btn = document.getElementById('btn-confirm-impor');
  btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Mengimpor…';
  try {
    const cfg = getPortalAppConfig();
    const payload = assignImportDocNumbers(importData).map(t => {
      const items = getPotonganItemsFromTransaction(t);
      if (!items.length) return t;
      const legacy = syncLegacyTaxFieldsFromItems(items);
      return { ...t, potongan_pajak: items, ...legacy };
    }).filter(t => importRowValidForPortal(t, cfg.bpkCode));
    if (!payload.length) {
      alert('Tidak ada transaksi valid untuk portal ' + cfg.bpkCode + '. Pastikan No BPK/NP2D sesuai portal aktif atau kosongkan agar diisi otomatis.');
      return;
    }
    const batchSize = 1;
    let totalImported = 0;
    let totalSkipped = 0;
    let lastMessage = '';
    for (let i = 0; i < payload.length; i += batchSize) {
      const batch = payload.slice(i, i + batchSize);
      const pct = Math.min(100, Math.round(((i + batch.length) / payload.length) * 100));
      btn.innerHTML = `<span class="spinner-border spinner-border-sm me-1"></span>Mengimpor… ${pct}% (${i + 1}/${payload.length})`;
      const result = await postImportTx(batch[0]);
      totalImported += Number(result.imported || 1);
      totalSkipped += Number(result.skipped || 0);
      lastMessage = result.message || '';
    }
    bootstrap.Modal.getInstance(document.getElementById('modalImpor')).hide();
    invalidateTxCache();
    await loadTransaksi(true);
    const summary = lastMessage || `${totalImported} transaksi ditambahkan (transaksi lama tetap tersimpan).`;
    alert(totalSkipped > 0 ? `${summary} (${totalSkipped} baris dilewati.)` : summary);
  } catch(err) {
    const msg = String(err?.message || err || 'Import gagal');
    if (/forbidden/i.test(msg)) {
      alert('Gagal mengimpor: server menolak permintaan (Forbidden).\n\nCoba:\n1. Muat ulang halaman lalu login ulang\n2. Impor file dengan lebih sedikit baris\n3. Pastikan membuka https://sakubijak.com');
    } else {
      alert('Gagal mengimpor: ' + msg);
    }
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-check-circle me-1"></i>Import';
  }
}


async function doImporAnggaran() {
  if (!importAnggaranData.length) return;
  const version = document.getElementById('import-anggaran-version')?.value || 'apbd';
  const versionLabel = rakVersionLabel(version);
  const curMeta = appSettings.rak_meta || {};
  const curSummary = formatRakMetaSummary(curMeta) || 'belum ada';
  const newTotal = importAnggaranData.reduce((s, r) => s + (r.anggaran || 0), 0);
  const msg = [
    `Impor anggaran: ${versionLabel}`,
    `${importAnggaranData.length} baris · ${formatRupiah(newTotal)}`,
    '',
    'Impor ini akan MENGGANTI seluruh data pagu/kegiatan aktif:',
    `  Sekarang: ${curSummary}`,
    `  Menjadi:  ${versionLabel} (${importAnggaranData.length} baris)`,
    '',
    'Transaksi yang sudah diinput TIDAK dihapus.',
    'Lanjutkan?'
  ].join('\n');
  if (!confirm(msg)) return;

  const btn = document.getElementById('btn-confirm-impor-anggaran');
  btn.disabled = true;
  btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Mengimpor…';
  try {
    const res = await apiFetch(API + '/anggaran/bulk', {
      method: 'POST',
      body: JSON.stringify({
        rak: importAnggaranData,
        version,
        version_label: versionLabel,
      }),
      timeoutMs: 120000,
    });
    const result = await parseJsonResponse(res);
    appSettings.rak = result.rak || importAnggaranData;
    appSettings.anggaran_kegiatan = result.anggaran_kegiatan || {};
    appSettings.rak_meta = result.rak_meta || appSettings.rak_meta;
    applyRakFromServer(appSettings.rak);
    refreshKegiatanDropdown();
    updateRakMetaUI();
    bootstrap.Modal.getOrCreateInstance(document.getElementById('modalImporAnggaran')).hide();
    if (document.getElementById('page-dashboard')?.classList.contains('active')) {
      await loadDashboard();
    }
    if (document.getElementById('page-realisasi')?.classList.contains('active')) {
      await loadRealisasi(true);
    }
    alert(result.message || `${versionLabel} — ${result.total_baris || importAnggaranData.length} baris berhasil diimpor.`);
  } catch (err) {
    alert('Gagal mengimpor anggaran: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.innerHTML = '<i class="bi bi-check-circle me-1"></i>Import <span id="import-anggaran-count">' + importAnggaranData.length + '</span> Baris Kegiatan';
  }
}


async function doKasImportRAK() {
  if (!kasRakImportData.length) return;
  const lockedMonths = kasStateCache.realisasi_locked_months || [];
  const version = document.getElementById('kas-rak-version')?.value || 'apbd';
  const versionLabel = rakVersionLabel(version);
  if (lockedMonths.length) {
    const bulanLabel = lockedMonths.map(m => m.charAt(0).toUpperCase() + m.slice(1)).join(', ');
    const ok = confirm(
      `Impor RAK ${versionLabel}?\n\n` +
      `Bulan terkunci (${bulanLabel}): rencana kas & realisasi TIDAK diubah.\n` +
      `Bulan belum terkunci: rencana kas mengikuti file baru.`
    );
    if (!ok) return;
  }
  const btn = document.getElementById('btn-kas-import-rak');
  btn.disabled = true;
  try {
    const res = await apiFetch(API + '/kas-belanja/import-rak', {
      method: 'POST',
      body: JSON.stringify({ tahun: 2026, rak_rows: kasRakImportData, version, version_label: versionLabel }),
    });
    const data = await parseJsonResponse(res);
    alert(data.message || 'RAK berhasil diimpor');
    await loadKasData();
    showKasPage('realisasi', document.getElementById('kas-nav-realisasi'));
  } catch (err) {
    alert(err.message);
  } finally {
    btn.disabled = false;
  }
}


async function doSimpanDanCetak() {
  await doSimpanKwitansi();
  doCetak();
}


async function doSimpanDanCetakNP2D() {
  await doSimpanNP2D();
  doCetakNP2D();
}


async function doSimpanKwitansi() {
  const btn = document.getElementById('btn-simpan-kwitansi');
  const btn2 = document.getElementById('btn-simpan-cetak-kwitansi');
  const orig = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan…'; }
  if (btn2) btn2.disabled = true;
  try {
    const canvas = await renderKwitansiCanvas();
    await saveKwitansiPdfFromCanvas(canvas);
  } catch (err) {
    console.error('Simpan PDF gagal:', err);
    alert('Gagal menyimpan kwitansi PDF: ' + (err.message || err));
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
    if (btn2) btn2.disabled = false;
  }
}


async function doSimpanNP2D() {
  const btn = document.getElementById('btn-simpan-np2d');
  const btn2 = document.getElementById('btn-simpan-cetak-np2d');
  const orig = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan…'; }
  if (btn2) btn2.disabled = true;
  try {
    const canvas = await renderNp2dCanvas();
    await saveNp2dPdfFromCanvas(canvas, (np2dFilenameBase || 'NP2D_SIPKEU').slice(0, 100) + '.pdf');
  } catch (err) {
    console.error('Simpan NP2D gagal:', err);
    alert('Gagal menyimpan NP2D PDF: ' + (err.message || err));
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
    if (btn2) btn2.disabled = false;
  }
}


async function downloadGajiTemplate() {
  await ensureXlsx();
  const header = ['Kategori', 'Bulan', 'Anggaran'];
  const sample = [
    ['Gaji PNS', 'Januari', 500000000],
    ['Gaji PPPK', 'Januari', 80000000],
    ['TPP PNS', 'Januari', 120000000],
  ];
  const ws = XLSX.utils.aoa_to_sheet([header, ...sample]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Anggaran Gaji');
  XLSX.writeFile(wb, 'Template_Anggaran_Gaji_ASN.xlsx');
}


function downloadPdfBlob(bytes, filename) {
  const blob = new Blob([bytes], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 500);
}


async function downloadTemplate() {
  await ensureXlsx();
  const header = [
    'Nama Kegiatan', 'Kode Sub Kegiatan', 'Nama Sub Kegiatan', 'Kode Rekening', 'Nama Rekening',
    'Jenis Transaksi', 'Tanggal Dokumen', 'Keterangan Dokumen', 'Nilai Realisasi', 'Penerima',
  ];
  const example = [
    'Pengelolaan Pendidikan Anak Usia Dini (PAUD)', '1.01.02.2.03.0015',
    'Penyediaan Pendidik dan Tenaga Kependidikan bagi Satuan PAUD',
    '5.1.02.02.001.00086',
    'Belanja jasa Pegawai Pemerintah dengan Perjanjian Kerja (PPPK) Paruh Waktu pada jabatan tenaga teknis',
    'UP', '20 Januari 2026',
    'Belanja jasa Pegawai PPPK Paruh Waktu pada jabatan tenaga teknis PAUD bulan Januari 2026, Terlampir',
    5600000, '',
  ];
  const ws = XLSX.utils.aoa_to_sheet([header, example]);
  ws['!cols'] = [42, 18, 42, 22, 48, 14, 18, 48, 16, 24].map(wch => ({ wch }));
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Data Realisasi Dokumen');
  XLSX.writeFile(wb, 'SIPKEU_Template_Import_Realisasi.xlsx');
}


async function downloadTemplateAnggaran() {
  await ensureXlsx();
  const headers = [
    'NAMA KEGIATAN',
    'KODE SUB KEGIATAN',
    'NAMA SUB KEGIATAN',
    'KODE REKENING',
    'NAMA REKENING',
    'PPTK',
    'NIP PPTK',
    'ANGGARAN'
  ];
  const ws = XLSX.utils.aoa_to_sheet([headers]);
  ws['!cols'] = [
    { wch: 42 }, { wch: 22 }, { wch: 38 }, { wch: 24 }, { wch: 48 }, { wch: 28 }, { wch: 28 }, { wch: 14 }
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Anggaran');
  XLSX.writeFile(wb, 'Template_Anggaran_Kegiatan.xlsx');
}


function dsKasIconUrl(file) {
  return `${DS_KAS_ICON_BASE}${file}?v=${DS_KAS_ICON_VER}`;
}


function easeOutCubic(p) { return 1 - Math.pow(1 - p, 3); }


function editPortalOperator(id) {
  const op = portalOperatorsCache.find(x => x.id === id);
  if (!op) return;
  document.getElementById('op-edit-id').value = op.id;
  document.getElementById('op-name').value = op.name || '';
  document.getElementById('op-username').value = op.username || '';
  document.getElementById('op-password').value = '';
  document.getElementById('op-password').placeholder = 'Kosongkan jika tidak diganti';
  document.getElementById('op-password-label').textContent = 'Password Baru (opsional)';
  document.getElementById('op-password-hint').textContent = 'Isi hanya jika ingin mengganti password.';
  document.getElementById('op-enabled').checked = !!op.enabled;
  document.getElementById('op-enabled-wrap').hidden = false;
  document.getElementById('btn-op-reset').hidden = false;
  document.getElementById('op-form-title').innerHTML = '<i class="bi bi-pencil-square me-2"></i>Edit Operator';
  document.getElementById('btn-op-save').innerHTML = '<i class="bi bi-save me-1"></i>Perbarui';
  document.getElementById('op-name')?.focus();
}


function editTrx(id) {
  const t = allTransactions.find(x => x.id === id);
  if (!t) return;
  if (!operatorMayEditTrx(t)) {
    const s = trxEffectiveStatus(t);
    if (s === 'pending') {
      alert('Transaksi sudah diajukan dan tidak dapat diubah. Tunggu persetujuan atau penolakan Admin.');
    } else if (s === 'approved') {
      alert('Transaksi ini sudah disetujui dan tidak dapat diubah oleh operator.');
    } else {
      alert('Anda tidak dapat mengubah transaksi ini.');
    }
    return;
  }
  editingId = id;
  document.getElementById('f-tanggal').value = t.tanggal||'';
  document.getElementById('f-nobpk').value = t.no_bpk||'';
  document.getElementById('f-nobast').value = t.no_bast||'';
  document.getElementById('f-tglbast').value = t.tanggal_bast||'';
  document.getElementById('f-nokontrak').value = t.no_kontrak||'';
  document.getElementById('f-tglkontrak').value = t.tanggal_kontrak||'';
  document.getElementById('f-penerima').value = t.penerima||'';
  const jenisEl = document.getElementById('f-jenis-trx');
  if (jenisEl) jenisEl.value = inferJenisTransaksi(t);
  document.getElementById('f-nilai').value = t.nilai||0;
  document.getElementById('f-pa').value = t.pengguna_anggaran || DB.pa?.nama || '';
  document.getElementById('f-pptk').value = t.pptk||'';
  document.getElementById('f-bendahara').value = t.bendahara || DB.bendahara?.nama || '';
  document.getElementById('f-koderek').value = t.kode_rekening||'';
  document.getElementById('f-uraian').value = t.uraian||'';
  document.getElementById('f-no-rekening').value = t.no_rekening||'';
  setSelectWithFallback('f-bank', t.bank||'');
  document.getElementById('f-npwp').value = t.npwp||'';
  document.getElementById('f-nonp2d').value = t.no_np2d||'';
  loadPotonganToForm(t);
  document.getElementById('f-ntpn').value = t.ntpn||'';
  document.getElementById('f-ntb').value = t.ntb||'';
  syncTaxFieldVisibility();

  // Re-populate cascading dropdowns
  const kegSel = document.getElementById('f-kegiatan');
  refreshKegiatanDropdown(false);
  if (t.kegiatan) {
    if (kegiatanForCurrentPortal(t.kegiatan) && ![...kegSel.options].some(o => o.value === t.kegiatan)) {
      kegSel.add(new Option(t.kegiatan, t.kegiatan));
    }
    kegSel.value = kegiatanForCurrentPortal(t.kegiatan) ? (t.kegiatan || '') : '';
  }
  if (t.kegiatan && kegSel.value === t.kegiatan) {
    const subSel = document.getElementById('f-subkegiatan');
    subSel.innerHTML = '<option value="">— Pilih Sub Kegiatan —</option>';
    dbSubKegiatan(t.kegiatan).forEach(s => subSel.add(new Option(s, s)));
    subSel.disabled = false;
    subSel.value = t.sub_kegiatan||'';
    if (t.sub_kegiatan) {
      const pkSel = document.getElementById('f-pekerjaan');
      pkSel.innerHTML = '<option value="">— Pilih Pekerjaan —</option>';
      dbPekerjaan(t.kegiatan, t.sub_kegiatan).forEach(p => {
        pkSel.add(new Option(p.pekerjaan, JSON.stringify({kode:p.kode,pekerjaan:p.pekerjaan,pptk:p.pptk})));
      });
      pkSel.disabled = false;
      for (let o of pkSel.options) {
        if (o.value && JSON.parse(o.value).pekerjaan === t.pekerjaan) { pkSel.value = o.value; break; }
      }
    }
  }

  updatePaguRekeningUI();
  onNilaiBrutoInput();
  document.getElementById('form-mode-label').textContent = 'Edit Transaksi';
  document.getElementById('btn-submit').innerHTML = '<i class="bi bi-check-circle me-2"></i>Update Data';
  document.querySelector('.form-card').scrollIntoView({behavior:'smooth'});
}


function enrichImportTransactionRow(t, format) {
  const cfg = getPortalAppConfig();
  t.tanggal = parseImportDate(t.tanggal);
  if (t.tanggal_simpan) t.tanggal_simpan = parseImportDate(t.tanggal_simpan);
  t.jenis_transaksi = normalizeJenisTransaksi(t.jenis_transaksi || 'UP');
  t.nilai = parseImportNumber(t.nilai);
  t.kode_rekening = String(t.kode_rekening || '').trim();
  t.penerima = String(t.penerima || '').trim();
  const rak = findRakRowForImport(t.kegiatan, t.sub_kegiatan, t.kode_rekening, t.pekerjaan);
  if (rak) {
    if (rak.kegiatan && !t.kegiatan) t.kegiatan = rak.kegiatan;
    if (rak.sub_kegiatan && !t.sub_kegiatan) t.sub_kegiatan = rak.sub_kegiatan;
    if (rak.kode_rekening && !t.kode_rekening) t.kode_rekening = rak.kode_rekening;
    if (rak.pekerjaan && !t.pekerjaan) t.pekerjaan = rak.pekerjaan;
    if (rak.pptk && !t.pptk) t.pptk = rak.pptk;
    if (rak.pptk_nip && !t.pptk_nip) t.pptk_nip = rak.pptk_nip;
  }
  if (!t.pengguna_anggaran) t.pengguna_anggaran = cfg.defaultPa?.nama || DB.pa?.nama || '';
  if (!t.pengguna_anggaran_nip) t.pengguna_anggaran_nip = (pejabatNameMatches(t.pengguna_anggaran, DB.pa?.nama) ? (DB.pa?.nip || '') : (cfg.defaultPa?.nip || DB.pa?.nip || ''));
  if (!t.bendahara) t.bendahara = cfg.defaultBendahara?.nama || DB.bendahara?.nama || '';
  if (!t.bendahara_nip) t.bendahara_nip = (pejabatNameMatches(t.bendahara, DB.bendahara?.nama) ? (DB.bendahara?.nip || '') : (cfg.defaultBendahara?.nip || DB.bendahara?.nip || ''));
  return t;
}


async function ensureKwitansiImagesLoaded(root) {
  const imgs = root.querySelectorAll('img');
  await Promise.all([...imgs].map(img => {
    if (img.complete && img.naturalWidth) return Promise.resolve();
    return new Promise(resolve => {
      img.onload = resolve;
      img.onerror = resolve;
    });
  }));
}


function ensureRealisasiMeasureHost() {
  let host = document.getElementById('rls-measure-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'rls-measure-host';
    host.setAttribute('aria-hidden', 'true');
    document.body.appendChild(host);
  }
  host.style.cssText = 'position:fixed;left:-16000px;top:0;z-index:-9999;width:277mm;visibility:hidden;pointer-events:none;background:#fff;';
  return host;
}


function ensureRegisterMeasureHost() {
  let host = document.getElementById('rg-measure-host');
  if (!host) {
    host = document.createElement('div');
    host.id = 'rg-measure-host';
    host.setAttribute('aria-hidden', 'true');
    document.body.appendChild(host);
  }
  host.style.cssText = 'position:fixed;left:-16000px;top:0;z-index:-9999;width:277mm;visibility:hidden;pointer-events:none;background:#fff;';
  return host;
}


async function exportGajiKebutuhanExcel() {
  await ensureXlsx();
  const rows = gajiStateCache?.kebutuhan_rekening || [];
  if (!rows.length) return alert('Tidak ada data kebutuhan untuk diekspor.');
  const bulanList = getGajiKebBulanList();
  const periode = gajiKebBulanLabel(bulanList) + ' ' + getGajiKebTahun();
  const multi = bulanList.length > 1;
  const angHdr = multi ? 'Anggaran Terpilih' : 'Anggaran Bulan';
  const header = ['#', 'Kode Rekening', 'Uraian Rekening', 'Jenis', 'Pagu TA', angHdr, 'Realisasi', 'Kebutuhan', 'Surplus'];
  const dataRows = rows.map((r, i) => {
    const jenis = gajiRekJenis(r.nama, r.kode);
    return [
      i + 1,
      r.kode,
      r.nama,
      jenis === 'pppk' ? 'PPPK' : jenis === 'pns' ? 'PNS' : '',
      r.pagu || 0,
      r.anggaran || 0,
      r.realisasi_sd || 0,
      r.kebutuhan || 0,
      r.surplus || 0,
    ];
  });
  const meta = [['Kebutuhan per Kode Rekening'], ['Periode', periode], ['Diekspor', new Date().toLocaleString('id-ID')], []];
  const ws = XLSX.utils.aoa_to_sheet([...meta, header, ...dataRows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Kebutuhan');
  const slug = periode.replace(/[^\w\-]+/g, '_').replace(/_+/g, '_');
  XLSX.writeFile(wb, `Kebutuhan_Gaji_ASN_${slug}.xlsx`);
}


async function exportGajiRekapExcel() {
  await ensureXlsx();
  const rekap = gajiStateCache?.rekap || [];
  const header1 = ['Periode', 'Pegawai'];
  const header2 = ['', 'Total ASN'];
  GAJI_CATEGORIES.forEach(c => {
    header1.push(c.label, '', '');
    header2.push('Anggaran', 'Realisasi', 'Sisa');
  });
  header1.push('TOTAL', '', '');
  header2.push('Anggaran', 'Realisasi', 'Sisa');
  const { total } = gajiGetPegawaiCounts();
  const dataRows = rekap.map(row => {
    const r = [row.label_bulan || row.bulan, total || row.total_pegawai || 0];
    GAJI_CATEGORIES.forEach(c => {
      const cell = row.categories?.[c.id] || {};
      r.push(cell.anggaran || 0, cell.realisasi || 0, (cell.anggaran || 0) - (cell.realisasi || 0));
    });
    r.push(row.total_anggaran || 0, row.total_realisasi || 0, row.total_sisa || 0);
    return r;
  });
  const ws = XLSX.utils.aoa_to_sheet([header1, header2, ...dataRows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Rekap Gaji ASN');
  XLSX.writeFile(wb, `Rekap_Gaji_ASN_${gajiStateCache?.tahun || 2026}.xlsx`);
}


async function exportKasExcel() {
  await ensureXlsx();
  const bulan = getKasBulan();
  const bl = KAS_BULAN_LABEL[bulan] || bulan.toUpperCase();
  const wb = XLSX.utils.book_new();
  const data = [];
  const merges = [];

  kasExcelPushHeader(data, bl, merges);
  kasExcelPushTableHeader(data, bl, {}, merges);
  const summaryStart = data.length;
  kasExcelPushRows(data, kasReportCache, false);

  kasExcelPushRekon(data);

  const page2HeaderRow = data.length;
  kasExcelPushTableHeader(data, bl, { pengecualian: true }, merges);
  const pengecualianStart = data.length;
  kasExcelPushRows(data, buildKasPengecualianRows(bulan), true);

  kasExcelPushTtd(data, merges);

  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [
    { wch: 24 }, { wch: 4 }, { wch: 42 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 10 },
  ];
  ws['!merges'] = merges;
  ws['!rows'] = [{ hpt: 0 }];
  ws['!rowBreaks'] = [page2HeaderRow];
  if (!ws['!pageSetup']) ws['!pageSetup'] = {};
  ws['!pageSetup'].paperSize = 9;
  ws['!pageSetup'].orientation = 'portrait';
  ws['!pageSetup'].scale = 85;
  ws['!pageSetup'].fitToWidth = 1;
  ws['!pageSetup'].fitToHeight = 0;

  kasExcelFormatNumbers(ws, summaryStart, page2HeaderRow);
  kasExcelFormatNumbers(ws, pengecualianStart, data.length);

  XLSX.utils.book_append_sheet(wb, ws, 'CETAK Realisasi');
  XLSX.writeFile(wb, kasPdfFilename().replace('.pdf', '.xlsx'));
}


async function exportKasTahunanExcel() {
  await ensureXlsx();
  const pl = kasTahunanStateCache.periode_label || '—';
  const fromBulan = kasTahunanStateCache.from_bulan;
  const toBulan = kasTahunanStateCache.to_bulan;
  const wb = XLSX.utils.book_new();
  const data = [];
  const merges = [];
  kasExcelPushHeader(data, pl, merges, 'PERIODE');
  kasExcelPushTableHeader(data, pl, { periodMode: true }, merges);
  const summaryStart = data.length;
  kasExcelPushRows(data, kasTahunanReportCache, false);
  kasExcelPushRekon(data, kasTahunanRekonValues());
  const page2HeaderRow = data.length;
  kasExcelPushTableHeader(data, pl, { pengecualian: true, periodMode: true }, merges);
  const pengecualianStart = data.length;
  kasExcelPushRows(data, buildKasPengecualianRowsRange(fromBulan, toBulan, kasTahunanReportCache, kasTahunanStateCache, kasTahunanStateCache.monthly_reports), true);
  kasExcelPushTtd(data, merges);
  const ws = XLSX.utils.aoa_to_sheet(data);
  ws['!cols'] = [{ wch: 24 }, { wch: 4 }, { wch: 42 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 20 }, { wch: 10 }];
  ws['!merges'] = merges;
  ws['!rows'] = [{ hpt: 0 }];
  ws['!rowBreaks'] = [page2HeaderRow];
  if (!ws['!pageSetup']) ws['!pageSetup'] = {};
  ws['!pageSetup'].paperSize = 9;
  ws['!pageSetup'].orientation = 'portrait';
  ws['!pageSetup'].scale = 85;
  kasExcelFormatNumbers(ws, summaryStart, page2HeaderRow);
  kasExcelFormatNumbers(ws, pengecualianStart, data.length);
  XLSX.utils.book_append_sheet(wb, ws, 'CETAK Realisasi');
  XLSX.writeFile(wb, kasTahunanPdfFilename().replace('.pdf', '.xlsx'));
}


async function exportRealisasiExcel() {
  await ensureXlsx();
  const dataRows = await fetchRealisasiAllRows();
  if (!dataRows.length) { alert('Belum ada data realisasi.'); return; }
  const f = getRealisasiFilterParams();
  const header = ['No', 'Tahun Anggaran', 'Sub Kegiatan', 'Kode Rekening', 'Uraian', 'PPTK', 'Anggaran', 'Realisasi', 'Sisa', '%', 'Status'];
  const tahun = f.tahun || realisasiReportCache?.tahun_label || DB.tahun || 2026;
  const sheetRows = dataRows.map((r, i) => [i + 1, tahun, r.sub_kegiatan, r.kode_rekening, r.uraian_rekening, r.pptk, r.anggaran, r.realisasi, r.sisa, r.pct, r.status_label]);
  const s = realisasiReportCache?.summary || {};
  sheetRows.push(['', '', 'JUMLAH', '', '', '', s.total_anggaran, s.total_realisasi, s.sisa_anggaran, s.persen_realisasi, '']);
  const ws = XLSX.utils.aoa_to_sheet([header, ...sheetRows]);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Realisasi');
  XLSX.writeFile(wb, `SIPKEU_Realisasi_${f.tahun || DB.tahun || 2026}.xlsx`);
}


async function exportRegisterExcel() {
  await ensureXlsx();
  const rows = registerRowsCache.length ? registerRowsCache : getRegisterFilteredTransactions();
  if (!rows.length) { alert('Tidak ada data register untuk filter ini.'); return; }
  const dicetak = getRegisterDicetakDate();
  const metaRows = [
    ['REGISTER PENGELUARAN'],
    ['Periode', buildRegisterPeriodDisplayLabel()],
    ['Tahun Anggaran', DB.tahun || 2026],
    ['Dicetak', dicetak],
    [],
  ];
  const header = ['No BPK', 'Tgl', 'Kegiatan', 'Sub Kegiatan', 'Kode Rekening', 'Pekerjaan', 'Uraian Pekerjaan', 'Penerima', 'Jenis Potongan', 'Nilai Bruto', 'Potongan', 'Nilai Netto'];
  const dataRows = rows.map(t => [
    t.no_bpk || '',
    formatTanggalShort(t.tanggal),
    t.kegiatan || '',
    t.sub_kegiatan || '',
    t.kode_rekening || '',
    t.pekerjaan || '',
    t.uraian || '',
    t.penerima || '',
    trxJenisPotonganLabel(t),
    t.nilai || 0,
    trxPotonganTotal(t),
    trxNetto(t),
  ]);
  const { totBruto, totPot, totNetto } = computeRegisterTotals(rows);
  dataRows.push(['', '', '', '', '', '', '', 'JUMLAH', '', totBruto, totPot, totNetto]);
  const ws = XLSX.utils.aoa_to_sheet([...metaRows, header, ...dataRows]);
  ws['!cols'] = [{ wch: 28 }, { wch: 12 }, { wch: 34 }, { wch: 34 }, { wch: 18 }, { wch: 22 }, { wch: 36 }, { wch: 24 }, { wch: 28 }, { wch: 16 }, { wch: 14 }, { wch: 16 }];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Register');
  const slug = buildRegisterFilterLabel().replace(/[^\w\-]+/g, '_').slice(0, 40);
  XLSX.writeFile(wb, `SIPKEU_Register_${slug}_${DB.tahun || 2026}.xlsx`);
}


async function fetchRealisasiAllRows() {
  const res = await apiFetch(API + '/realisasi?' + buildRealisasiQuery({ page: 1, page_size: 5000 }));
  const data = await res.json();
  return data.rows || [];
}


function fillRealisasiFilterSelect(id, options, valueKey, labelFn, keepValue) {
  const el = document.getElementById(id);
  if (!el) return;
  const cur = keepValue ? el.value : '';
  const isSemuaFirst = true;
  let html = isSemuaFirst ? '<option value="">Semua</option>' : '';
  (options || []).forEach(opt => {
    if (typeof opt === 'string') {
      html += `<option value="${escapeHtmlRegister(opt)}">${escapeHtmlRegister(opt)}</option>`;
    } else {
      const val = opt[valueKey] ?? opt.kode ?? opt.value ?? '';
      const lbl = labelFn ? labelFn(opt) : (opt.label || val);
      html += `<option value="${escapeHtmlRegister(val)}">${escapeHtmlRegister(lbl)}</option>`;
    }
  });
  el.innerHTML = html;
  if (cur && [...el.options].some(o => o.value === cur)) el.value = cur;
}


function fillRealisasiPrint(rows) {
  const el = document.getElementById('realisasi-print');
  if (!el) return;
  el.innerHTML = rows.length ? buildRealisasiPagesHtml(rows) : `
    <div class="rls-page"><div class="rls-page-inner">
      ${buildRealisasiPageHeader(getRealisasiPrintMeta(), 1, 1, true)}
      <table class="rls-table">${getRealisasiTheadHtml()}<tbody><tr><td colspan="9" class="rls-c">Belum ada data realisasi</td></tr></tbody></table>
    </div></div>`;
}


function fillRegisterPejabatPreview() {
  syncPortalPejabat();
  const cfg = getPortalAppConfig();
  const filterLabel = 'Filter: ' + buildRegisterFilterLabel();
  document.getElementById('reg-preview-tahun').textContent = DB.tahun || 2026;
  document.getElementById('reg-preview-period').textContent = buildRegisterPeriodDisplayLabel();
  document.getElementById('reg-preview-date').textContent = getRegisterDicetakDate();
  document.getElementById('reg-preview-filter').textContent = filterLabel;
  document.getElementById('reg-preview-pa-nama').textContent = DB.pa?.nama || '—';
  document.getElementById('reg-preview-pa-nip').textContent = DB.pa?.nip || '—';
  document.getElementById('reg-preview-bend-nama').textContent = DB.bendahara?.nama || '—';
  document.getElementById('reg-preview-bend-nip').textContent = DB.bendahara?.nip || '—';
  document.getElementById('reg-preview-pa-jab').textContent = cfg.paLabel + ',';
  document.getElementById('reg-preview-bend-jab').textContent = cfg.bendaharaLabel + ',';
}


function fillRegisterPrint() {
  const rows = registerRowsCache.length ? registerRowsCache : getRegisterFilteredTransactions();
  const el = document.getElementById('register-print');
  if (!el) return;
  el.innerHTML = rows.length ? buildRegisterPagesHtml(rows) : `
    <div class="rg-page"><div class="rg-page-inner">
      ${buildRegisterPageHeader(getRegisterDicetakDate(), 1, 1, true)}
      <table class="rg-table">${getRegisterTheadHtml()}<tbody>${buildRegisterTableBodyHtml([])}</tbody></table>
    </div></div>`;
}


function fillRegisterSelect(sel, values, placeholder) {
  if (!sel) return;
  const cur = sel.value;
  sel.innerHTML = `<option value="">${placeholder}</option>` +
    values.map(v => `<option value="${escapeHtmlRegister(v)}">${escapeHtmlRegister(v)}</option>`).join('');
  sel.value = cur && values.includes(cur) ? cur : '';
}


function fillSettingsForm() {
  document.getElementById('set-pa-nama').value = DB.pa?.nama || '';
  document.getElementById('set-pa-nip').value = DB.pa?.nip || '';
  document.getElementById('set-bend-nama').value = DB.bendahara?.nama || '';
  document.getElementById('set-bend-nip').value = DB.bendahara?.nip || '';
}


function filterTable() {
  trxPage = 1;
  renderTable();
}


function findAnggaranColumnIndex(header, dataRows) {
  const candidates = new Set();
  const exact = colExactAnggaran(header, 'ANGGARAN', 'PAGU ANGGARAN', 'JUMLAH ANGGARAN', 'NILAI ANGGARAN', 'TOTAL ANGGARAN', 'JUMLAH BIAYA', 'PAGU');
  if (exact >= 0) candidates.add(exact);
  for (let i = 0; i < header.length; i++) {
    const h = header[i];
    if (!h) continue;
    if (/ANGGARAN|PAGU|JUMLAH|NILAI|TOTAL|BIAYA|VOLUME|RPA/i.test(h) && !/SUB KEG|KODE REK|NIP PPTK|RENCANA|INDIKATOR/i.test(h)) {
      candidates.add(i);
    }
  }
  if (!candidates.size) return -1;
  const sample = dataRows.slice(0, Math.min(40, dataRows.length));
  let best = -1, bestScore = -1;
  for (const col of candidates) {
    let hits = 0, total = 0;
    for (const row of sample) {
      const v = parseAnggaranNumber(row[col]);
      if (v > 0) { hits++; total += v; }
    }
    const headerBonus = /ANGGARAN|PAGU|JUMLAH|NILAI|TOTAL/i.test(header[col] || '') ? 100 : 0;
    const score = hits * 10000 + Math.min(total, 1e15) / 1e6 + headerBonus;
    if (score > bestScore) { bestScore = score; best = col; }
  }
  return best;
}


function findAnggaranHeaderRowIndex(rows) {
  for (let r = 0; r < Math.min(20, rows.length); r++) {
    const cells = (rows[r] || []).map(normAnggaranHeader);
    if (cells.some(h => h.includes('NAMA KEGIATAN') || h === 'KEGIATAN' || h.includes('URAIAN KEGIATAN'))) {
      return r;
    }
  }
  return 0;
}


function findGajiRakHeaderIndices(rows) {
  for (let ri = 0; ri < Math.min(rows.length, 12); ri++) {
    const header = (rows[ri] || []).map(h => String(h || '').trim().toUpperCase());
    const iKode = header.findIndex(h => h === 'KODE REKENING' || h.includes('KODE REKENING'));
    if (iKode < 0) continue;
    const idx = (...names) => {
      for (const n of names) {
        const i = header.indexOf(String(n).toUpperCase());
        if (i >= 0) return i;
      }
      return -1;
    };
    const iNama = idx('NAMA REKENING');
    const iKeg = idx('NAMA KEGIATAN');
    const iSub = idx('NAMA SUB KEGIATAN');
    const iAnggaran = idx('ANGGARAN');
    const bulanCols = {};
    ['JANUARI', 'FEBRUARI', 'MARET', 'APRIL', 'MEI', 'JUNI', 'JULI', 'AGUSTUS', 'SEPTEMBER', 'OKTOBER', 'NOVEMBER', 'DESEMBER'].forEach(b => {
      const i = idx(b);
      if (i >= 0) bulanCols[b.toLowerCase()] = i;
    });
    if (iAnggaran >= 0 && Object.keys(bulanCols).length >= 6) {
      return { headerRow: ri, iKode, iNama, iKeg, iSub, iAnggaran, bulanCols };
    }
  }
  return null;
}


function findRakRowForImport(kegiatan, subKegiatan, kodeRekening, pekerjaan) {
  if (!kegiatanForCurrentPortal(kegiatan)) return null;
  const keg = normImportText(kegiatan);
  const sub = normImportText(subKegiatan);
  const kode = String(kodeRekening || '').trim();
  const pk = normImportText(pekerjaan);
  const rak = appSettings.rak || [];
  const match = (pred) => rak.find(pred) || null;
  if (kode && pk) {
    const exact = match(r =>
      normImportText(r.kegiatan) === keg &&
      normImportText(r.sub_kegiatan) === sub &&
      String(r.kode_rekening || '').trim() === kode &&
      normImportText(r.pekerjaan) === pk
    );
    if (exact) return exact;
  }
  if (kode && sub) {
    const bySub = match(r =>
      normImportText(r.kegiatan) === keg &&
      normImportText(r.sub_kegiatan) === sub &&
      String(r.kode_rekening || '').trim() === kode
    );
    if (bySub) return bySub;
  }
  if (kode) {
    const byKode = match(r => String(r.kode_rekening || '').trim() === kode);
    if (byKode) return byKode;
  }
  if (pk) {
    return match(r =>
      normImportText(r.kegiatan) === keg &&
      normImportText(r.sub_kegiatan) === sub &&
      normImportText(r.pekerjaan) === pk
    );
  }
  return null;
}


function fitKasLaporanPages(root) {
  const pages = (root || document).querySelectorAll('.kp-page');
  pages.forEach(page => {
    if (page.classList.contains('kp-page-2')) fitKasPage2(page);
    else fitKasPageGeneric(page);
  });
}


function fitKasPage2(page) {
  const body = page.querySelector('.kp-page-body');
  const penContent = page.querySelector('.kp-pen-content');
  const tableWrap = page.querySelector('.kp-table-wrap');
  const ttd = page.querySelector('.kp-ttd-row');
  if (!body || !tableWrap) return fitKasPageGeneric(page);

  resetKasPageFit(body, tableWrap);
  void body.offsetHeight;

  const avail = body.clientHeight;
  if (!avail) return;

  let fit = 1;
  for (let i = 0; i < 14; i++) {
    body.style.setProperty('--kp-fit', fit.toFixed(4));
    void body.offsetHeight;
    const total = (penContent || body).scrollHeight;
    if (total <= avail * 0.992 || fit <= 0.62) break;
    fit = Math.max(0.62, fit * ((avail * 0.992) / total));
  }

  void body.offsetHeight;
  const ttdH = ttd ? ttd.getBoundingClientRect().height : 0;
  const gap = 6;
  const tableMax = avail - ttdH - gap;
  const tableH = tableWrap.scrollHeight;

  if (tableH > tableMax && tableMax > 48) {
    let scale = tableMax / tableH;
    scale = Math.max(0.58, Math.min(1, scale));
    scaleKasTableWrap(tableWrap, scale);
  }
}


function fitKasPageGeneric(page) {
  const body = page.querySelector('.kp-page-body');
  if (!body) return;
  resetKasPageFit(body, null);
  void body.offsetHeight;
  const avail = body.clientHeight;
  let needed = body.scrollHeight;
  if (!avail || !needed) return;
  let fit = (avail * 0.98) / needed;
  fit = Math.max(0.78, Math.min(1.42, fit));
  body.style.setProperty('--kp-fit', fit.toFixed(4));
  void body.offsetHeight;
  needed = body.scrollHeight;
  if (needed > avail) {
    fit = Math.max(0.78, fit * (avail / needed));
    body.style.setProperty('--kp-fit', fit.toFixed(4));
  }
}


function fitKwitansiSheet(sheet) {
  if (!sheet) return;
  const scaleBox = sheet.querySelector('.kw-scale-box');
  const wrap = sheet.querySelector('.kw-wrap');
  if (!wrap || !scaleBox) return;
  wrap.style.transform = 'none';
  wrap.style.zoom = '1';
  scaleBox.style.zoom = '1';
  scaleBox.style.transform = 'none';
  scaleBox.style.transformOrigin = 'top center';
  scaleBox.style.justifyContent = 'center';
  sheet.style.width = KW_A4_W_MM + 'mm';
  sheet.style.height = KW_A4_H_MM + 'mm';
  sheet.style.maxHeight = KW_A4_H_MM + 'mm';
  sheet.style.overflow = 'hidden';
  sheet.style.margin = '0 auto';
  scaleBox.style.width = KW_A4_W_MM + 'mm';
  scaleBox.style.height = KW_A4_H_MM + 'mm';
  scaleBox.style.maxHeight = KW_A4_H_MM + 'mm';
  scaleBox.style.overflow = 'hidden';
  void wrap.offsetHeight;
  const maxH = mmToPx(KW_A4_H_MM);
  const maxW = mmToPx(KW_A4_W_MM);
  const contentH = wrap.scrollHeight;
  const contentW = wrap.scrollWidth;
  let scale = Math.min(1, maxH / contentH, maxW / contentW);
  scale = Math.floor(scale * 1000) / 1000;
  if (scale < 0.999) {
    scaleBox.style.transform = 'scale(' + scale + ')';
    scaleBox.style.transformOrigin = 'top center';
  }
}


function fitNp2dPreviewView() {
  const host = document.getElementById('np2d-preview');
  const frame = host?.querySelector('.np2d-preview-frame');
  const sheet = frame?.querySelector('.kw-a4-sheet');
  if (!host || !frame || !sheet) return;
  resetNp2dSheetForPreview(sheet);
  frame.style.transform = 'none';
  frame.style.width = '';
  frame.style.height = '';
  void sheet.offsetHeight;
  const naturalW = sheet.offsetWidth || mmToPx(KW_A4_W_MM);
  const naturalH = sheet.scrollHeight || sheet.offsetHeight;
  if (!naturalW || !naturalH) return;
  const availW = Math.max(280, host.clientWidth - 48);
  const viewScale = Math.min(1, availW / naturalW);
  frame.style.width = naturalW + 'px';
  if (viewScale < 0.999) {
    frame.style.transform = 'scale(' + viewScale + ')';
    frame.style.transformOrigin = 'top center';
    frame.style.height = Math.ceil(naturalH * viewScale) + 'px';
  } else {
    frame.style.height = naturalH + 'px';
  }
}


function fitNp2dSheet(sheet) {
  if (!sheet) return 1;
  applyNp2dDensity(sheet);
  const scaleBox = sheet.querySelector('.kw-scale-box');
  const wrap = sheet.querySelector('.kw-wrap');
  if (!wrap || !scaleBox) return 1;
  wrap.style.transform = 'none';
  wrap.style.zoom = '1';
  scaleBox.style.transform = 'none';
  scaleBox.style.zoom = '1';
  scaleBox.style.transformOrigin = 'top center';
  scaleBox.style.justifyContent = 'center';
  scaleBox.style.overflow = 'hidden';
  sheet.style.width = KW_A4_W_MM + 'mm';
  sheet.style.height = KW_A4_H_MM + 'mm';
  sheet.style.maxHeight = KW_A4_H_MM + 'mm';
  sheet.style.overflow = 'hidden';
  sheet.style.margin = '0 auto';
  scaleBox.style.width = KW_A4_W_MM + 'mm';
  scaleBox.style.height = KW_A4_H_MM + 'mm';
  scaleBox.style.maxHeight = KW_A4_H_MM + 'mm';
  void wrap.offsetHeight;
  const maxH = mmToPx(KW_A4_H_MM);
  const maxW = mmToPx(KW_A4_W_MM);
  const minScale = 0.28;
  const contentH = wrap.scrollHeight;
  const contentW = wrap.scrollWidth;
  let scale = Math.min(1, maxH / contentH, maxW / contentW);
  scale = Math.max(minScale, Math.floor(scale * 1000) / 1000);
  if (scale < 0.999) {
    scaleBox.style.transform = 'scale(' + scale + ')';
    scaleBox.style.transformOrigin = 'top center';
  }
  sheet.dataset.np2dFitScale = String(scale);
  return scale;
}


function formatGajiChartAxis(v) {
  const n = Number(v) || 0;
  if (Math.abs(n) >= 1e12) return (n / 1e12).toFixed(1).replace('.', ',') + ' T';
  if (Math.abs(n) >= 1e9) return (n / 1e9).toFixed(1).replace('.', ',') + ' M';
  if (Math.abs(n) >= 1e6) return (n / 1e6).toFixed(0).replace('.', ',') + ' jt';
  return n.toLocaleString('id-ID');
}


function formatGajiMatrixAmt(n) {
  const v = Number(n) || 0;
  if (v === 0) return '—';
  return formatRupiah(v);
}


function formatGajiRekDisplayAmount(n) {
  return formatRupiah(n || 0);
}


function formatKasAmount(n) {
  if (n == null || isNaN(n)) return '0,00';
  return Number(n).toLocaleString('id-ID', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}


function formatKasTahunanTglCetak(val) {
  const iso = val || getKasTahunanTglCetak();
  const d = new Date(iso + 'T12:00:00');
  if (isNaN(d.getTime())) return `Batam, ${new Date().getFullYear()}`;
  return `Batam, ${d.getDate()} ${KAS_TGL_BULAN_FULL[d.getMonth()]} ${d.getFullYear()}`;
}


function formatKasTglCetak(val) {
  const iso = val || getKasTglCetak();
  const d = new Date(iso + 'T12:00:00');
  if (isNaN(d.getTime())) return `Batam, ${new Date().getFullYear()}`;
  return `Batam, ${d.getDate()} ${KAS_TGL_BULAN_FULL[d.getMonth()]} ${d.getFullYear()}`;
}


function formatPotonganSummary(t, kategori) {
  const items = getPotonganItemsFromTransaction(t).filter(i => i.kategori === kategori && (i.jenis || i.nilai));
  if (!items.length) {
    if (kategori === 'pajak') return labelJenisPajak(t?.jenis_pajak);
    return t?.jenis_potongan || '—';
  }
  return items.map(i => i.jenis || '—').join(' · ');
}


function formatTarifPct(tarif) {
  if (tarif == null || tarif === '') return '—';
  const pct = tarif * 100;
  return (pct % 1 === 0 ? pct.toFixed(0) : pct.toFixed(2).replace('.', ',')) + '%';
}


function gajiCategoryLabel(id) {
  return GAJI_CATEGORIES.find(c => c.id === id)?.label || id;
}


function gajiChartPekerjaanColor(i) {
  return GAJI_CHART_PEKERJAAN_COLORS[i % GAJI_CHART_PEKERJAAN_COLORS.length];
}


function gajiFilterReportByJenis(report) {
  if (gajiRealisasiJenisFilter === 'all') return report;
  return report.filter(r => gajiRekRowJenis(r) === gajiRealisasiJenisFilter);
}


function gajiGetPegawaiCounts() {
  const peg = gajiStateCache?.pegawai || {};
  const pns = parseInt(peg.pns, 10) || 0;
  const pppk = parseInt(peg.pppk, 10) || 0;
  return { pns, pppk, total: pns + pppk };
}


function gajiKebBulanLabel(list) {
  if (!list?.length) return '—';
  const sorted = gajiKebSortedBulanList(list);
  if (sorted.length === 1) return GAJI_BULAN_LABELS[sorted[0]] || sorted[0];
  if (sorted.length === GAJI_BULAN_LIST.length) return 'Jan–Des';
  return gajiKebBulanRanges(sorted).map(([a, b]) => {
    const sa = GAJI_BULAN_SHORT[a] || a;
    const sb = GAJI_BULAN_SHORT[b] || b;
    return a === b ? sa : `${sa}–${sb}`;
  }).join(', ');
}


function gajiKebBulanRanges(list) {
  const sorted = gajiKebSortedBulanList(list);
  if (!sorted.length) return [];
  const ranges = [];
  let start = sorted[0], prev = sorted[0];
  let prevIdx = GAJI_BULAN_LIST.indexOf(sorted[0]);
  for (let i = 1; i < sorted.length; i++) {
    const m = sorted[i];
    const idx = GAJI_BULAN_LIST.indexOf(m);
    if (idx === prevIdx + 1) prev = m;
    else {
      ranges.push([start, prev]);
      start = prev = m;
    }
    prevIdx = idx;
  }
  ranges.push([start, prev]);
  return ranges;
}


function gajiKebJenisBadge(nama, kode) {
  const jenis = gajiRekJenis(nama, kode);
  if (jenis === 'pppk') return '<span class="gaji-jenis-badge pppk">PPPK</span>';
  if (jenis === 'pns') return '<span class="gaji-jenis-badge">PNS</span>';
  return '';
}


function gajiKebPeriodSummaryHtml(bulanList, tahun) {
  if (!bulanList?.length) return '<strong>—</strong>';
  const sorted = gajiKebSortedBulanList(bulanList);
  if (sorted.length === 1) {
    return `<strong>${GAJI_BULAN_LABELS[sorted[0]] || sorted[0]} ${tahun}</strong>`;
  }
  if (sorted.length === GAJI_BULAN_LIST.length) {
    return `<strong>Jan–Des ${tahun}</strong>`;
  }
  const badges = sorted.map(b => `<span class="gaji-keb-period-badge">${GAJI_BULAN_SHORT[b] || b}</span>`).join('');
  return `<div class="gaji-keb-period-badges">${badges}</div><strong class="gaji-keb-period-year">${tahun}</strong>`;
}


function gajiKebSortedBulanList(list) {
  return [...(list || [])].sort((a, b) => GAJI_BULAN_LIST.indexOf(a) - GAJI_BULAN_LIST.indexOf(b));
}


function gajiMatrixGrupLabel(grups) {
  const list = grups || getGajiMatrixGrups();
  if (list.length === 1) return GAJI_GRUP_LABELS[list[0]] || list[0];
  if (list.length >= 4) return 'Semua Komponen';
  return list.map(g => GAJI_GRUP_LABELS[g] || g).join(' + ');
}


function gajiNormPeriod(category, raw) {
  const s = String(raw || '').trim().toLowerCase();
  const maps = {
    gaji_pns: { jan: 'januari', feb: 'februari', mar: 'maret', thr: 'thr', april: 'april', apr: 'april', mei: 'mei', jun: 'juni', juni: 'juni', 'gaji 13': 'gaji_13', gaji13: 'gaji_13', jul: 'juli', juli: 'juli', agu: 'agustus', agustus: 'agustus', sep: 'september', okt: 'oktober', nov: 'november', des: 'desember', desember: 'desember' },
    tpp_pns: { jan: 'januari', feb: 'februari', thr: 'thr', mar: 'maret', maret: 'maret', apr: 'april', april: 'april', mei: 'mei', jun: 'juni', juni: 'juni', 'tpp 13': 'tpp_13', tpp13: 'tpp_13', jul: 'juli', agu: 'agustus', sep: 'september', sept: 'september', okt: 'oktober', nov: 'november', des: 'desember' },
  };
  const catMap = maps[category] || maps.gaji_pns;
  if (catMap[s]) return catMap[s];
  if (GAJI_BULAN_LIST.includes(s)) return s;
  return '';
}


function gajiPegawaiBadge(categoryId, count) {
  const kind = gajiPegawaiKindForCategory(categoryId);
  const n = count != null ? count : gajiPegawaiCountForCategory(categoryId);
  const cls = kind === 'PPPK' ? 'gaji-peg-badge gaji-peg-badge-pppk' : 'gaji-peg-badge';
  return `<span class="${cls}"><i class="bi bi-people-fill"></i>${Number(n).toLocaleString('id-ID')} <small>${kind}</small></span>`;
}


function gajiPegawaiCountForCategory(categoryId) {
  const { pns, pppk } = gajiGetPegawaiCounts();
  return gajiPegawaiKindForCategory(categoryId) === 'PPPK' ? pppk : pns;
}


function gajiPegawaiKindForCategory(categoryId) {
  if (['gaji_pppk', 'tpp_pppk', 'tpg_pppk', 'tamsil_pppk'].includes(categoryId)) return 'PPPK';
  return 'PNS';
}


function gajiPekerjaanRowsForBulan(pekerjaanRows, bulan, limit = 10) {
  const items = (pekerjaanRows || []).map(row => {
    const cell = (row.bulan || []).find(b => b.bulan === bulan);
    const realisasi = cell?.realisasi || 0;
    return {
      label: row.pekerjaan || row.nama || row.kode,
      kode: row.kode,
      realisasi,
    };
  }).filter(x => x.realisasi > 0).sort((a, b) => b.realisasi - a.realisasi);
  if (items.length <= limit) return items;
  const top = items.slice(0, limit - 1);
  const rest = items.slice(limit - 1).reduce((s, x) => s + x.realisasi, 0);
  if (rest > 0) top.push({ label: 'Lainnya', kode: '', realisasi: rest });
  return top;
}


function gajiRefreshRekeningChartFocus() {
  const rekeningMonthly = gajiStateCache?.dashboard?.rekening_monthly || [];
  const pekerjaanRows = gajiStateCache?.dashboard?.rekening_pekerjaan || [];
  const bulanList = rekeningMonthly.length
    ? rekeningMonthly.map(r => r.bulan)
    : GAJI_BULAN_LIST;
  const focusBulan = gajiResolveRekeningFocusBulan(bulanList);
  gajiRekeningChartFocusBulan = focusBulan;
  gajiRenderRekeningChartKPI(rekeningMonthly, focusBulan);
  gajiRenderRekeningMonthStrip(rekeningMonthly, focusBulan);
  renderGajiRekeningPekerjaanChart(pekerjaanRows, focusBulan);
  if (gajiChartRekeningMonthly) {
    gajiChartRekeningMonthly.$gajiFocusBulan = focusBulan;
    gajiChartRekeningMonthly.update();
  }
}


function gajiRekIsJaminan(r) {
  return !!(r.attached || (r.potongan && /jaminan|kesehatan|bpjs/i.test(r.nama || '')));
}


function gajiRekJenis(nama, kode) {
  const n = String(nama || '').toUpperCase();
  if (n.includes('PPPK')) return 'pppk';
  if (n.includes('PNS')) return 'pns';
  const k = String(kode || '').trim();
  if (k.endsWith('.00002') || k.endsWith('00002')) return 'pppk';
  if (k.endsWith('.00001') || k.endsWith('00001')) return 'pns';
  return '';
}


function gajiRekPctCell(persen, anggaran, realisasi) {
  const p = anggaran > 0 ? Math.min(100, (realisasi / anggaran) * 100) : (persen || 0);
  if (!anggaran && !realisasi) {
    return '<span class="gaji-rek-pct muted">—</span>';
  }
  const w = Math.max(0, Math.min(100, p)).toFixed(0);
  return `<span class="gaji-rek-pct"><span class="gaji-rek-pct-bar"><span style="width:${w}%"></span></span>${p.toFixed(1)}%</span>`;
}


function gajiRekRowBadge(r) {
  if (gajiRekIsJaminan(r)) return '<span class="gaji-jaminan-badge">Jaminan Kesehatan</span>';
  if (r.potongan) return '<span class="gaji-potongan-badge">Potongan</span>';
  return '';
}


function gajiRekRowJenis(r) {
  return (r.jenis || 'pns').toLowerCase();
}


function gajiRekTableColCount() {
  const grouped = ['tpg', 'tamsil'].includes(gajiActiveGrup);
  const hideJenis = grouped || gajiRealisasiJenisFilter !== 'all';
  return hideJenis ? 7 : 8;
}


function gajiRekeningChartGradient(ctx, chartArea) {
  const g = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
  g.addColorStop(0, 'rgba(59,130,246,.95)');
  g.addColorStop(1, 'rgba(30,58,138,.88)');
  return g;
}


function gajiRekeningSerapanColor(pct) {
  if (pct >= 90) return '#059669';
  if (pct >= 70) return '#3B82F6';
  if (pct >= 40) return '#F59E0B';
  return '#94a3b8';
}


function gajiRekeningSerapanPct(anggaran, realisasi) {
  if (!anggaran || anggaran <= 0) return 0;
  return Math.min(100, (realisasi / anggaran) * 100);
}


function gajiRenderRekeningChartKPI(rekeningMonthly, focusBulan) {
  const el = document.getElementById('gaji-chart-rekening-kpi');
  if (!el) return;
  const rows = rekeningMonthly || [];
  const totalAng = rows.reduce((s, r) => s + (r.anggaran || 0), 0);
  const totalRea = rows.reduce((s, r) => s + (r.realisasi || 0), 0);
  const totalPct = gajiRekeningSerapanPct(totalAng, totalRea);
  const focusRow = rows.find(r => r.bulan === focusBulan) || {};
  const focusAng = focusRow.anggaran || 0;
  const focusRea = focusRow.realisasi || 0;
  const focusPct = gajiRekeningSerapanPct(focusAng, focusRea);
  const focusLbl = focusRow.label_bulan || GAJI_BULAN_LABELS[focusBulan] || focusBulan;
  el.innerHTML = [
    `<div class="gaji-rek-kpi-card"><div class="lbl">Total Anggaran RAK (TA)</div><div class="val">${formatRupiah(totalAng)}</div><div class="sub">Jan–Des · seluruh rekening</div></div>`,
    `<div class="gaji-rek-kpi-card"><div class="lbl">Total Realisasi (TA)</div><div class="val">${formatRupiah(totalRea)}</div><div class="sub">Serapan kumulatif ${totalPct.toFixed(1)}%</div></div>`,
    `<div class="gaji-rek-kpi-card is-serapan"><div class="lbl">Serapan · ${escHtml(focusLbl)}</div><div class="val">${focusPct.toFixed(1)}%</div><div class="sub">${formatRupiah(focusRea)} dari ${formatRupiah(focusAng)}</div></div>`,
  ].join('');
}


function gajiRenderRekeningMonthStrip(rekeningMonthly, focusBulan) {
  const el = document.getElementById('gaji-chart-rekening-months');
  if (!el) return;
  const rows = rekeningMonthly?.length ? rekeningMonthly : GAJI_BULAN_LIST.map(b => ({ bulan: b, anggaran: 0, realisasi: 0 }));
  el.innerHTML = rows.map(row => {
    const key = row.bulan;
    const pct = gajiRekeningSerapanPct(row.anggaran, row.realisasi);
    const short = (row.label_bulan || GAJI_BULAN_LABELS[key] || key).slice(0, 3);
    const active = key === focusBulan ? ' active' : '';
    const barW = Math.max(2, Math.min(100, pct));
    const pctColor = gajiRekeningSerapanColor(pct);
    return `<button type="button" class="gaji-rek-month-card${active}" data-bulan="${escHtml(key)}" title="${escHtml(GAJI_BULAN_LABELS[key] || key)}: ${pct.toFixed(1)}%">
      <div class="m-lbl">${escHtml(short)}</div>
      <div class="m-pct" style="color:${pctColor}">${pct.toFixed(0)}%</div>
      <div class="m-bar"><span style="width:${barW}%;background:linear-gradient(90deg,${pctColor},${pctColor}99)"></span></div>
    </button>`;
  }).join('');
  el.querySelectorAll('.gaji-rek-month-card').forEach(btn => {
    btn.addEventListener('click', () => {
      gajiRekeningChartFocusBulan = btn.getAttribute('data-bulan') || '';
      gajiRefreshRekeningChartFocus();
    });
  });
}


function gajiResolveRekeningFocusBulan(bulanList) {
  const list = bulanList?.length ? bulanList : GAJI_BULAN_LIST;
  const preferred = gajiRekeningChartFocusBulan || getGajiBulan();
  return list.includes(preferred) ? preferred : (list[0] || 'januari');
}


function gajiSelisihClass(v) {
  if (v < 0) return 'gaji-kebutuhan-negatif';
  if (v > 0) return 'gaji-kebutuhan-positif';
  return '';
}


function getCatalogItem(idOrLabel) {
  return CATALOG_BY_ID[idOrLabel] || CATALOG_BY_LABEL[idOrLabel] || null;
}


function getCurrentKasBulan() {
  return KAS_BULAN_KEYS[new Date().getMonth()] || 'januari';
}


function getFilteredTransactions() {
  const q = (document.getElementById('search-input')?.value || '').toLowerCase().trim();
  const statusFilter = (document.getElementById('trx-status-filter')?.value || '').trim();
  const { start, end } = getTrxDateFilterBounds();
  return sortTransactionsNewestFirst((allTransactions || []).filter(t => {
    if (statusFilter && trxEffectiveStatus(t) !== statusFilter) return false;
    if (!trxMatchesRegisterPeriod(t, start, end)) return false;
    if (!q) return true;
    return (t.kegiatan||'').toLowerCase().includes(q) ||
    (t.penerima||'').toLowerCase().includes(q) ||
    (trxJenisLabel(t)||'').toLowerCase().includes(q) ||
    (t.no_bpk||'').toLowerCase().includes(q) ||
    (t.no_bast||'').toLowerCase().includes(q) ||
    (t.tanggal_bast||'').toLowerCase().includes(q) ||
    (t.no_kontrak||'').toLowerCase().includes(q) ||
    (t.tanggal_kontrak||'').toLowerCase().includes(q) ||
    (t.pekerjaan||'').toLowerCase().includes(q) ||
    (t.uraian||'').toLowerCase().includes(q) ||
    (t.jenis_pajak||'').toLowerCase().includes(q) ||
    (t.jenis_potongan||'').toLowerCase().includes(q) ||
    (t.potongan_pajak||[]).some(p => (p.jenis||'').toLowerCase().includes(q)) ||
    (t.ntpn||'').toLowerCase().includes(q) ||
    (t.tanggal||'').includes(q);
  }));
}


function getGajiBulan() {
  return document.getElementById('gaji-bulan-select')?.value || 'januari';
}


function getGajiKebBulanList() {
  const checks = document.querySelectorAll('#gaji-keb-months input[type=checkbox]:checked');
  const vals = Array.from(checks).map(c => c.value).filter(Boolean);
  if (vals.length) return vals;
  return [getGajiBulan()];
}


function getGajiKebFilterQuery() {
  const checks = document.querySelectorAll('#gaji-keb-checks input[type=checkbox]:checked');
  const vals = Array.from(checks).map(c => c.value).filter(Boolean);
  return vals.join(',');
}


function getGajiKebTahun() {
  const sel = document.getElementById('gaji-keb-tahun');
  return parseInt(sel?.value, 10) || gajiStateCache?.tahun || new Date().getFullYear();
}


function getGajiMatrixGrups() {
  const active = [...document.querySelectorAll('#gaji-matrix-grup-tabs .gaji-grup-tab.active')]
    .map(btn => normalizeGajiGrup(btn.dataset.grup))
    .filter(Boolean);
  return active.length ? active : ['gaji'];
}


function getKasBulan() {
  return document.getElementById('kas-bulan-select')?.value || getCurrentKasBulan();
}


function getKasTahunanPeriode() {
  return document.getElementById('kas-tahunan-periode')?.value || defaultKasTahunanPeriode();
}


function getKasTahunanTglCetak() {
  const el = document.getElementById('kas-tahunan-tgl-cetak');
  return el?.value || new Date().toISOString().slice(0, 10);
}


function getKasTglCetak() {
  const el = document.getElementById('kas-tgl-cetak');
  return el?.value || new Date().toISOString().slice(0, 10);
}


function getKwitansiPrintElement() {
  return document.querySelector('#kwitansi-print .kw-a4-sheet');
}


function getNp2dPrintElement() {
  return document.querySelector('#np2d-print .kw-a4-sheet');
}


function getPaguByPPTK(pptkName) {
  return (appSettings.rak || []).filter(r => r.pptk === pptkName).reduce((s, r) => s + (r.anggaran || 0), 0);
}


function getPendingTransactions() {
  return sortTransactionsNewestFirst(
    (allTransactions || []).filter(t => trxEffectiveStatus(t) === 'pending')
  );
}


function getPotonganItemsFromTransaction(t) {
  if (!t) return [];
  if (Array.isArray(t.potongan_pajak) && t.potongan_pajak.length) {
    return t.potongan_pajak.map(item => ({ ...item }));
  }
  const items = [];
  if (t.jenis_pajak) {
    (String(t.jenis_pajak).split(';')).map(s => s.trim()).filter(Boolean).forEach(jenis => {
      items.push({ jenis, tarif: 0, nilai: 0, kategori: 'pajak' });
    });
    if (items.length === 1 && (t.pajak || 0) > 0) items[0].nilai = t.pajak;
    else if ((t.pajak || 0) > 0 && items.length) items[0].nilai = t.pajak;
  } else if ((t.pajak || 0) > 0) {
    items.push({ jenis: 'Pajak', tarif: 0, nilai: t.pajak, kategori: 'pajak' });
  }
  if (t.jenis_potongan) {
    (String(t.jenis_potongan).split(';')).map(s => s.trim()).filter(Boolean).forEach(jenis => {
      items.push({ jenis, tarif: 0, nilai: 0, kategori: 'potongan' });
    });
    const potItems = items.filter(x => x.kategori === 'potongan');
    if (potItems.length === 1 && (t.nilai_potongan || 0) > 0) potItems[0].nilai = t.nilai_potongan;
    else if ((t.nilai_potongan || 0) > 0 && potItems.length) potItems[0].nilai = t.nilai_potongan;
  } else if ((t.nilai_potongan || 0) > 0) {
    items.push({ jenis: 'Potongan', tarif: 0, nilai: t.nilai_potongan, kategori: 'potongan' });
  }
  return items;
}


function getPotonganRowEl(idx) {
  return document.querySelector(`.potongan-row[data-idx="${idx}"]`);
}


function getPptkRunnerSet() {
  return getPptkRunnerSetForPortal(selectedPortalApp);
}


function getPptkRunnerSetForPortal(portalId) {
  const id = portalId || 'sekretariat';
  if (id === 'paud') {
    return { chars: FROZEN_RUNNER_CHARACTERS, base: '/assets/frozen-runners/', ver: FROZEN_RUNNER_ASSET_VER };
  }
  if (id === 'sd') {
    return { chars: DORAEMON_RUNNER_CHARACTERS, base: '/assets/doraemon-runners/', ver: DORAEMON_RUNNER_ASSET_VER };
  }
  if (id === 'smp') {
    return { chars: NARUTO_SMP_RUNNER_CHARACTERS, base: '/assets/naruto-smp-runners/', ver: NARUTO_SMP_RUNNER_ASSET_VER };
  }
  return { chars: OP_RUNNER_CHARACTERS, base: '/assets/op-runners/', ver: OP_RUNNER_ASSET_VER };
}



/* Restored theme/config globals (login/boot deps) */
const RACE_THEME_BY_APP = {
  paud: { title: '<i class="bi bi-snow2 me-1"></i> Wisteria Trail — Belanja PPTK', badge: '⚔ Demon Slayer Corps', wanted: '❄ ICE', empty: 'Belum ada data belanja PPTK — mulai petualangan di Hashira Trail!' },
  sd: { title: '<i class="bi bi-bell-fill me-1"></i> Hashira Trail — Belanja PPTK', badge: '⚔ Demon Slayer Corps', wanted: '🔔 DING-DONG', empty: 'Belum ada data belanja PPTK — mulai petualangan di Hashira Trail!' },
  smp: { title: '<i class="bi bi-fire me-1"></i> Hashira Trail — Belanja PPTK', badge: '⚔ Demon Slayer Corps', wanted: '🍥 NINJA', empty: 'Belum ada data belanja PPTK — mulai petualangan di Hashira Trail!' },
  sekretariat: { title: '<i class="bi bi-lightning-charge-fill me-1"></i> Hashira Trail — Belanja PPTK', badge: '⚔ Demon Slayer Corps', wanted: '☠ WANTED', empty: 'Belum ada data belanja PPTK — mulai petualangan di Hashira Trail!' },
  _default: { title: '<i class="bi bi-lightning-charge-fill me-1"></i> Hashira Trail — Belanja PPTK', badge: '⚔ Demon Slayer Corps', wanted: '⚔ SLAYER', empty: 'Belum ada data belanja PPTK — mulai petualangan di Hashira Trail!' },
};

const KAS_MAIN_CHILDREN = {
  '5.1.': ['5.1.01.', '5.1.02.', '5.1.05.', '5.1.06.'],
  '5.2.': ['5.2.02.', '5.2.03.', '5.2.04.', '5.2.05.'],
  '5.3.': ['5.3.01.'],
  '5.': ['5.1.', '5.2.', '5.3.'],
};

let kasStateCache = { rak_rows: [], imported_at: '' };

function getRaceTheme() {
  const map = (typeof RACE_THEME_BY_APP !== 'undefined' && RACE_THEME_BY_APP)
    ? RACE_THEME_BY_APP
    : { _default: { accent: '#1677ff', soft: 'rgba(22,119,255,.12)', label: 'Portal' } };
  return map[selectedPortalApp] || map._default || { accent: '#1677ff', soft: 'rgba(22,119,255,.12)', label: 'Portal' };
}


function getRealisasiDicetakDate() {
  return new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
}


function getRealisasiFilterParams() {
  const dari = document.getElementById('rls-filter-dari')?.value || '';
  const sampai = document.getElementById('rls-filter-sampai')?.value || '';
  return {
    tahun: deriveRealisasiTahun(),
    sub_kegiatan: document.getElementById('rls-filter-sub')?.value || '',
    kode_rekening: document.getElementById('rls-filter-kode')?.value || '',
    pptk: document.getElementById('rls-filter-pptk')?.value || '',
    bulan: document.getElementById('rls-filter-bulan')?.value || '',
    dari: dari && sampai && dari > sampai ? sampai : dari,
    sampai: dari && sampai && dari > sampai ? dari : sampai,
    search: document.getElementById('rls-search')?.value?.trim() || '',
    sort: realisasiSort,
    sort_dir: realisasiSortDir,
    page: realisasiPage,
    page_size: 25,
  };
}


function getRealisasiPrintMeta() {
  syncPortalPejabat();
  const f = getRealisasiFilterParams();
  const data = realisasiReportCache;
  const portalTitle = (PORTAL_APPS[selectedPortalApp]?.label || 'SIPKEU').toUpperCase();
  const tahun = f.tahun || data?.tahun_label || DB.tahun || 2026;
  const bulanLabel = f.bulan ? (document.getElementById('rls-filter-bulan')?.selectedOptions?.[0]?.text || f.bulan) : 'Semua';
  let periode = bulanLabel;
  if (f.dari || f.sampai) periode = `${f.dari || '…'} – ${f.sampai || '…'}`;
  return {
    portalTitle,
    tahun,
    f,
    periode,
    tanggal: getRealisasiDicetakDate(),
  };
}


function getRealisasiTheadHtml() {
  return `<thead><tr>
    <th style="width:3%">No</th>
    <th style="width:16%">Sub Kegiatan</th>
    <th style="width:7%">Kode Rek.</th>
    <th style="width:22%">Uraian</th>
    <th style="width:13%">PPTK</th>
    <th style="width:11%">Anggaran</th>
    <th style="width:11%">Realisasi</th>
    <th style="width:10%">Sisa</th>
    <th style="width:4%">%</th>
  </tr></thead>`;
}


function getRegisterDicetakDate() {
  const end = document.getElementById('reg-filter-sampai-tgl')?.value || '';
  if (end) return formatTanggal(end);
  return new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' });
}


function getRegisterFilteredTransactions() {
  const { start: rangeStart, end: rangeEnd } = getRegisterPeriodBounds();
  const kegiatan = document.getElementById('reg-filter-kegiatan')?.value || '';
  const sub = document.getElementById('reg-filter-sub')?.value || '';
  const pekerjaan = document.getElementById('reg-filter-pekerjaan')?.value || '';
  return (allTransactions || []).filter(t => {
    if (!trxIsApproved(t)) return false;
    if (!trxBelongsToPortal(t)) return false;
    if (!trxMatchesRegisterPeriod(t, rangeStart, rangeEnd)) return false;
    if (kegiatan && t.kegiatan !== kegiatan) return false;
    if (sub && t.sub_kegiatan !== sub) return false;
    if (pekerjaan && t.pekerjaan !== pekerjaan) return false;
    return true;
  }).sort((a, b) => normalizeTrxDateKey(a.tanggal).localeCompare(normalizeTrxDateKey(b.tanggal)) || (a.id || 0) - (b.id || 0));
}


function getRegisterPeriodBounds() {
  normalizeRegisterDateRange();
  return {
    start: document.getElementById('reg-filter-dari-tgl')?.value || '',
    end: document.getElementById('reg-filter-sampai-tgl')?.value || '',
  };
}


function getRegisterPeriodTransactions() {
  const { start, end } = getRegisterPeriodBounds();
  return (allTransactions || []).filter(t => trxIsApproved(t) && trxMatchesRegisterPeriod(t, start, end));
}


function getRegisterTheadHtml() {
  return `<thead><tr>
    <th style="width:8%">No BPK</th>
    <th style="width:5%">Tgl</th>
    <th style="width:10%">Kegiatan</th>
    <th style="width:10%">Sub Kegiatan</th>
    <th style="width:6%">Kode Rek.</th>
    <th style="width:8%">Pekerjaan</th>
    <th style="width:13%">Uraian Pekerjaan</th>
    <th style="width:8%">Penerima</th>
    <th style="width:9%">Jenis Potongan</th>
    <th style="width:7%">Nilai Bruto</th>
    <th style="width:7%">Potongan</th>
    <th style="width:7%">Nilai Netto</th>
  </tr></thead>`;
}


function getTrxDateFilterBounds() {
  normalizeTrxDateRangeFilter();
  return {
    start: document.getElementById('trx-filter-dari-tgl')?.value || '',
    end: document.getElementById('trx-filter-sampai-tgl')?.value || '',
  };
}


function goTrxPage(page) {
  const filtered = getFilteredTransactions();
  const totalPages = Math.max(1, Math.ceil(filtered.length / trxPageSize));
  trxPage = Math.min(Math.max(1, page), totalPages);
  renderTable();
}


function importRowValidForPortal(t, bpkCode) {
  const bpk = String(t.no_bpk || '').trim();
  const np2d = String(t.no_np2d || '').trim();
  if (bpk && !bpk.includes('/' + bpkCode + '/')) return false;
  if (np2d && !np2d.includes('/' + bpkCode + '/')) return false;
  return true;
}


function initGajiKebutuhanControls() {
  const tahunSel = document.getElementById('gaji-keb-tahun');
  const monthsEl = document.getElementById('gaji-keb-months');
  if (tahunSel && !tahunSel.dataset.bound) {
    tahunSel.dataset.bound = '1';
    const cur = gajiStateCache?.tahun || new Date().getFullYear();
    for (let y = cur - 1; y <= cur + 2; y++) {
      tahunSel.innerHTML += `<option value="${y}">${y}</option>`;
    }
    tahunSel.value = String(cur);
  }
  if (monthsEl && !monthsEl.dataset.bound) {
    monthsEl.dataset.bound = '1';
    const defaultBulan = getGajiBulan();
    monthsEl.innerHTML = [
      '<span class="gaji-keb-months-lbl"><i class="bi bi-calendar-check"></i> Bulan</span>',
      ...GAJI_BULAN_LIST.map(b =>
        `<label class="gaji-keb-month" title="${GAJI_BULAN_LABELS[b]}"><input type="checkbox" value="${b}" ${b === defaultBulan ? 'checked' : ''} onchange="onGajiKebPeriodChange()">${GAJI_BULAN_SHORT[b] || b}</label>`
      ),
    ].join('');
  }
  if (tahunSel && gajiStateCache?.tahun) tahunSel.value = String(gajiStateCache.tahun);
}


function initKasBulanPicker() {
  const menu = document.getElementById('kas-bulan-menu');
  if (!menu) return;
  const bulan = getKasBulan();
  if (!menu.dataset.ready) {
    menu.innerHTML = KAS_BULAN_KEYS.map(k =>
      `<button type="button" class="kas-bulan-opt kas-bulan-c-${k}${k === bulan ? ' active' : ''}" data-bulan="${k}" onclick="pickKasBulan('${k}')">${KAS_BULAN_NAMA[k]}</button>`
    ).join('');
    menu.dataset.ready = '1';
  } else {
    document.querySelectorAll('.kas-bulan-opt').forEach(b =>
      b.classList.toggle('active', b.dataset.bulan === bulan));
  }
  updateKasBulanDisplay(bulan);
}


function initKasFlameEmbers() {
  const box = document.getElementById('kas-flame-embers');
  if (!box || box.dataset.ready) return;
  box.innerHTML = Array.from({ length: 14 }, (_, i) => {
    const left = 8 + Math.random() * 84;
    const delay = (Math.random() * 2.5).toFixed(2);
    const dur = (2 + Math.random() * 2).toFixed(2);
    return `<span class="kas-flame-ember" style="left:${left}%;animation-delay:${delay}s;animation-duration:${dur}s"></span>`;
  }).join('');
  box.dataset.ready = '1';
}


function initKasTahunanPicker() {
  const jenisEl = document.getElementById('kas-tahunan-jenis');
  const periodeEl = document.getElementById('kas-tahunan-periode');
  if (!jenisEl || !periodeEl) return;
  if (!jenisEl.dataset.inited) {
    jenisEl.dataset.inited = '1';
    jenisEl.value = 'triwulan';
  }
  onKasTahunanJenisChange(false);
  if (!periodeEl.value) periodeEl.value = defaultKasTahunanPeriode();
}


function initKasTahunanTglCetak() {
  const el = document.getElementById('kas-tahunan-tgl-cetak');
  if (el && !el.value) el.value = new Date().toISOString().slice(0, 10);
}


function initKasTglCetak() {
  const el = document.getElementById('kas-tgl-cetak');
  if (el && !el.value) el.value = new Date().toISOString().slice(0, 10);
}


function initRlsCombos() {
  if (rlsCombosBound) return;
  rlsCombosBound = true;
  document.querySelectorAll('.rls-combo').forEach(wrap => {
    const selId = wrap.getAttribute('data-target');
    const sel = document.getElementById(selId);
    const input = wrap.querySelector('.rls-combo-input');
    const menu = wrap.querySelector('.rls-combo-menu');
    if (!sel || !input || !menu) return;
    const renderMenu = (q) => {
      const needle = String(q || '').toLowerCase();
      const selectedLabel = sel.selectedOptions[0]?.textContent || '';
      const query = needle && needle !== selectedLabel.toLowerCase() ? needle : '';
      const items = [...sel.options].filter(o => !query || o.textContent.toLowerCase().includes(query) || o.value.toLowerCase().includes(query));
      menu.innerHTML = items.length
        ? items.slice(0, 80).map(o => `<div class="rls-combo-item" data-value="${escapeHtmlRegister(o.value)}">${escapeHtmlRegister(o.textContent)}</div>`).join('')
        : '<div class="rls-combo-item disabled">Tidak ada hasil</div>';
      closeAllRlsComboMenus(menu);
      menu.hidden = false;
      setRlsFilterPanelOpen(true);
      positionRlsComboMenu(wrap, menu);
    };
    input.addEventListener('focus', () => renderMenu(''));
    input.addEventListener('input', () => renderMenu(input.value));
    menu.addEventListener('mousedown', (e) => {
      const item = e.target.closest('.rls-combo-item');
      if (!item || item.classList.contains('disabled')) return;
      e.preventDefault();
      sel.value = item.getAttribute('data-value') || '';
      input.value = item.textContent;
      menu.hidden = true;
      resetRlsComboMenu(menu);
      setRlsFilterPanelOpen(false);
      realisasiPage = 1;
      if (selId === 'rls-filter-sub') onRealisasiSubChange();
      else scheduleRealisasiLoad();
    });
    input.addEventListener('blur', () => {
      setTimeout(() => {
        menu.hidden = true;
        resetRlsComboMenu(menu);
        setRlsFilterPanelOpen(false);
      }, 160);
      const match = [...sel.options].find(o => o.textContent === input.value || o.value === input.value);
      if (match) {
        sel.value = match.value;
        input.value = match.textContent;
      } else {
        input.value = sel.selectedOptions[0]?.textContent || '';
      }
    });
  });
  window.addEventListener('resize', () => {
    document.querySelectorAll('.rls-combo-menu:not([hidden])').forEach(menu => {
      const wrap = menu._rlsComboHome || menu.closest('.rls-combo');
      if (wrap) positionRlsComboMenu(wrap, menu);
    });
  });
  document.addEventListener('scroll', () => {
    document.querySelectorAll('.rls-combo-menu:not([hidden])').forEach(menu => {
      const wrap = menu._rlsComboHome || menu.closest('.rls-combo');
      if (wrap) positionRlsComboMenu(wrap, menu);
    });
  }, true);
}


function isGajiRakAnggaranWorkbook(wb) {
  const sn = wb.SheetNames.find(n => String(n).toUpperCase().includes('RAK'));
  if (!sn) return false;
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' });
  const hdr = findGajiRakHeaderIndices(rows);
  if (!hdr) return false;
  for (let ri = hdr.headerRow + 1; ri < rows.length; ri++) {
    const kode = String(rows[ri]?.[hdr.iKode] || '').trim();
    if (kode.startsWith('5.1.01.')) return true;
  }
  return false;
}


function isIwpPotonganItem(item) {
  if (!item) return false;
  if (resolveCatalogIdFromItem(item) === 'iwp') return true;
  const j = String(item.jenis || '').toLowerCase();
  return j.includes('iuran wajib pegawai') || j.includes('(iwp)');
}


function isKasRealisasiLocked() {
  return !!kasStateCache.realisasi_locked;
}


function isPpnCatalog(catalogItem) {
  return catalogItem?.base === 'dpp';
}


function isPpnPotonganItem(item) {
  if (!item || item.kategori !== 'pajak') return false;
  const c = getCatalogItem(resolveCatalogIdFromItem(item));
  return isPpnCatalog(c) || /^PPN\s*—/i.test(item.jenis || '');
}


function kasComputePenRealisasiMap(mainMap, penDetails) {
  const pen5102 = kasPenDetailLeafKodes().reduce((s, k) => s + (penDetails[k] || 0), 0);
  const penMap = {
    '5.1.01.': mainMap['5.1.01.'] || 0,
    '5.1.02.': pen5102,
    '5.1.05.': mainMap['5.1.05.'] || 0,
    '5.1.06.': mainMap['5.1.06.'] || 0,
  };
  penMap['5.1.'] = kasSumChildRealisasi(penMap, KAS_PEN_CHILDREN['5.1.']);
  penMap['5.3.01.'] = mainMap['5.3.01.'] || 0;
  penMap['5.3.'] = penMap['5.3.01.'];
  penMap['5.'] = kasSumChildRealisasi(penMap, KAS_PEN_CHILDREN['5.']);
  penMap['TOTAL_PEN'] = penMap['5.'];
  penMap['TOTAL_SERAPAN'] = (mainMap['5.'] || 0) - penMap['TOTAL_PEN'];
  return penMap;
}


function kasDetailCumSisa(rak, kode, bulan) {
  const idx = KAS_BULAN_KEYS.indexOf(bulan);
  if (idx < 0) return { cumAng: 0, cumReal: 0 };
  let cumAng = 0, cumReal = 0;
  for (let i = 0; i <= idx; i++) {
    const m = KAS_BULAN_KEYS[i];
    cumAng += kasRakAngkas(rak, m);
    cumReal += (kasStateCache.realisasi?.[m]?.[kode]) || 0;
  }
  return { cumAng, cumReal };
}


function kasDetailCumSisaToIdx(rak, kode, toIdx, state) {
  let cumAng = 0, cumReal = 0;
  for (let i = 0; i <= toIdx; i++) {
    const m = KAS_BULAN_KEYS[i];
    cumAng += kasRakAngkas(rak, m);
    cumReal += kasGetStoredRealisasiFromState(state, m, kode);
  }
  return { cumAng, cumReal };
}


function kasExcelBlank() {
  return ['', '', '', '', '', '', '', ''];
}


function kasExcelFormatNumbers(ws, dataStart, dataLen) {
  const numCols = [3, 4, 5, 6, 7];
  for (let R = dataStart; R < dataLen; R++) {
    numCols.forEach(C => {
      const addr = XLSX.utils.encode_cell({ r: R, c: C });
      if (ws[addr] && typeof ws[addr].v === 'number') {
        ws[addr].t = 'n';
        ws[addr].z = '#,##0.00';
      }
    });
  }
}


function kasExcelNumFromDisplay(v) {
  if (v == null || v === '') return 0;
  if (typeof v === 'number') return v;
  let s = String(v).replace('%', '').trim();
  const neg = /^\(.*\)$/.test(s);
  if (neg) s = s.replace(/[()]/g, '');
  const n = parseKasNumber(s);
  return neg ? -n : n;
}


function kasExcelPushHeader(data, bl, merges, metaKey = 'BULAN') {
  for (let i = 0; i < 3; i++) data.push(kasExcelBlank());
  const t0 = data.length;
  data.push(['REALISASI ANGGARAN KAS BELANJA', '', '', '', '', '', '', '']);
  data.push(['DINAS PENDIDIKAN KOTA BATAM', '', '', '', '', '', '', '']);
  data.push(['TAHUN ANGGARAN 2026', '', '', '', '', '', '', '']);
  merges.push(
    { s: { r: t0, c: 0 }, e: { r: t0, c: 7 } },
    { s: { r: t0 + 1, c: 0 }, e: { r: t0 + 1, c: 7 } },
    { s: { r: t0 + 2, c: 0 }, e: { r: t0 + 2, c: 7 } },
  );
  data.push(kasExcelBlank());
  data.push(kasExcelBlank());
  data.push(['SKPD', ':', 'DINAS PENDIDIKAN', '', '', '', '', '']);
  data.push([metaKey, ':', bl, '', '', '', '', '']);
  data.push(kasExcelBlank());
  data.push(kasExcelBlank());
}


function kasExcelPushRekon(data, rekonOverride) {
  data.push(kasExcelBlank());
  data.push(kasExcelBlank());
  const { anggaranKasSD, realisasiSD } = rekonOverride || kasRekonValues();
  data.push(['REKONSILIASI BPKAD', '', '', '', '', '', '', '']);
  data.push(['ANALIS KEUANGAN PUSAT DAN DAERAH', '', '', '', '', '', '', '']);
  data.push(['', '', '', '', '', '', formatKasAmount(anggaranKasSD), '']);
  data.push(kasExcelBlank());
  data.push(kasExcelBlank());
  data.push(kasExcelBlank());
  data.push(['KASUBID AKUNTANSI', '', '', '', '', '', '', '']);
  data.push(['', '', '', '', '', '', formatKasAmount(realisasiSD), '']);
  data.push(kasExcelBlank());
  data.push(kasExcelBlank());
  for (let i = 0; i < 3; i++) data.push(kasExcelBlank());
}


function kasExcelPushRows(data, rows, pen) {
  rows.forEach(r => data.push(kasExcelRowValues(r, pen)));
}


function kasExcelPushTableHeader(data, bl, opts, merges) {
  if (opts.pengecualian) {
    const pr = data.length;
    data.push(['PENGECUALIAN', '', '', '', '', '', '', '']);
    merges.push({ s: { r: pr, c: 0 }, e: { r: pr, c: 7 } });
  }
  const col4 = opts.periodMode ? 'ANGGARAN KAS PERIODE INI' : 'ANGGARAN KAS BULAN INI';
  const col5 = opts.periodMode ? 'REALISASI PERIODE INI' : 'REALISASI BULAN INI';
  const col6 = opts.periodMode ? 'SISA ANGGARAN KAS S/D AKHIR PERIODE' : 'SISA ANGGARAN KAS S/D BULAN INI';
  const h1 = data.length;
  data.push(['KODE REKENING', 'URAIAN', '', bl, '', '', '', '']);
  data.push(['', '', 'SISA ANGGARAN KAS BULAN LALU', col4, col5, col6, '%', '']);
  data.push(kasExcelBlank());
  data.push(['1', '2', '', '3', '4', '5', '6=(3+4)-5', '7=5/4*100']);
  merges.push(
    { s: { r: h1, c: 0 }, e: { r: h1 + 1, c: 0 } },
    { s: { r: h1, c: 1 }, e: { r: h1 + 1, c: 2 } },
    { s: { r: h1, c: 3 }, e: { r: h1, c: 7 } },
  );
  return h1;
}


function kasExcelPushTtd(data, merges) {
  const ttdCol = 5;
  const t0 = data.length;
  data.push(kasExcelBlank());
  data.push(kasExcelBlank());
  const row = () => kasExcelBlank();
  const put = (text) => {
    const r = row();
    r[ttdCol] = text;
    data.push(r);
  };
  put(formatKasTglCetak());
  put('PENGGUNA ANGGARAN');
  data.push(kasExcelBlank());
  data.push(kasExcelBlank());
  put('Hendri Arulan, S.Pd., M.M');
  put('NIP. 19670719 199103 1 009');
  merges.push(
    { s: { r: t0 + 2, c: ttdCol }, e: { r: t0 + 2, c: 7 } },
    { s: { r: t0 + 3, c: ttdCol }, e: { r: t0 + 3, c: 7 } },
    { s: { r: t0 + 6, c: ttdCol }, e: { r: t0 + 6, c: 7 } },
    { s: { r: t0 + 7, c: ttdCol }, e: { r: t0 + 7, c: 7 } },
  );
}


function kasExcelRowValues(r, pen) {
  const isTotal = (r.uraian || '').startsWith('TOTAL');
  if (pen) {
    const hideKode = isTotal || (r.afterTotal && !kasPenIsSewaHotel(r));
    const { c3, c4, c5, c6, c7 } = kasPenRowCells(r);
    return [
      hideKode ? '' : (r.kode || ''),
      '',
      r.uraian || '',
      kasExcelNumFromDisplay(c3),
      kasExcelNumFromDisplay(c4),
      kasExcelNumFromDisplay(c5),
      kasExcelNumFromDisplay(c6),
      kasExcelNumFromDisplay(c7),
    ];
  }
  const hideKode = isTotal || r.uraian === 'TOTAL BELANJA';
  return [
    hideKode ? '' : (r.kode || ''),
    '',
    r.uraian || '',
    r.sisa_bulan_lalu ?? 0,
    r.anggaran_kas ?? 0,
    r.realisasi ?? 0,
    r.sisa_sd ?? 0,
    r.persen ?? 0,
  ];
}


function kasFindRak(kode, rakMap) {
  if (rakMap[kode]) return rakMap[kode];
  const rows = kasStateCache.rak_rows || [];
  let found = rows.find(r => r.kode_rekening === kode);
  if (found) return found;
  const parts = kode.split('.');
  const last = parts[parts.length - 1];
  if (/^\d+$/.test(last)) {
    const padded = parts.slice(0, -1).concat(last.padStart(5, '0')).join('.');
    if (padded !== kode) {
      return rakMap[padded] || rows.find(r => r.kode_rekening === padded) || null;
    }
  }
  return null;
}


function kasFormatPenCell(v) {
  if (v === '' || v == null || v === 0 || (typeof v === 'number' && Math.abs(v) < 0.005)) return formatKasAmount(0);
  if (typeof v === 'number' && v < 0) return '(' + formatKasAmount(Math.abs(v)) + ')';
  return formatKasAmount(v);
}


function kasFormatPenPct(v) {
  if (v === '' || v == null || v === 0 || (typeof v === 'number' && Math.abs(v) < 0.005)) return '0,00';
  return Number(v).toFixed(2);
}


function kasGetStoredRealisasi(kode) {
  const bulan = getKasBulan();
  return (kasStateCache.realisasi?.[bulan]?.[kode]) || 0;
}


function kasGetStoredRealisasiFromState(state, bulan, kode) {
  return (state.realisasi?.[bulan]?.[kode]) || 0;
}


function kasGundamLiftHeight(value, maxScale, chartH) {
  if (maxScale <= 0) return 0;
  return Math.max(10, (value / maxScale) * chartH);
}


function kasHashiraIconSize(ratio, colW, chartH) {
  const capped = Math.min(Math.max(ratio, 0), 1.25);
  const eased = Math.pow(Math.min(capped, 1), 0.62) + (capped > 1 ? (capped - 1) * 0.08 : 0);
  const maxByCol = Math.max(55, colW * 0.88);
  const maxByChart = Math.max(65, chartH * 0.475);
  const maxPx = Math.min(maxByCol, maxByChart);
  const minPx = Math.min(60, maxPx * 0.58);
  const size = minPx + Math.min(eased, 1.12) * (maxPx - minPx);
  return size * KAS_HASHIRA_ICON_SCALE;
}


function kasMainRealisasiEditable(r) {
  return KAS_MAIN_LEAF_KODES.includes(r.kode);
}


function kasMonthHasData(data, bulan) {
  if (!data) return false;
  let ang = 0;
  for (const r of (data.rak_rows || [])) {
    ang += (r.bulan && r.bulan[bulan]) || 0;
  }
  if (ang > 0) return true;
  const rm = data.realisasi && data.realisasi[bulan];
  if (rm) {
    for (const k in rm) { if (rm[k]) return true; }
  }
  return false;
}


function kasPctClass(p) {
  if (p >= 100) return 'kas-pct-over';
  if (p >= 75) return 'kas-pct-warn';
  return 'kas-pct-ok';
}


function kasPdfFilename() {
  const bulan = getKasBulan();
  const bl = KAS_BULAN_NAMA[bulan] || bulan;
  return `Angkas Belanja 2026 - ${bl}.pdf`;
}


function kasPenAggDetails(details) {
  let ang = 0, sisa = 0, real = 0, sisaLalu = 0, hasSisa = false;
  details.forEach(d => {
    ang += d.anggaran_kas || 0;
    real += d.realisasi || 0;
    sisaLalu += d.sisa_bulan_lalu || 0;
    if (d.sisa_sd != null) { sisa += d.sisa_sd || 0; hasSisa = true; }
    else if (d.anggaran_kas) sisa += (d.anggaran_kas || 0) - (d.realisasi || 0);
  });
  if (!hasSisa && !sisa && ang) sisa = ang - real;
  const persen = ang > 0 ? (real / ang) * 100 : 0;
  return { anggaran_kas: ang, sisa_sd: sisa, realisasi: real, sisa_bulan_lalu: sisaLalu, persen };
}


function kasPenDetailForPeriod(tpl, fromIdx, toIdx, rakMap, state) {
  const rak = kasFindRak(tpl.kode, rakMap);
  let angkas = 0, realisasi = 0;
  for (let i = fromIdx; i <= toIdx; i++) {
    const m = KAS_BULAN_KEYS[i];
    angkas += kasRakAngkas(rak, m);
    realisasi += kasGetStoredRealisasiFromState(state, m, tpl.kode);
  }
  const uraian = (rak && (rak.nama_rekening || rak.nama_sub_kegiatan)) ? (rak.nama_rekening || rak.nama_sub_kegiatan).trim() : tpl.uraian;
  if (tpl.angOnly) {
    return { kode: tpl.kode, uraian, level: 3, isDetail: true, angOnly: true,
      sisa_bulan_lalu: null, anggaran_kas: angkas, realisasi: null, sisa_sd: null, persen: null };
  }
  const { cumAng, cumReal } = kasDetailCumSisaToIdx(rak, tpl.kode, toIdx, state);
  const sisaSd = (cumAng || cumReal) ? (cumAng - cumReal) : null;
  const sisaLalu = sisaSd != null ? (sisaSd - (angkas - realisasi)) : null;
  const persen = angkas > 0 ? (realisasi / angkas) * 100 : null;
  return { kode: tpl.kode, uraian, level: 3, isDetail: true,
    sisa_bulan_lalu: sisaLalu, anggaran_kas: angkas, realisasi, sisa_sd: sisaSd, persen };
}


function kasPenDetailFromTemplate(tpl, bulan, rakMap) {
  const rak = kasFindRak(tpl.kode, rakMap);
  const angkas = kasRakAngkas(rak, bulan);
  const uraian = (rak && (rak.nama_rekening || rak.nama_sub_kegiatan)) ? (rak.nama_rekening || rak.nama_sub_kegiatan).trim() : tpl.uraian;
  if (tpl.angOnly) {
    return { kode: tpl.kode, uraian, level: 3, isDetail: true, angOnly: true,
      sisa_bulan_lalu: null, anggaran_kas: angkas, realisasi: null, sisa_sd: null, persen: null };
  }
  const realisasi = kasGetStoredRealisasi(tpl.kode);
  const { cumAng, cumReal } = kasDetailCumSisa(rak, tpl.kode, bulan);
  const sisaSd = (cumAng || cumReal) ? (cumAng - cumReal) : null;
  // Sisa bulan lalu = sisa s/d bulan ini dikurangi mutasi bulan ini (angkas - realisasi).
  const sisaLalu = sisaSd != null ? (sisaSd - (angkas - realisasi)) : null;
  const persen = angkas > 0 ? (realisasi / angkas) * 100 : null;
  return { kode: tpl.kode, uraian, level: 3, isDetail: true,
    sisa_bulan_lalu: sisaLalu, anggaran_kas: angkas, realisasi, sisa_sd: sisaSd, persen };
}


function kasPenDetailLeafKodes() {
  return KAS_PEN_DETAIL_ROWS.filter(r => !r.angOnly).map(r => r.kode);
}


function kasPenHierarchyRow(def, vals) {
  const ang = vals.anggaran_kas || 0;
  const real = vals.realisasi || 0;
  const sisaLalu = vals.sisa_bulan_lalu || 0;
  const sisaSd = vals.sisa_sd != null ? vals.sisa_sd : (sisaLalu + ang - real);
  const persen = ang > 0 ? (real / ang) * 100 : 0;
  return {
    kode: def.kode, uraian: def.uraian, level: def.level, isDetail: false,
    sisa_bulan_lalu: sisaLalu, anggaran_kas: ang, realisasi: real,
    sisa_sd: sisaSd, persen,
  };
}


function kasPenIsSewaHotel(r) {
  return r && r.kode === KAS_PEN_SEWA_HOTEL_KODE;
}


function kasPenMainRowVals(kode, bulan, rakMap) {
  const main = kasReportRowForKode(kode);
  const ang = main.anggaran_kas || kasRakAngkas(rakMap[kode], bulan);
  const real = main.realisasi || kasGetStoredRealisasi(kode);
  const sisaLalu = main.sisa_bulan_lalu || 0;
  const sisaSd = sisaLalu + ang - real;
  const persen = ang > 0 ? (real / ang) * 100 : 0;
  return { anggaran_kas: ang, sisa_sd: sisaSd, realisasi: real, sisa_bulan_lalu: sisaLalu, persen };
}


function kasPenMainRowValsPeriod(kode, reportCache) {
  const main = reportCache.find(r => r.kode === kode) || {};
  const ang = +(main.anggaran_kas || 0);
  const real = +(main.realisasi || 0);
  const sisaLalu = +(main.sisa_bulan_lalu || 0);
  const sisaSd = main.sisa_sd != null ? +main.sisa_sd : (sisaLalu + ang - real);
  const persen = ang > 0 ? (real / ang) * 100 : 0;
  return { anggaran_kas: ang, sisa_sd: sisaSd, realisasi: real, sisa_bulan_lalu: sisaLalu, persen };
}


function kasPenRealisasiEditable(r) {
  if (!r.isDetail || !r.kode) return false;
  if (kasPenIsSewaHotel(r)) return true;
  return !r.angOnly && !r.afterTotal;
}


function kasPenRowCells(r) {
  const z = formatKasAmount(0);
  const zp = kasFormatPenPct(0);
  if (kasPenIsSewaHotel(r)) {
    return {
      c3: z, c4: kasFormatPenCell(r.anggaran_kas),
      c5: kasFormatPenCell(r.realisasi), c6: z, c7: zp,
    };
  }
  if (r.afterTotal || r.angOnly) {
    return {
      c3: z, c4: kasFormatPenCell(r.anggaran_kas),
      c5: z, c6: z, c7: zp,
    };
  }
  if (r.uraian === 'TOTAL BELANJA PENGECUALIAN') {
    return {
      c3: kasFormatPenCell(r.sisa_bulan_lalu), c4: kasFormatPenCell(r.anggaran_kas),
      c5: kasFormatPenCell(r.realisasi), c6: kasFormatPenCell(r.sisa_sd),
      c7: kasFormatPenPct(r.persen),
    };
  }
  if (r.uraian === 'TOTAL SERAPAN ANGGARAN') {
    return {
      c3: kasFormatPenCell(r.sisa_bulan_lalu), c4: kasFormatPenCell(r.anggaran_kas),
      c5: kasFormatPenCell(r.realisasi), c6: kasFormatPenCell(r.sisa_sd),
      c7: kasFormatPenPct(r.persen),
    };
  }
  if (r.isDetail) {
    return {
      c3: kasFormatPenCell(r.sisa_bulan_lalu),
      c4: kasFormatPenCell(r.anggaran_kas),
      c5: kasFormatPenCell(r.realisasi),
      c6: kasFormatPenCell(r.sisa_sd),
      c7: kasFormatPenPct(r.persen),
    };
  }
  return {
    c3: kasFormatPenCell(r.sisa_bulan_lalu),
    c4: kasFormatPenCell(r.anggaran_kas),
    c5: kasFormatPenCell(r.realisasi),
    c6: kasFormatPenCell(r.sisa_sd),
    c7: kasFormatPenPct(r.persen),
  };
}


function kasRakAngkas(rak, bulan) {
  return (rak && rak.bulan && rak.bulan[bulan]) ? (rak.bulan[bulan] || 0) : 0;
}


function kasRakMap() {
  return kasRakMapFromState(kasStateCache);
}


function kasRakMapFromState(state) {
  const m = {};
  (state?.rak_rows || []).forEach(r => {
    const k = r.kode_rekening;
    if (!k) return;
    if (!m[k]) {
      m[k] = { ...r, bulan: { ...(r.bulan || {}) }, anggaran: r.anggaran || 0 };
    } else {
      const dst = m[k];
      dst.anggaran = (dst.anggaran || 0) + (r.anggaran || 0);
      const src = r.bulan || {};
      for (const bln in src) dst.bulan[bln] = (dst.bulan[bln] || 0) + (src[bln] || 0);
      if (!dst.nama_rekening && r.nama_rekening) dst.nama_rekening = r.nama_rekening;
      if (!dst.nama_sub_kegiatan && r.nama_sub_kegiatan) dst.nama_sub_kegiatan = r.nama_sub_kegiatan;
    }
  });
  return m;
}


function kasReadMainRealisasiFromDOM() {
  const map = {};
  document.querySelectorAll('#kas-realisasi-body .kas-realisasi-main-input').forEach(inp => {
    map[inp.dataset.kode] = parseKasNumber(inp.value);
  });
  Object.keys(KAS_MAIN_CHILDREN).forEach(parent => {
    map[parent] = kasSumChildRealisasi(map, KAS_MAIN_CHILDREN[parent]);
  });
  return map;
}


function kasReadPenRealisasiFromDOM() {
  const map = {};
  document.querySelectorAll('#kas-realisasi-pen-body .kas-realisasi-pen-input').forEach(inp => {
    map[inp.dataset.kode] = parseKasNumber(inp.value);
  });
  return map;
}


function kasRealisasiCellHtml(kode, value, editable, locked, extraClass) {
  const lockCls = locked ? ' kas-input-locked' : '';
  const ro = locked ? ' readonly' : '';
  const cls = extraClass || ' kas-realisasi-main-input';
  if (editable) {
    return `<input type="text" class="kas-input kas-realisasi-input manual-numeric${cls}${lockCls}" data-kode="${kode}" value="${formatKasAmount(value)}" oninput="recalcKasAllTables()"${ro} title="Input manual realisasi" />`;
  }
  return `<span class="kas-realisasi-calc" data-kode="${kode}" title="Dihitung otomatis (rumus penjumlahan)">${formatKasAmount(value)}</span>`;
}


function kasRekonBlockHTML(rekonOverride) {
  const { anggaranKasSD, realisasiSD } = rekonOverride || kasRekonValues();
  return `<div class="kp-rekon">
    <p class="kp-rekon-title">REKONSILIASI BPKAD</p>
    <div class="kp-rekon-rows">
      <div class="kp-rekon-row">
        <div class="kp-rekon-row-title">ANALIS KEUANGAN PUSAT DAN DAERAH</div>
        <div class="kp-rekon-row-val">${formatKasAmount(anggaranKasSD)}</div>
      </div>
      <div class="kp-rekon-row">
        <div class="kp-rekon-row-title">KASUBID AKUNTANSI</div>
        <div class="kp-rekon-row-val">${formatKasAmount(realisasiSD)}</div>
      </div>
    </div>
  </div>`;
}


function kasRekonValues() {
  // Mengikuti baris TOTAL BELANJA pada laporan (bukan kumulatif):
  // ANALIS KEUANGAN = kolom "Anggaran Kas Bulan Ini" (anggaran_kas).
  // KASUBID AKUNTANSI = kolom "Realisasi" (realisasi).
  const t = kasReportCache.find(r => r.uraian === 'TOTAL BELANJA') || {};
  const anggaranKasSD = t.anggaran_kas || 0;
  const realisasiSD = t.realisasi || 0;
  return { anggaranKasSD, realisasiSD };
}


function kasReportRowBalanced(r) {
  const sisaLalu = +(r.sisa_bulan_lalu || 0);
  const ang = +(r.anggaran_kas || 0);
  const real = +(r.realisasi || 0);
  const sisaSd = +(r.sisa_sd || 0);
  return Math.abs(sisaSd - (sisaLalu + ang - real)) < 0.02;
}


function kasReportRowForKode(kode) {
  return kasReportCache.find(r => r.kode === kode) || {};
}


function kasRowsToHTML(rows, opts = {}) {
  const pen = opts.pengecualian;
  const fmtStd = (v) => formatKasAmount(v ?? 0);
  const fmtPctStd = (v) => kasFormatPenPct(v ?? 0);
  return rows.map(r => {
    const isTotal = (r.uraian || '').startsWith('TOTAL');
    const hideKode = isTotal || (r.uraian === 'TOTAL BELANJA');
    const lvl = isTotal ? 'row-total' : (r.afterTotal ? 'lvl-detail after-total' : (r.isDetail ? 'lvl-detail' : 'lvl-' + (r.level || 0)));
    let c3, c4, c5, c6, c7;
    if (pen) {
      ({ c3, c4, c5, c6, c7 } = kasPenRowCells(r));
    } else {
      c3 = fmtStd(r.sisa_bulan_lalu);
      c4 = fmtStd(r.anggaran_kas);
      c5 = fmtStd(r.realisasi);
      c6 = fmtStd(r.sisa_sd);
      c7 = fmtPctStd(r.persen);
    }
    return `<tr class="${lvl}">
      <td class="col-kode">${hideKode ? '' : (r.kode || '')}</td>
      <td class="col-urai">${r.uraian || ''}</td>
      <td class="col-num">${c3}</td>
      <td class="col-num">${c4}</td>
      <td class="col-num">${c5}</td>
      <td class="col-num">${c6}</td>
      <td class="col-num">${c7}</td>
    </tr>`;
  }).join('');
}


function kasSumChildRealisasi(map, children) {
  return children.reduce((s, k) => s + (map[k] || 0), 0);
}


function kasTableHeadHTML(bl, opts = {}) {
  const penTitle = opts.pengecualian
    ? `<tr><th colspan="7" class="kp-pen-title">PENGECUALIAN</th></tr>`
    : '';
  const col4 = opts.periodMode ? 'PERIODE INI' : 'BULAN INI';
  const col5 = opts.periodMode ? 'PERIODE INI' : 'BULAN INI';
  const col6 = opts.periodMode ? 'S/D AKHIR<br>PERIODE' : 'S/D BULAN INI';
  const col3 = opts.periodMode ? 'SISA AWAL<br>PERIODE' : 'BULAN LALU';
  return `<thead>
      ${penTitle}
      <tr class="kp-th-main">
        <th rowspan="2" class="col-kode">KODE<br>REKENING</th>
        <th rowspan="2" class="col-urai">URAIAN</th>
        <th colspan="5">${bl}</th>
      </tr>
      <tr class="kp-th-main">
        <th class="col-num">SISA ANGGARAN KAS<br>${col3}</th>
        <th class="col-num">ANGGARAN KAS<br>${col4}</th>
        <th class="col-num">REALISASI<br>${col5}</th>
        <th class="col-num">SISA ANGGARAN KAS<br>${col6}</th>
        <th class="col-num">%</th>
      </tr>
      <tr class="kp-th-idx">
        <th class="col-kode">1</th>
        <th class="col-urai">2</th>
        <th class="col-num">3</th>
        <th class="col-num">4</th>
        <th class="col-num">5</th>
        <th class="col-num">6=(3+4)-5</th>
        <th class="col-num">7=5/4×100</th>
      </tr>
    </thead>`;
}


function kasTahunanPdfFilename() {
  const pl = (kasTahunanStateCache.periode_label || 'Laporan').replace(/[^\w\s-]/g, '').trim();
  return `Angkas Belanja 2026 - ${pl}.pdf`;
}


function kasTahunanPeriodRangeLabel(fromBulan, toBulan) {
  const a = KAS_BULAN_LABEL[fromBulan] || fromBulan;
  const b = KAS_BULAN_LABEL[toBulan] || toBulan;
  return `${a} s/d ${b}`;
}


function kasTahunanRekonValues() {
  const t = kasTahunanReportCache.find(r => r.uraian === 'TOTAL BELANJA') || {};
  return { anggaranKasSD: t.anggaran_kas || 0, realisasiSD: t.realisasi || 0 };
}


function kasTitleBlockHTML(bl, opts = {}) {
  const metaKey = opts.metaKey || 'BULAN';
  const periodBadge = opts.periodRange
    ? `<p class="kp-period-badge">${opts.periodRange}</p>`
    : '';
  return `<div class="kp-title">
    <div class="kp-logo"><img src="/assets/logo-batam.png?v=3" alt="Logo Pemerintah Kota Batam" /></div>
    <h4>REALISASI ANGGARAN KAS BELANJA</h4>
    <p>DINAS PENDIDIKAN KOTA BATAM</p>
    <p>TAHUN ANGGARAN 2026</p>
    ${periodBadge}
  </div>
  <div class="kp-meta">
    <div><strong>SKPD</strong>&nbsp;&nbsp;&nbsp;&nbsp;: DINAS PENDIDIKAN</div>
    <div><strong>${metaKey}</strong>&nbsp;&nbsp;&nbsp;: ${bl}</div>
  </div>`;
}


function kasUpdateRowSisaPct(tr, sisaLalu, anggaran, realisasi) {
  if (!tr) return;
  const sisa = sisaLalu + anggaran - realisasi;
  const pct = anggaran > 0 ? (realisasi / anggaran) * 100 : 0;
  const sisaEl = tr.querySelector('.kas-calc-sisa');
  const pctEl = tr.querySelector('.kas-calc-pct');
  if (sisaEl) sisaEl.textContent = formatKasAmount(sisa);
  if (pctEl) {
    pctEl.textContent = pct.toFixed(2) + '%';
    pctEl.className = 'kas-num kas-calc-pct ' + kasPctClass(pct);
  }
}


function kodeMapOptionsForCatalog(catalogId) {
  const c = getCatalogItem(catalogId);
  return c ? (KAP_KJS_BY_GROUP[c.group] || null) : null;
}


function kwitansiPdfFilename() {
  return (kwitansiFilenameBase || 'Kwitansi_SIPKEU').slice(0, 100) + '.pdf';
}


function labelJenisPajak(jenis) {
  if (!jenis) return '—';
  return String(jenis).split(';').map(s => s.trim()).filter(Boolean).join(' · ') || '—';
}


function layoutHashiraColumns(items, chartW, chartH, gapPx) {
  const n = items.length;
  const pad = 24;
  const colW = Math.max(56, (chartW - pad - gapPx * Math.max(0, n - 1)) / n);
  const maxIconInCol = colW * 0.98;
  const minIconPx = 55;
  const layouts = items.map((item, i) => {
    const ratio = item.ratio;
    let icon = Math.min(kasHashiraIconSize(ratio, colW, chartH), maxIconInCol);
    const lift = Math.max(0, item.reaH - 2);
    const headroom = chartH - lift - 30;
    if (icon > headroom) icon = Math.max(minIconPx, headroom);
    const aura = icon * (0.95 + Math.min(ratio, 1.4) * 0.35);
    return { ...item, i, colW, icon, lift, aura, ratio };
  });

  for (let pass = 0; pass < 3; pass++) {
    for (let i = 0; i < layouts.length - 1; i++) {
      const a = layouts[i];
      const b = layouts[i + 1];
      const aTop = a.lift + a.icon;
      const bTop = b.lift + b.icon;
      const overlapTop = Math.min(aTop, bTop);
      const minTop = Math.max(a.icon, b.icon) * 0.55;
      if (overlapTop > chartH - 24 && a.icon > minTop) {
        a.icon = Math.max(minTop, a.icon - 6);
        a.aura = a.icon * (0.95 + Math.min(a.ratio, 1.4) * 0.35);
      }
      if (overlapTop > chartH - 24 && b.icon > minTop) {
        b.icon = Math.max(minTop, b.icon - 6);
        b.aura = b.icon * (0.95 + Math.min(b.ratio, 1.4) * 0.35);
      }
    }
  }
  return layouts;
}


async function loadDashboard(force = false) {
  const portal = selectedPortalApp;
  const now = Date.now();
  let data = null;
  if (!force && dashboardFetchCache.portal === portal && dashboardFetchCache.data && now - dashboardFetchCache.ts < DATA_CACHE_MS) {
    data = dashboardFetchCache.data;
  }
  const [, res] = await Promise.all([
    Promise.all([loadSettings(force), ensureChartJS()]),
    data ? Promise.resolve(null) : apiFetch(API + '/dashboard'),
  ]);
  if (!data) {
    data = await res.json();
    dashboardFetchCache.portal = portal;
    dashboardFetchCache.data = data;
    dashboardFetchCache.ts = now;
  }
  renderDashboardData(data);
}


function loadGajiBuildLabel() {
  const badge = document.querySelector('#gaji-sidebar .gaji-tech-badge');
  if (badge) badge.innerHTML = '<i class="bi bi-person-badge"></i> Nurul Fazira';
}


async function loadGajiData() {
  const bulan = getGajiBulan();
  let grupQ = gajiActiveGrup ? '&grup=' + encodeURIComponent(gajiActiveGrup) : '';
  if (document.getElementById('gaji-page-matrix')?.classList.contains('active')) {
    const mg = getGajiMatrixGrups();
    if (mg.length) grupQ += '&matrix_grup=' + encodeURIComponent(mg.join(','));
  }
  if (document.getElementById('gaji-page-kebutuhan')?.classList.contains('active')) {
    grupQ = '';
    const kf = getGajiKebFilterQuery();
    if (kf) grupQ += '&keb_filter=' + encodeURIComponent(kf);
  }
  try {
    const res = await apiFetch(API + '/gaji-tunjangan?bulan=' + encodeURIComponent(bulan) + grupQ);
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat data');
    gajiStateCache = data;
    renderGajiPegawaiPanel();
    renderGajiDashboard();
    if (document.getElementById('gaji-page-realisasi')?.classList.contains('active')) renderGajiRekeningTable();
    if (document.getElementById('gaji-page-matrix')?.classList.contains('active')) renderGajiMatrix();
    if (document.getElementById('gaji-page-kebutuhan')?.classList.contains('active')) renderGajiKebutuhan();
    if (document.getElementById('gaji-page-rekap')?.classList.contains('active')) renderGajiRekap();
    if (document.getElementById('gaji-page-anggaran')?.classList.contains('active')) syncGajiAnggaranVersionUI();
  } catch (err) {
    console.error(err);
  }
}


async function loadGajiKebutuhanData() {
  const bulanList = getGajiKebBulanList();
  const kf = getGajiKebFilterQuery();
  try {
    const res = await apiFetch(
      API + '/gaji-tunjangan?bulan=' + encodeURIComponent(getGajiBulan())
      + '&keb_bulan=' + encodeURIComponent(bulanList.join(','))
      + '&keb_filter=' + encodeURIComponent(kf || 'gaji_pns,gaji_pppk,tpp,tpg,tamsil')
    );
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat kebutuhan');
    gajiStateCache = { ...gajiStateCache, ...data };
    renderGajiKebutuhan();
  } catch (err) {
    console.error(err);
  }
}


async function loadKasData() {
  const bulan = getKasBulan();
  try {
    const res = await apiFetch(API + '/kas-belanja?bulan=' + encodeURIComponent(bulan));
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat data');
    kasReportCache = data.report || [];
    kasStateCache = data;
    if (data.version) {
      const vsel = document.getElementById('kas-rak-version');
      if (vsel) vsel.value = data.version;
    }
    updateKasRakVersionUI();
    renderKasDashboard();
    renderKasRealisasiTable();
    if (document.getElementById('kas-page-laporan')?.classList.contains('active')) renderKasLaporanPreview();
  } catch (err) {
    console.error(err);
  }
}


async function loadKasTahunanData() {
  const periode = getKasTahunanPeriode();
  const preview = document.getElementById('kas-tahunan-preview');
  if (preview) preview.innerHTML = '<div class="text-center text-muted py-4"><span class="spinner-border spinner-border-sm me-2"></span>Memuat laporan…</div>';
  try {
    const res = await apiFetch(API + '/kas-belanja/laporan-tahunan?periode=' + encodeURIComponent(periode));
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal memuat laporan');
    kasTahunanReportCache = normalizeKasReportRows(data.report || []);
    kasTahunanStateCache = data;
    renderKasTahunanSummary();
    renderKasTahunanMonthlyAudit();
    renderKasTahunanBalanceCheck();
    renderKasTahunanPreview();
  } catch (err) {
    console.error(err);
    if (preview) preview.innerHTML = `<div class="alert alert-danger py-2 mb-0">${err.message || 'Gagal memuat data'}</div>`;
  }
}


async function loadPortalOperators(force = false) {
  if (!isAdmin()) return;
  const tbody = document.getElementById('op-tbody');
  if (tbody && force) tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">Memuat…</td></tr>';
  try {
    const res = await apiFetch(API + '/operators');
    const data = await res.json();
    portalOperatorsCache = data.operators || [];
    portalOperatorPermsCache = data.perms || {};
    renderPortalOperatorsTable(portalOperatorsCache);
    renderPortalOperatorPerms(portalOperatorPermsCache);
    if (!document.getElementById('op-edit-id')?.value) resetOperatorForm();
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="4" class="text-center text-danger py-3">${escapeHtmlRegister(err.message || err)}</td></tr>`;
  }
}


function loadPotonganToForm(t) {
  const items = getPotonganItemsFromTransaction(t);
  if (t.kode_billing && items.length) {
    const firstPajak = items.find(i => i.kategori === 'pajak');
    if (firstPajak && !firstPajak.id_billing) firstPajak.id_billing = t.kode_billing;
  }
  renderPotonganFormRows(items);
}


async function loadRealisasi(force = false) {
  const tbody = document.getElementById('rls-tbody');
  if (tbody && force) tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted py-4">Memuat data…</td></tr>';
  try {
    const res = await apiFetch(API + '/realisasi?' + buildRealisasiQuery());
    const data = await res.json();
    realisasiReportCache = data;
    applyRealisasiFilterOptions(data.filter_options);
    syncRealisasiPageHead(data);
    renderRealisasiSummary(data.summary);
    renderOverBudgetList(data.over_budget_rows);
    renderRealisasiTable(data);
    renderRealisasiMeta(data);
    await renderRealisasiCharts(data);
    touchPage('realisasi');
  } catch (err) {
    if (tbody) tbody.innerHTML = `<tr><td colspan="10" class="text-center text-danger py-4">Gagal memuat: ${escapeHtmlRegister(err.message)}</td></tr>`;
  }
}


async function loadRegister(force = false) {
  await loadSettings(force);
  allTransactions = await fetchAllTransactions(force);
  populateRegisterFilterOptions();
  onRegisterFilterChange();
  touchPage('register');
}


async function loadSettings(force = false) {
  try {
    const portal = selectedPortalApp;
    const now = Date.now();
    if (!force && settingsFetchCache.portal === portal && settingsFetchCache.data && now - settingsFetchCache.ts < DATA_CACHE_MS) {
      applySettingsData(settingsFetchCache.data);
      return;
    }
    const res = await apiFetch(API + '/settings');
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || ('HTTP ' + res.status));
    }
    const data = await res.json() || {};
    settingsFetchCache.portal = portal;
    settingsFetchCache.data = data;
    settingsFetchCache.ts = now;
    applySettingsData(data);
  } catch (e) { console.warn('Gagal memuat pengaturan:', e); }
}


async function loadTransaksi(force = false) {
  const tbody = document.getElementById('trx-tbody');
  try {
    try {
      await loadSettings(force);
    } catch (e) {
      console.warn('loadTransaksi settings:', e);
    }
    refreshKegiatanDropdown();
    allTransactions = await fetchAllTransactions(force);
    trxPage = 1;
    if (typeof selectedTrxIds !== 'undefined' && selectedTrxIds) selectedTrxIds.clear();
    renderPendingPanel();
    updatePendingNavBadge();
    renderTable();
    updatePaguRekeningUI();
    touchPage('transaksi');
  } catch (err) {
    console.error('loadTransaksi:', err);
    allTransactions = allTransactions || [];
    if (tbody) {
      const msg = (err && err.message) ? String(err.message) : 'Gagal memuat transaksi';
      tbody.innerHTML = `<tr><td colspan="25"><div class="empty-state"><i class="bi bi-exclamation-triangle"></i><p>${msg}</p><button type="button" class="btn btn-sm btn-outline-primary mt-2" onclick="loadTransaksi(true)">Coba lagi</button></div></td></tr>`;
    }
    try { renderTrxPagination(0, 1, 0, 0); } catch (_) {}
    throw err;
  }
}


function measureRealisasiBlockHeight(html) {
  const host = ensureRealisasiMeasureHost();
  host.innerHTML = `<div class="rls-page-inner">${html}</div>`;
  const el = host.firstElementChild;
  return el ? el.offsetHeight : 0;
}


function measureRealisasiTableHeight(rowHtmlList, includeTfoot, tfootHtml) {
  const body = rowHtmlList.join('');
  const tfoot = includeTfoot ? `<tfoot>${tfootHtml}</tfoot>` : '';
  return measureRealisasiBlockHeight(`<table class="rls-table">${getRealisasiTheadHtml()}<tbody>${body}</tbody>${tfoot}</table>`);
}


function measureRegisterBlockHeight(html) {
  const host = ensureRegisterMeasureHost();
  host.innerHTML = `<div class="rg-page-inner">${html}</div>`;
  const el = host.firstElementChild;
  return el ? el.offsetHeight : 0;
}


function measureRegisterTableHeight(rowHtmlList, includeTfoot, tfootHtml) {
  const body = rowHtmlList.join('');
  const tfoot = includeTfoot ? `<tfoot>${tfootHtml}</tfoot>` : '';
  return measureRegisterBlockHeight(`<table class="rg-table">${getRegisterTheadHtml()}<tbody>${body}</tbody>${tfoot}</table>`);
}


function mmToPx(mm) { return mm * (96 / 25.4); }


function mountKasLaporanForExport() {
  const host = document.getElementById('kas-print');
  host.innerHTML = buildKasLaporanHTML();
  const prevStyle = host.getAttribute('style') || '';
  host.style.cssText = 'position:fixed;left:-10000px;top:0;display:block;visibility:visible;background:#fff;z-index:-1;';
  fitKasLaporanPages(host);
  return { host, prevStyle };
}


function mountKasTahunanForExport() {
  const host = document.getElementById('kas-print');
  host.innerHTML = buildKasTahunanHTML();
  const prevStyle = host.getAttribute('style') || '';
  host.style.cssText = 'position:fixed;left:-10000px;top:0;display:block;visibility:visible;background:#fff;z-index:-1;';
  fitKasLaporanPages(host);
  return { host, prevStyle };
}


function normImportHeader(h) {
  return String(h || '').trim().toLowerCase().replace(/\s+/g, ' ');
}


function normImportText(v) {
  return String(v || '').trim().replace(/\s+/g, ' ').toLowerCase();
}


function normalizeAnggaranUnit(rak) {
  const max = rak.reduce((m, r) => Math.max(m, r.anggaran || 0), 0);
  if (max > 0 && max < 100000) {
    rak.forEach(r => { r.anggaran = (r.anggaran || 0) * 1000000; });
  }
  return rak;
}


function normalizeGajiGrup(grup) {
  if (!grup || grup === 'potongan' || !GAJI_GRUP_LABELS[grup]) return 'gaji';
  return grup;
}


function normalizeKasReportRows(rows) {
  return (rows || []).map(r => {
    const sisaLalu = +(r.sisa_bulan_lalu || 0);
    const ang = +(r.anggaran_kas || 0);
    const real = +(r.realisasi || 0);
    const sisaSd = r.sisa_sd != null ? +r.sisa_sd : (sisaLalu + ang - real);
    const persen = ang > 0 ? (real / ang) * 100 : 0;
    return { ...r, sisa_bulan_lalu: sisaLalu, anggaran_kas: ang, realisasi: real, sisa_sd: sisaSd, persen };
  });
}


function normalizeRegisterDateRange() {
  const dariEl = document.getElementById('reg-filter-dari-tgl');
  const sampaiEl = document.getElementById('reg-filter-sampai-tgl');
  if (!dariEl || !sampaiEl) return;
  if (dariEl.value && sampaiEl.value && dariEl.value > sampaiEl.value) {
    sampaiEl.value = dariEl.value;
  }
}


function normalizeTrxDateKey(s) {
  if (!s) return '';
  const raw = String(s).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(raw)) return raw.slice(0, 10);
  const d = new Date(raw.includes('T') ? raw : raw + 'T12:00:00');
  if (!isNaN(d.getTime())) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  return raw.slice(0, 10);
}


function normalizeTrxDateRangeFilter() {
  const dariEl = document.getElementById('trx-filter-dari-tgl');
  const sampaiEl = document.getElementById('trx-filter-sampai-tgl');
  if (!dariEl || !sampaiEl) return;
  if (dariEl.value && sampaiEl.value && dariEl.value > sampaiEl.value) {
    sampaiEl.value = dariEl.value;
  }
}


function npPotonganUraian(item, keperluan) {
  const uraian = String(keperluan || '').trim();
  if (isIwpPotonganItem(item)) {
    return uraian ? `Iuran Wajib 1% ${uraian}` : 'Iuran Wajib 1%';
  }
  return uraian || '—';
}


function npRomanSection(n) {
  const romans = ['', 'I', 'II', 'III', 'IV', 'V'];
  return romans[n] || String(n);
}


function npSetOptional(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = String(val ?? '').trim();
}


function npSetTxt(id, val) {
  const el = document.getElementById(id);
  if (el) el.textContent = (val == null || val === '') ? '—' : val;
}


function num(v) {
    if (typeof v === 'number') return v;
    const s = String(v || '').replace(/\./g, '').replace(',', '.');
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }


function onGajiBulanChange() {
  loadGajiData();
}


async function onGajiFileSelected(ev) {
  const file = ev.target.files?.[0];
  if (!file) return;
  const name = (file.name || '').toLowerCase();
  document.getElementById('gaji-anggaran-preview').style.display = 'none';
  document.getElementById('gaji-template-import-actions').style.display = 'none';
  gajiAnggaranImportRows = [];
  gajiRakImportData = null;
  gajiTemplateFileBuffer = null;
  await ensureXlsx();
  const buf = await file.arrayBuffer();
  const wb = XLSX.read(buf, { type: 'array', cellDates: false });
  if (isGajiRakAnggaranWorkbook(wb)) {
    return previewGajiRakAnggaran(wb, file.name);
  }
  const isPerhitungan = wb.SheetNames.some(n => {
    const u = String(n).toUpperCase();
    return u.includes('REALISASI GAJI') || u.includes('PERHITUNGAN GAJI');
  });
  if (isPerhitungan || (name.endsWith('.xls') && !name.includes('anggaran'))) {
    gajiTemplateFileBuffer = buf;
    gajiTemplateFileName = file.name;
    const el = document.getElementById('gaji-template-import-actions');
    const alertEl = document.getElementById('gaji-template-alert');
    if (el) el.style.display = 'block';
    if (alertEl) alertEl.textContent = 'File template terdeteksi: ' + file.name + ' — klik Import untuk membaca sheet Realisasi Gaji, TPP, dan Pagu (format Perhitungan Gaji TA 2026).';
    return;
  }
  await previewGajiAnggaranFromWorkbook(wb);
}


function onGajiKebFilterChange() {
  loadGajiKebutuhanData();
}


function onGajiKebPeriodChange() {
  if (!getGajiKebBulanList().length) {
    const first = document.querySelector('#gaji-keb-months input[type=checkbox]');
    if (first) first.checked = true;
  }
  loadGajiKebutuhanData();
}


function onKasBulanChange() {
  const bulan = getKasBulan();
  updateKasBulanDisplay(bulan);
  document.querySelectorAll('.kas-bulan-opt').forEach(b => b.classList.toggle('active', b.dataset.bulan === bulan));
  loadKasData();
}


function onKasTahunanJenisChange(reload = true) {
  const jenisEl = document.getElementById('kas-tahunan-jenis');
  const periodeEl = document.getElementById('kas-tahunan-periode');
  if (!jenisEl || !periodeEl) return;
  const opts = KAS_TAHUNAN_OPTIONS[jenisEl.value] || [];
  const prev = periodeEl.value;
  periodeEl.innerHTML = opts.map(o => `<option value="${o.id}">${o.label}</option>`).join('');
  if (opts.some(o => o.id === prev)) {
    periodeEl.value = prev;
  } else if (jenisEl.value === 'triwulan') {
    periodeEl.value = defaultKasTahunanPeriode();
  } else if (jenisEl.value === 'semester') {
    periodeEl.value = defaultKasTahunanJenis();
  } else if (opts.length) {
    periodeEl.value = opts[0].id;
  }
  if (reload) loadKasTahunanData();
}


function onPotonganCustomJenisInput(idx) {
  updateNoBPK();
}


function onPotonganJenisChange(idx) {
  potonganManualFlags[idx] = false;
  const row = getPotonganRowEl(idx);
  if (!row) return;
  const catalogId = row.querySelector('.potongan-jenis').value;
  const catalog = getCatalogItem(catalogId);
  const customEl = row.querySelector('.potongan-jenis-custom');
  const tarifEl = row.querySelector('.potongan-tarif');
  const katEl = row.querySelector('.potongan-kategori');
  const isCustom = catalogId === 'custom-pajak' || catalogId === 'custom-potongan';
  customEl.style.display = isCustom ? '' : 'none';
  if (isCustom) customEl.value = '';
  if (catalog) {
    katEl.value = catalog.kategori;
    if (catalog.tarif != null) {
      tarifEl.value = formatTarifPct(catalog.tarif);
      tarifEl.readOnly = true;
    } else {
      tarifEl.value = '';
      tarifEl.readOnly = false;
    }
  } else {
    tarifEl.value = '';
    tarifEl.readOnly = false;
  }
  const td = row.querySelector('.potongan-tax-detail');
  if (td) td.style.display = katEl.value === 'pajak' ? '' : 'none';
  const kmCell = row.querySelector('.ptd-kodemap');
  if (kmCell) kmCell.innerHTML = '<label class="form-label">Kode MAP / KAP</label>' + buildKodeMapControl(catalogId, '');
  recalcPotonganRow(idx, true);
  updatePotonganSummaryDisplay();
  syncTaxFieldVisibility();
  updateNoBPK();
}


function onPotonganKategoriChange(idx) {
  const row = getPotonganRowEl(idx);
  if (row) {
    const kat = row.querySelector('.potongan-kategori')?.value;
    const td = row.querySelector('.potongan-tax-detail');
    if (td) td.style.display = kat === 'pajak' ? '' : 'none';
  }
  updatePotonganSummaryDisplay();
  syncTaxFieldVisibility();
}


function onPotonganNilaiInput(idx) {
  potonganManualFlags[idx] = true;
  const row = getPotonganRowEl(idx);
  const catalog = getCatalogItem(row?.querySelector('.potongan-jenis')?.value);
  if (isPpnCatalog(catalog)) recalcAllPotonganRows();
  else updatePotonganSummaryDisplay();
}


function onPotonganTarifInput(idx) {
  potonganManualFlags[idx] = false;
  recalcPotonganRow(idx, true);
}


function onRealisasiDateChange() {
  const dari = document.getElementById('rls-filter-dari');
  const sampai = document.getElementById('rls-filter-sampai');
  if (dari?.value && sampai?.value && dari.value > sampai.value) {
    sampai.value = dari.value;
  }
  realisasiPage = 1;
  scheduleRealisasiLoad();
}


function onRealisasiSubChange() {
  realisasiPage = 1;
  const kode = document.getElementById('rls-filter-kode');
  if (kode) kode.value = '';
  scheduleRealisasiLoad();
}


function onRegisterFilterChange() {
  populateRegisterFilterOptions();
  registerRowsCache = getRegisterFilteredTransactions();
  renderRegisterPreview();
}


function onRegisterKegiatanChange() {
  document.getElementById('reg-filter-sub').value = '';
  document.getElementById('reg-filter-pekerjaan').value = '';
  populateRegisterFilterOptions();
  onRegisterFilterChange();
}


function onRegisterSubChange() {
  document.getElementById('reg-filter-pekerjaan').value = '';
  populateRegisterFilterOptions();
  onRegisterFilterChange();
}


function onTrxDateFilterChange() {
  filterTable();
}


function onTrxPageSizeChange() {
  trxPageSize = parseInt(document.getElementById('trx-page-size')?.value, 10) || 10;
  trxPage = 1;
  renderTable();
}


function opRunnerImg(charIndex) {
  if (charIndex == null || charIndex < 0) {
    return '<span class="op-runner-fallback" aria-hidden="true"><i class="bi bi-person-walking"></i></span>';
  }
  const set = getPptkRunnerSet();
  const c = set.chars[charIndex];
  return `<img class="op-runner-img" src="${set.base}${c.file}?v=${set.ver}" alt="${c.label}" draggable="false" />`;
}


function openPrintPreview(printClass, prepareFn) {
  if (typeof prepareFn === 'function') prepareFn();
  document.body.classList.add(printClass);
  const cleanup = () => document.body.classList.remove(printClass);
  window.addEventListener('afterprint', cleanup, { once: true });
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      window.print();
      setTimeout(cleanup, 1500);
    });
  });
}


async function openRealisasiDrawer(encodedRowKey) {
  const rowKey = decodeURIComponent(encodedRowKey || '');
  const row = (realisasiReportCache?.rows || []).find(r => r.row_key === rowKey);
  document.getElementById('rls-drawer-title').textContent = 'Detail Realisasi — ' + (row?.kode_rekening || '');
  const tahun = deriveRealisasiTahun();
  document.getElementById('rls-drawer-info').innerHTML = `
    <dt>Tahun Anggaran</dt><dd>${escapeHtmlRegister(tahun)}</dd>
    <dt>Sub Kegiatan</dt><dd>${escapeHtmlRegister(row?.sub_kegiatan || '—')}</dd>
    <dt>Kode Rekening</dt><dd>${escapeHtmlRegister(row?.kode_rekening || '—')}</dd>
    <dt>Uraian</dt><dd>${escapeHtmlRegister(row?.uraian_rekening || '—')}</dd>
    <dt>PPTK</dt><dd>${escapeHtmlRegister(row?.pptk || '—')}</dd>
    <dt>Anggaran Aktif</dt><dd>${formatRupiah(row?.anggaran || 0)}</dd>`;
  document.getElementById('rls-drawer-summary').innerHTML = `
    <dt>Total Transaksi</dt><dd>${row?.count ?? 0}</dd>
    <dt>Total Realisasi</dt><dd>${formatRupiah(row?.realisasi || 0)}</dd>
    <dt>Sisa Anggaran</dt><dd>${formatRupiah(row?.sisa ?? 0)}</dd>
    <dt>Persentase</dt><dd>${(row?.pct || 0).toFixed(1)}%</dd>`;
  document.getElementById('rls-drawer-trx').innerHTML = '<tr><td colspan="5" class="text-muted">Memuat transaksi…</td></tr>';
  document.getElementById('rls-drawer').classList.add('open');
  document.getElementById('rls-drawer-backdrop').classList.add('open');
  try {
    const res = await apiFetch(API + '/realisasi/transactions?' + buildRealisasiQuery({ row_key: rowKey, page: '', page_size: '' }));
    const payload = await res.json();
    const txs = payload.transactions || [];
    document.getElementById('rls-drawer-trx').innerHTML = txs.length ? txs.map(t => `<tr>
      <td style="font-size:12px">${escapeHtmlRegister(t.tanggal)}</td>
      <td style="font-size:11px">${escapeHtmlRegister(t.no_bpk || '—')}</td>
      <td style="font-size:12px">${escapeHtmlRegister(t.uraian || t.pekerjaan || '—')}</td>
      <td class="text-end">${formatRupiah(t.nilai)}</td>
      <td style="font-size:12px">${escapeHtmlRegister(t.pptk || '—')}</td>
    </tr>`).join('') : '<tr><td colspan="5" class="text-muted">Tidak ada transaksi</td></tr>';
    document.getElementById('rls-drawer-total').textContent = formatRupiah(payload.total || 0);
  } catch (err) {
    document.getElementById('rls-drawer-trx').innerHTML = `<tr><td colspan="5" class="text-danger">${escapeHtmlRegister(err.message)}</td></tr>`;
  }
}


function paginateRealisasiRows(rows) {
  if (!rows.length) return [[]];
  const pageH = mmToPx(RLS_A4_LANDSCAPE_H_MM - 10);
  const meta = getRealisasiPrintMeta();
  const headerFirstH = measureRealisasiBlockHeight(buildRealisasiPageHeader(meta, 1, 1, true));
  const headerContH = measureRealisasiBlockHeight(buildRealisasiPageHeader(meta, 2, 2, false));
  const ttdH = measureRealisasiBlockHeight(buildRealisasiSignatureHtml());
  const tfootHtml = buildRealisasiTableFootHtml(rows);
  const theadOnlyH = measureRealisasiTableHeight([], false, '');
  const tfootOnlyH = measureRealisasiTableHeight([], true, tfootHtml) - theadOnlyH;
  const rowHtmls = rows.map((r, i) => buildRealisasiRowHtml(r, i + 1));
  const buffer = 4;
  const chunks = [];
  let i = 0;

  while (i < rows.length) {
    const isFirstPage = chunks.length === 0;
    const headerH = isFirstPage ? headerFirstH : headerContH;
    const left = rows.length - i;
    const remainingBodyH = measureRealisasiTableHeight(rowHtmls.slice(i), true, tfootHtml);
    if (headerH + remainingBodyH + ttdH + buffer <= pageH) {
      chunks.push(rows.slice(i));
      break;
    }

    const availMid = pageH - headerH - theadOnlyH - buffer;
    let lo = 1, hi = left, best = 1;
    while (lo <= hi) {
      const mid = Math.ceil((lo + hi) / 2);
      const h = measureRealisasiTableHeight(rowHtmls.slice(i, i + mid), false, '');
      if (h <= availMid) { best = mid; lo = mid + 1; } else { hi = mid - 1; }
    }

    if (best >= left) {
      const fitLast = pageH - headerH - theadOnlyH - tfootOnlyH - ttdH - buffer;
      lo = 1; hi = left; best = 1;
      while (lo <= hi) {
        const mid = Math.ceil((lo + hi) / 2);
        const h = measureRealisasiTableHeight(rowHtmls.slice(i, i + mid), false, '');
        if (h <= fitLast) { best = mid; lo = mid + 1; } else { hi = mid - 1; }
      }
    }

    chunks.push(rows.slice(i, i + best));
    i += best;
  }
  return chunks.length ? chunks : [[]];
}


function paginateRegisterRows(rows) {
  if (!rows.length) return [[]];
  const pageH = mmToPx(RG_A4_LANDSCAPE_H_MM - 10);
  const tanggal = getRegisterDicetakDate();
  const headerFirstH = measureRegisterBlockHeight(buildRegisterPageHeader(tanggal, 1, 1, true));
  const headerContH = measureRegisterBlockHeight(buildRegisterPageHeader(tanggal, 2, 2, false));
  const ttdH = measureRegisterBlockHeight(buildRegisterSignatureHtml());
  const tfootHtml = buildRegisterTableFootHtml(rows);
  const theadOnlyH = measureRegisterTableHeight([], false, '');
  const tfootOnlyH = measureRegisterTableHeight([], true, tfootHtml) - theadOnlyH;
  const rowHtmls = rows.map(buildRegisterRowHtml);
  const buffer = 4;
  const chunks = [];
  let i = 0;

  while (i < rows.length) {
    const isFirstPage = chunks.length === 0;
    const headerH = isFirstPage ? headerFirstH : headerContH;
    const left = rows.length - i;
    const remainingBodyH = measureRegisterTableHeight(rowHtmls.slice(i), true, tfootHtml);
    if (headerH + remainingBodyH + ttdH + buffer <= pageH) {
      chunks.push(rows.slice(i));
      break;
    }

    const availMid = pageH - headerH - theadOnlyH - buffer;
    let lo = 1, hi = left, best = 1;
    while (lo <= hi) {
      const mid = Math.ceil((lo + hi) / 2);
      const h = measureRegisterTableHeight(rowHtmls.slice(i, i + mid), false, '');
      if (h <= availMid) { best = mid; lo = mid + 1; } else { hi = mid - 1; }
    }

    if (best >= left) {
      const fitLast = pageH - headerH - theadOnlyH - tfootOnlyH - ttdH - buffer;
      lo = 1; hi = left; best = 1;
      while (lo <= hi) {
        const mid = Math.ceil((lo + hi) / 2);
        const h = measureRegisterTableHeight(rowHtmls.slice(i, i + mid), false, '');
        if (h <= fitLast) { best = mid; lo = mid + 1; } else { hi = mid - 1; }
      }
    }

    chunks.push(rows.slice(i, i + best));
    i += best;
  }
  return chunks.length ? chunks : [[]];
}


function parseAnggaranNumber(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  let s = String(v ?? '').trim();
  if (!s) return 0;
  s = s.replace(/^Rp\.?\s*/i, '').replace(/\u00a0/g, ' ').trim();
  if (!s) return 0;
  let cleaned = s;
  if ((cleaned.match(/\./g) || []).length > 1) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  } else if (cleaned.includes(',')) {
    cleaned = cleaned.replace(/\./g, '').replace(',', '.');
  }
  return parseFloat(cleaned) || 0;
}


function parseAnggaranSheet(rows) {
  if (!rows?.length) throw new Error('File kosong');
  const headerRow = findAnggaranHeaderRowIndex(rows);
  const header = (rows[headerRow] || []).map(normAnggaranHeader);
  const dataRows = rows.slice(headerRow + 1);
  const idx = (...names) => colExactAnggaran(header, ...names);
  const idxContains = (...names) => colContainsAnggaran(header, ...names);

  let iKeg = idx('NAMA KEGIATAN', 'KEGIATAN', 'URAIAN KEGIATAN');
  if (iKeg < 0) iKeg = idxContains('NAMA KEGIATAN', 'KEGIATAN');
  const iSubKode = idx('KODE SUB KEGIATAN');
  let iSubNama = idx('NAMA SUB KEGIATAN', 'SUB KEGIATAN', 'URAIAN SUB KEGIATAN');
  if (iSubNama < 0) iSubNama = idxContains('SUB KEGIATAN');
  let iKodeRek = idx('KODE REKENING', 'KODE REK');
  if (iKodeRek < 0) iKodeRek = idxContains('KODE REKENING', 'KODE REK');
  let iNamaRek = idx('NAMA REKENING', 'PEKERJAAN', 'URAIAN REKENING');
  if (iNamaRek < 0) iNamaRek = idxContains('NAMA REKENING', 'PEKERJAAN', 'URAIAN REKENING');
  let iPPTK = idx('PPTK', 'NAMA PPTK');
  if (iPPTK < 0) iPPTK = idxContains('PPTK');
  let iPPTKNip = idx('NIP PPTK', 'NIP');
  const iAnggaran = findAnggaranColumnIndex(header, dataRows);

  if (iKeg < 0) throw new Error('Kolom NAMA KEGIATAN tidak ditemukan. Pastikan baris header berisi kolom kegiatan.');
  if (iAnggaran < 0) throw new Error('Kolom ANGGARAN/PAGU tidak ditemukan. Kolom pagu harus berisi angka (contoh: ANGGARAN, PAGU, JUMLAH ANGGARAN).');

  const get = (row, i) => (i < 0 || i >= row.length ? '' : String(row[i] ?? '').trim());
  const rak = [];
  for (const row of dataRows) {
    const kegiatan = get(row, iKeg);
    if (!kegiatan) continue;
    let sub = get(row, iSubNama);
    if (!sub) sub = get(row, iSubKode);
    rak.push({
      kegiatan,
      sub_kegiatan: sub,
      kode_rekening: get(row, iKodeRek),
      pekerjaan: get(row, iNamaRek),
      pptk: get(row, iPPTK),
      pptk_nip: get(row, iPPTKNip),
      anggaran: parseAnggaranNumber(row[iAnggaran]),
    });
  }
  return rak;
}


function parseGajiBulanKey(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (GAJI_BULAN_LIST.includes(s)) return s;
  const idx = GAJI_BULAN_LIST.findIndex(b => GAJI_BULAN_LABELS[b].toLowerCase() === s);
  if (idx >= 0) return GAJI_BULAN_LIST[idx];
  const n = parseInt(s, 10);
  if (n >= 1 && n <= 12) return GAJI_BULAN_LIST[n - 1];
  return '';
}


function parseGajiCategoryKey(raw) {
  const s = String(raw || '').trim().toLowerCase();
  if (GAJI_LABEL_TO_ID[s]) return GAJI_LABEL_TO_ID[s];
  if (GAJI_LABEL_TO_ID[s.replace(/\s+/g, '_')]) return GAJI_LABEL_TO_ID[s.replace(/\s+/g, '_')];
  return '';
}


function parseGajiRakAnggaranWorkbook(wb) {
  const sheetName = wb.SheetNames.find(n => String(n).toUpperCase().includes('RAK')) || wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { header: 1, defval: '' });
  const hdr = findGajiRakHeaderIndices(rows);
  if (!hdr) throw new Error('Format RAK tidak dikenali — kolom KODE REKENING / bulan tidak ditemukan.');
  const pagu = {};
  const bulanAgg = {};
  const rekening = [];
  const rekeningCells = {};
  GAJI_CATEGORIES.forEach(c => {
    pagu[c.id] = 0;
    bulanAgg[c.id] = {};
    GAJI_BULAN_LIST.forEach(b => { bulanAgg[c.id][b] = 0; });
  });
  pagu.potongan = 0; // legacy — potongan now merged into grup induk
  const get = (row, i) => (i < 0 || i >= row.length ? '' : String(row[i] ?? '').trim());
  let lineCount = 0;
  let urut = 0;
  for (let ri = hdr.headerRow + 1; ri < rows.length; ri++) {
    const row = rows[ri];
    const kode = get(row, hdr.iKode);
    if (!kode.startsWith('5.1.01.')) continue;
    const subKeg = hdr.iSub >= 0 ? get(row, hdr.iSub).toUpperCase() : '';
    if (subKeg && !subKeg.includes('PENYEDIAAN GAJI') && !subKeg.includes('GAJI DAN TUNJANGAN')) continue;
    const nama = get(row, hdr.iNama);
    const { grup, jenis, potongan } = classifyGajiRekMeta(kode, nama);
    const cat = potongan ? '' : classifyGajiRakCategory(kode, nama);
    const paguVal = parseKasNumber(row[hdr.iAnggaran]);
    urut++;
    rekening.push({
      kode, nama, grup, jenis, potongan, pagu: paguVal, urut,
      kegiatan: hdr.iKeg >= 0 ? get(row, hdr.iKeg) : '',
      sub_kegiatan: hdr.iSub >= 0 ? get(row, hdr.iSub) : '',
    });
    rekeningCells[kode] = {};
    for (const [bk, ci] of Object.entries(hdr.bulanCols)) {
      const ang = parseKasNumber(row[ci]);
      rekeningCells[kode][bk] = { jumlah_pegawai: 0, anggaran: ang, realisasi: 0 };
      if (cat) bulanAgg[cat][bk] += ang;
    }
    lineCount++;
    if (!potongan && cat) pagu[cat] += paguVal;
  }
  if (!lineCount) throw new Error('Tidak ada baris rekening gaji/tunjangan (5.1.01.*) di sheet RAK BELANJA.');
  const cells = {};
  GAJI_CATEGORIES.forEach(c => { cells[c.id] = {}; });
  GAJI_CATEGORIES.forEach(c => {
    if (['tpg_pns', 'tpg_pppk', 'tamsil_pns', 'tamsil_pppk'].includes(c.id)) {
      GAJI_TW_QUARTERS.forEach(q => {
        const amt = q.months.reduce((s, m) => s + (bulanAgg[c.id][m] || 0), 0);
        if (amt > 0) cells[c.id][q.key] = { jumlah_pegawai: 0, anggaran: amt, realisasi: 0 };
      });
      return;
    }
    GAJI_BULAN_LIST.forEach(b => {
      const amt = bulanAgg[c.id][b] || 0;
      if (amt > 0) cells[c.id][b] = { jumlah_pegawai: 0, anggaran: amt, realisasi: 0 };
    });
  });
  return { pagu, cells, rekening, rekening_cells: rekeningCells, sheetName, lineCount };
}


function parseGajiTemplateWorkbook(wb) {
  const cells = {};
  GAJI_CATEGORIES.forEach(c => { cells[c.id] = {}; });
  const pagu = {};
  const pegawai = {};

  function sheetRows(namePart) {
    const sn = wb.SheetNames.find(n => String(n).toUpperCase().includes(namePart));
    if (!sn) return [];
    return XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' });
  }

  function num(v) {
    if (typeof v === 'number') return v;
    const s = String(v || '').replace(/\./g, '').replace(',', '.');
    const n = parseFloat(s);
    return isNaN(n) ? 0 : n;
  }

  // REALISASI GAJI — agregat baris PNS/PPPK per kolom periode
  const gajiRows = sheetRows('REALISASI GAJI');
  let gajiColMap = {};
  for (const row of gajiRows) {
    const joined = row.map(c => String(c).toUpperCase()).join(' ');
    if (joined.includes('JAN') && joined.includes('THR')) {
      row.forEach((c, i) => {
        const k = gajiNormPeriod('gaji_pns', c);
        if (k) gajiColMap[i] = k;
      });
      continue;
    }
    const uraian = String(row[0] || '').toUpperCase();
    if (!uraian || uraian.startsWith('TOTAL') || uraian === 'URAIAN') continue;
    let cat = '';
    if (uraian.includes('PPPK')) cat = 'gaji_pppk';
    else if (uraian.includes('PNS')) cat = 'gaji_pns';
    if (!cat) continue;
    Object.entries(gajiColMap).forEach(([col, period]) => {
      const v = num(row[+col]);
      if (!v) return;
      cells[cat][period] = cells[cat][period] || { jumlah_pegawai: 0, anggaran: 0, realisasi: 0 };
      cells[cat][period].realisasi = (cells[cat][period].realisasi || 0) + v;
    });
  }

  // REALISASI TPP — baris TOTAL PNS / TOTAL PPPK
  const tppRows = sheetRows('REALISASI TPP');
  let tppColMap = {};
  for (const row of tppRows) {
    const joined = row.map(c => String(c).toUpperCase()).join(' ');
    if (joined.includes('JAN') && (joined.includes('THR') || joined.includes('TPP 13'))) {
      row.forEach((c, i) => {
        const k = gajiNormPeriod('tpp_pns', c);
        if (k) tppColMap[i] = k;
      });
      continue;
    }
    const uraian = String(row[0] || '').toUpperCase().trim();
    if (uraian === 'TOTAL PNS') {
      Object.entries(tppColMap).forEach(([col, period]) => {
        const v = num(row[+col]);
        cells.tpp_pns[period] = { jumlah_pegawai: 0, anggaran: 0, realisasi: v };
      });
    } else if (uraian === 'TOTAL PPPK') {
      Object.entries(tppColMap).forEach(([col, period]) => {
        const v = num(row[+col]);
        cells.tpp_pppk[period] = { jumlah_pegawai: 0, anggaran: 0, realisasi: v };
      });
    }
  }

  // PERHITUNGAN — pagu per kode rekening
  const perRows = sheetRows('PERHITUNGAN');
  let paguGajiPNS = 0, paguGajiPPPK = 0, paguTPPPNS = 0, paguTPPPPPK = 0;
  let paguTPGPNS = 0, paguTPGPPPK = 0, paguTamsilPNS = 0, paguTamsilPPPK = 0;
  for (const row of perRows) {
    const u = String(row[1] || row[0] || '').toLowerCase();
    const p = num(row[2]);
    if (!p) continue;
    if (u.includes('5.1.01.') && u.includes('pppk')) paguGajiPPPK += p;
    else if (u.includes('5.1.01.') && u.includes('pns')) paguGajiPNS += p;
    else if (u.includes('5.1.02.') && u.includes('pppk')) paguTPPPPPK += p;
    else if (u.includes('5.1.02.') && u.includes('pns')) paguTPPPNS += p;
    else if (u.includes('tpg') && u.includes('pppk')) paguTPGPPPK += p;
    else if (u.includes('tpg') && u.includes('pns')) paguTPGPNS += p;
    else if (u.includes('tamsil') && u.includes('pppk')) paguTamsilPPPK += p;
    else if (u.includes('tamsil') && u.includes('pns')) paguTamsilPNS += p;
    const label0 = String(row[0] || '').toUpperCase();
    if (label0.includes('PEGAWAI') && !label0.includes('PENGGUNA')) {
      const pns = parseInt(num(row[1]), 10);
      const pppk = parseInt(num(row[2]), 10);
      if (pns > 0) pegawai.pns = pns;
      if (pppk > 0) pegawai.pppk = pppk;
    }
  }
  pagu.gaji_pns = paguGajiPNS;
  pagu.gaji_pppk = paguGajiPPPK;
  pagu.tpp_pns = paguTPPPNS;
  pagu.tpp_pppk = paguTPPPPPK;
  pagu.tpg_pns = paguTPGPNS;
  pagu.tpg_pppk = paguTPGPPPK;
  pagu.tamsil_pns = paguTamsilPNS;
  pagu.tamsil_pppk = paguTamsilPPPK;

  return { cells, pagu, pegawai };
}


function parseImportDate(v) {
  if (v instanceof Date && !isNaN(v.getTime())) return v.toISOString().slice(0, 10);
  const s = String(v || '').trim();
  if (!s) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
  const idMatch = s.match(/^(\d{1,2})\s+([A-Za-zÀ-ÿ]+)\s+(\d{4})$/);
  if (idMatch) {
    const mon = ID_IMPORT_MONTHS[idMatch[2].toLowerCase()];
    if (mon) return `${idMatch[3]}-${mon}-${String(idMatch[1]).padStart(2, '0')}`;
  }
  const slash = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (slash) return `${slash[3]}-${String(slash[2]).padStart(2, '0')}-${String(slash[1]).padStart(2, '0')}`;
  const parsed = Date.parse(s);
  if (!isNaN(parsed)) return new Date(parsed).toISOString().slice(0, 10);
  return s;
}


function parseImportNumber(v) {
  if (typeof v === 'number' && isFinite(v)) return v;
  return parseFloat(String(v || '').replace(/[^\d.-]/g, '')) || 0;
}


function parseImportSheetRows(headers, dataRows, colMapInfo) {
  const { format, map: colMap } = colMapInfo;
  const defs = format === 'realisasi'
    ? IMPORT_REALISASI_COLS
    : EXPORT_COLS.map(c => ({
        key: c.key,
        labels: [c.label, ...(IMPORT_COL_ALIASES[c.key] || [])],
        type: c.type,
      }));
  return dataRows.map(row => {
    const t = {};
    defs.forEach(c => {
      if (colMap[c.key] === undefined) return;
      let v = row[colMap[c.key]];
      if (c.type === 'number') {
        t[c.key] = parseImportNumber(v);
      } else if (c.key === 'tanggal' || c.key === 'tanggal_simpan') {
        t[c.key] = parseImportDate(v);
      } else {
        t[c.key] = String(v ?? '').trim();
      }
    });
    return enrichImportTransactionRow(t, format);
  }).filter(importRowHasData);
}


function parseKasNumber(v) {
  if (v == null || v === '') return 0;
  const s = String(v).replace(/\s/g,'').replace(/\./g,'').replace(',', '.');
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}


function parseRakBelanjaSheet(rows) {
  if (!rows.length) throw new Error('Sheet kosong');
  const header = rows[0].map(h => String(h || '').trim().toUpperCase());
  const idx = (...names) => {
    for (const n of names) {
      const i = header.indexOf(String(n).toUpperCase());
      if (i >= 0) return i;
    }
    return -1;
  };
  const iKode = idx('KODE REKENING');
  const iNama = idx('NAMA REKENING');
  const iKeg = idx('NAMA KEGIATAN');
  const iSub = idx('NAMA SUB KEGIATAN');
  const iAnggaran = idx('ANGGARAN');
  const bulanCols = {};
  ['JANUARI','FEBRUARI','MARET','APRIL','MEI','JUNI','JULI','AGUSTUS','SEPTEMBER','OKTOBER','NOVEMBER','DESEMBER'].forEach(b => {
    const i = idx(b);
    if (i >= 0) bulanCols[b.toLowerCase()] = i;
  });
  if (iKode < 0) throw new Error('Kolom KODE REKENING tidak ditemukan');
  const get = (row, i) => (i < 0 || i >= row.length ? '' : String(row[i] ?? '').trim());
  const out = [];
  for (const row of rows.slice(1)) {
    const kode = get(row, iKode);
    if (!kode || !kode.startsWith('5')) continue;
    const bulan = {};
    for (const [bk, ci] of Object.entries(bulanCols)) {
      bulan[bk] = parseKasNumber(row[ci]);
    }
    out.push({
      kode_rekening: kode,
      nama_rekening: get(row, iNama),
      nama_kegiatan: get(row, iKeg),
      nama_sub_kegiatan: get(row, iSub),
      anggaran: parseKasNumber(row[iAnggaran]),
      bulan,
    });
  }
  return out;
}


function parseTarifInput(val) {
  if (!val || val === '—') return null;
  const n = parseFloat(String(val).replace('%', '').replace(',', '.'));
  return isNaN(n) ? null : n / 100;
}


function pejabatFromTransaction(t) {
  const paNama = (t?.pengguna_anggaran || '').trim() || (DB.pa?.nama || '');
  const bendNama = (t?.bendahara || '').trim() || (DB.bendahara?.nama || '');
  let paNip = (t?.pengguna_anggaran_nip || '').trim();
  let bendNip = (t?.bendahara_nip || '').trim();
  if (!paNip && pejabatNameMatches(paNama, DB.pa?.nama)) paNip = DB.pa?.nip || '';
  if (!bendNip && pejabatNameMatches(bendNama, DB.bendahara?.nama)) bendNip = DB.bendahara?.nip || '';
  return {
    pa: { nama: paNama || '—', nip: paNip || '—' },
    bendahara: { nama: bendNama || '—', nip: bendNip || '—' },
  };
}


function pickBestKasBulan(data) {
  const cur = getCurrentKasBulan();
  const curIdx = KAS_BULAN_KEYS.indexOf(cur);
  if (kasMonthHasData(data, cur)) return cur;
  for (let i = curIdx; i >= 0; i--) {
    if (kasMonthHasData(data, KAS_BULAN_KEYS[i])) return KAS_BULAN_KEYS[i];
  }
  for (let i = 0; i < KAS_BULAN_KEYS.length; i++) {
    if (kasMonthHasData(data, KAS_BULAN_KEYS[i])) return KAS_BULAN_KEYS[i];
  }
  return cur;
}


function pickImportWorksheet(wb) {
  const names = wb.SheetNames || [];
  const preferred = names.find(n => /realisasi/i.test(String(n)));
  return wb.Sheets[preferred || names[0]];
}


function pickKasBulan(bulan) {
  const sel = document.getElementById('kas-bulan-select');
  if (sel) sel.value = bulan;
  document.querySelectorAll('.kas-bulan-opt').forEach(b => b.classList.toggle('active', b.dataset.bulan === bulan));
  updateKasBulanDisplay(bulan);
  document.getElementById('kas-bulan-menu')?.classList.remove('open');
  onKasBulanChange();
}


function populateRegisterFilterOptions() {
  const txs = getRegisterPeriodTransactions();
  const kegiatanList = [...new Set(txs.map(t => t.kegiatan).filter(Boolean))].sort();
  fillRegisterSelect(document.getElementById('reg-filter-kegiatan'), kegiatanList, '— Semua Kegiatan —');

  const keg = document.getElementById('reg-filter-kegiatan')?.value || '';
  const subList = [...new Set(txs.filter(t => !keg || t.kegiatan === keg).map(t => t.sub_kegiatan).filter(Boolean))].sort();
  fillRegisterSelect(document.getElementById('reg-filter-sub'), subList, '— Semua Sub Kegiatan —');

  const sub = document.getElementById('reg-filter-sub')?.value || '';
  const pekList = [...new Set(txs.filter(t => {
    if (keg && t.kegiatan !== keg) return false;
    if (sub && t.sub_kegiatan !== sub) return false;
    return true;
  }).map(t => t.pekerjaan).filter(Boolean))].sort();
  fillRegisterSelect(document.getElementById('reg-filter-pekerjaan'), pekList, '— Semua Pekerjaan —');
}


function portalRunnerClass(portalId, charIndex) {
  if (portalId !== 'smp' || charIndex == null || charIndex < 0) return '';
  const c = getPptkRunnerSetForPortal('smp').chars[charIndex];
  if (!c) return '';
  if (c.label === 'Naruto') return ' is-naruto';
  if (c.label === 'Sasuke') return ' is-sasuke';
  return '';
}


function portalRunnerImg(portalId, charIndex) {
  if (charIndex == null || charIndex < 0) {
    return '<span class="op-runner-fallback" aria-hidden="true"><i class="bi bi-person-walking"></i></span>';
  }
  const set = getPptkRunnerSetForPortal(portalId);
  const c = set.chars[charIndex];
  if (!c) {
    return '<span class="op-runner-fallback" aria-hidden="true"><i class="bi bi-person-walking"></i></span>';
  }
  return `<img class="op-runner-img" src="${set.base}${c.file}?v=${set.ver}" alt="${escHtml(c.label)}" draggable="false" />`;
}


function positionRlsComboMenu(wrap, menu) {
  const input = wrap.querySelector('.rls-combo-input');
  if (!input) return;
  const rect = input.getBoundingClientRect();
  if (menu.parentElement !== document.body) {
    menu._rlsComboHome = wrap;
    document.body.appendChild(menu);
  }
  menu.classList.add('rls-combo-menu-fixed');
  menu.style.left = `${Math.max(8, rect.left)}px`;
  menu.style.top = `${rect.bottom + 4}px`;
  menu.style.width = `${Math.max(160, rect.width)}px`;
}


function pptkRunnerHash(pptkName) {
  const s = pptkName || '';
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}


function preloadGundamIcons() {
  if (kasGundamChartReady) return Promise.resolve();
  return Promise.all(DS_KAS_ICONS.map(g => new Promise(resolve => {
    const img = new Image();
    img.onload = img.onerror = () => resolve();
    img.src = dsKasIconUrl(g.file);
  }))).then(() => { kasGundamChartReady = true; });
}


async function previewGajiAnggaranFromWorkbook(wb) {
  gajiRakImportData = null;
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  gajiAnggaranImportRows = [];
  let start = 0;
  let hasPegCol = false;
  for (let i = 0; i < Math.min(rows.length, 5); i++) {
    const h0 = String(rows[i]?.[0] || '').toLowerCase();
    const h2 = String(rows[i]?.[2] || '').toLowerCase();
    if (h0.includes('kategori')) {
      start = i + 1;
      hasPegCol = h2.includes('pegawai') || h2.includes('jumlah');
      break;
    }
  }
  for (let i = start; i < rows.length; i++) {
    const r = rows[i];
    if (!r || !r.length) continue;
    const cat = parseGajiCategoryKey(r[0]);
    const bulan = parseGajiBulanKey(r[1]);
    if (!cat || !bulan) continue;
    const anggaran = parseKasNumber(hasPegCol ? r[3] : (r[2] ?? r[3]));
    gajiAnggaranImportRows.push({
      category: cat,
      bulan,
      jumlah_pegawai: 0,
      anggaran,
      label: gajiCategoryLabel(cat),
      label_bulan: GAJI_BULAN_LABELS[bulan],
    });
  }
  const preview = document.getElementById('gaji-anggaran-preview');
  const alertEl = document.getElementById('gaji-anggaran-alert');
  const body = document.getElementById('gaji-anggaran-preview-body');
  if (!gajiAnggaranImportRows.length) {
    if (preview) preview.style.display = 'none';
    alert('Tidak ada baris valid. Pastikan kolom: Kategori, Bulan, Anggaran.');
    return;
  }
  if (preview) preview.style.display = 'block';
  if (alertEl) alertEl.textContent = `Ditemukan ${gajiAnggaranImportRows.length} baris siap diimpor.`;
  if (body) {
    body.innerHTML = gajiAnggaranImportRows.slice(0, 50).map(r =>
      `<tr><td>${escHtml(r.label)}</td><td>${escHtml(r.label_bulan)}</td><td class="kas-num">${formatRupiah(r.anggaran)}</td></tr>`
    ).join('') + (gajiAnggaranImportRows.length > 50 ? `<tr><td colspan="3" class="text-muted">… dan ${gajiAnggaranImportRows.length - 50} baris lainnya</td></tr>` : '');
  }
}


function previewGajiRakAnggaran(wb, fileName) {
  try {
    const parsed = parseGajiRakAnggaranWorkbook(wb);
    gajiRakImportData = parsed;
    const preview = document.getElementById('gaji-anggaran-preview');
    const alertEl = document.getElementById('gaji-anggaran-alert');
    const body = document.getElementById('gaji-anggaran-preview-body');
    const rows = [];
    GAJI_CATEGORIES.forEach(c => {
      const p = parsed.pagu[c.id] || 0;
      if (p > 0) rows.push({ label: c.label, bulan: 'Pagu TA', anggaran: p });
      const cellMap = parsed.cells[c.id] || {};
      if (['tpg_pns', 'tpg_pppk', 'tamsil_pns', 'tamsil_pppk'].includes(c.id)) {
        GAJI_TW_QUARTERS.forEach(q => {
          const amt = cellMap[q.key]?.anggaran || 0;
          if (amt > 0) rows.push({ label: c.label, bulan: q.label, anggaran: amt });
        });
      } else {
        GAJI_BULAN_LIST.forEach(b => {
          const amt = cellMap[b]?.anggaran || 0;
          if (amt > 0) rows.push({ label: c.label, bulan: GAJI_BULAN_LABELS[b], anggaran: amt });
        });
      }
    });
    if (preview) preview.style.display = 'block';
    if (alertEl) {
      alertEl.className = 'alert alert-success py-2';
      const verLabel = gajiRakVersionLabel(getGajiRakVersion());
      alertEl.textContent = `Template RAK Anggaran (${verLabel}): ${fileName} — ${parsed.lineCount} baris rekening · sheet ${parsed.sheetName}. Pagu & RAK bulanan siap diimpor.`;
    }
    if (body) {
      body.innerHTML = rows.slice(0, 60).map(r =>
        `<tr><td>${escHtml(r.label)}</td><td>${escHtml(r.bulan)}</td><td class="kas-num">${formatRupiah(r.anggaran)}</td></tr>`
      ).join('') + (rows.length > 60 ? `<tr><td colspan="3" class="text-muted">… dan ${rows.length - 60} baris lainnya</td></tr>` : '');
    }
  } catch (err) {
    gajiRakImportData = null;
    alert(err.message || 'Gagal membaca template RAK anggaran');
  }
}


function previewImpor(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async function(e) {
    try {
      await ensureXlsx();
      const wb = XLSX.read(e.target.result, { type: 'array', cellDates: true });
      const ws = pickImportWorksheet(wb);
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      if (rows.length < 2) {
        showImportAlert('File kosong atau hanya memiliki header.', 'warning');
        return;
      }
      const headers = rows[0].map(h => String(h).trim());
      const dataRows = rows.slice(1).filter(r => r.some(v => v !== ''));
      const colMapInfo = buildImportColMap(headers);
      importData = parseImportSheetRows(headers, dataRows, colMapInfo);

      if (!importData.length) {
        showImportAlert('Tidak ada baris data yang bisa dibaca. Pastikan nama kolom sesuai template Realisasi atau legacy.', 'warning');
        return;
      }

      const cfg = getPortalAppConfig();
      const previewRows = assignImportDocNumbers(importData);
      const validRows = previewRows.filter(t => importRowValidForPortal(t, cfg.bpkCode));
      const rejectedPortal = previewRows.length - validRows.length;
      const formatLabel = colMapInfo.format === 'realisasi' ? 'Realisasi' : 'Legacy';

      const head = document.getElementById('import-thead');
      const tbody = document.getElementById('import-tbody');
      const previewCols = colMapInfo.format === 'realisasi'
        ? ['tanggal','jenis_transaksi','kode_rekening','penerima','no_bpk','no_np2d','pptk','nilai']
        : ['tanggal','jenis_transaksi','penerima','no_bpk','no_np2d','kegiatan','pekerjaan','nilai'];
      const previewLabels = colMapInfo.format === 'realisasi'
        ? ['Tanggal','Jenis','Kode Rek.','Penerima','No BPK','No NP2D/NPD','PPTK','Nilai']
        : ['Tanggal','Jenis','Penerima','No BPK','No NP2D/NPD','Kegiatan','Pekerjaan','Nilai'];
      if (head) head.innerHTML = '<tr>' + previewLabels.map(l => `<th>${l}</th>`).join('') + '</tr>';
      if (tbody) tbody.innerHTML = previewRows.slice(0, 20).map(t => {
        const ok = importRowValidForPortal(t, cfg.bpkCode);
        const rowStyle = ok ? '' : ' style="background:#fff3cd" title="Kode BPK/NP2D tidak sesuai portal ' + cfg.bpkCode + '"';
        return '<tr' + rowStyle + '>' + previewCols.map(k => {
          let val = t[k] || '-';
          if (k === 'nilai') val = formatRupiah(t[k] || 0);
          else if (k === 'no_bpk' || k === 'no_np2d') val = val || '<span class="text-muted">(otomatis)</span>';
          return `<td style="font-size:11px;white-space:nowrap;max-width:160px;overflow:hidden;text-overflow:ellipsis">${val}</td>`;
        }).join('') + '</tr>';
      }).join('');

      const countEl = document.getElementById('import-count');
      if (countEl) countEl.textContent = validRows.length;
      const previewEl = document.getElementById('import-preview');
      if (previewEl) previewEl.style.display = '';
      const confirmBtn = document.getElementById('btn-confirm-impor');
      if (confirmBtn) {
        confirmBtn.style.display = validRows.length ? '' : 'none';
        confirmBtn.disabled = !validRows.length;
      }
      if (!validRows.length) {
        showImportAlert(`<i class="bi bi-x-circle me-1"></i>Tidak ada baris valid untuk portal ${cfg.bpkCode}. Periksa kolom No BPK / No NP2D (NPD).`, 'danger');
        return;
      }
      let alertMsg = `<i class="bi bi-check-circle me-1"></i>Format <strong>${formatLabel}</strong>: ${validRows.length} baris siap diimpor ke portal ${cfg.bpkCode}. No BPK &amp; NP2D kosong akan diisi otomatis.${importData.length > 20 ? ' (preview 20 baris pertama)' : ''}`;
      if (rejectedPortal) {
        alertMsg += ` <strong>${rejectedPortal} baris ditolak</strong> (kode BPK/NP2D portal lain).`;
      }
      showImportAlert(alertMsg, rejectedPortal ? 'warning' : 'success');
    } catch(err) {
      console.error('previewImpor error:', err);
      showImportAlert('<i class="bi bi-x-circle me-1"></i>Gagal membaca file: ' + (err && err.message ? err.message : err), 'danger');
    }
  };
  reader.readAsArrayBuffer(file);
}


function previewImporAnggaran(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async e => {
    try {
      await ensureXlsx();
      const wb = XLSX.read(e.target.result, { type: 'array', cellDates: true });
      const ws = wb.Sheets[wb.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      importAnggaranData = parseAnggaranSheet(rows);
      normalizeAnggaranUnit(importAnggaranData);
      if (!importAnggaranData.length) {
        showImportAnggaranAlert('Tidak ada baris kegiatan yang valid.', 'warning');
        document.getElementById('btn-confirm-impor-anggaran').style.display = 'none';
        return;
      }
      const totalPagu = importAnggaranData.reduce((s, r) => s + (r.anggaran || 0), 0);
      if (totalPagu <= 0) {
        showImportAnggaranAlert('<i class="bi bi-exclamation-triangle me-1"></i><strong>Kolom pagu/anggaran tidak terbaca</strong> — nama kegiatan ditemukan, tetapi nilai anggaran semua 0. Periksa kolom pagu (ANGGARAN, PAGU, JUMLAH ANGGARAN, dll.) atau unduh template kosong.', 'danger');
        document.getElementById('btn-confirm-impor-anggaran').style.display = 'none';
        return;
      }
      const kegiatanSet = new Set(importAnggaranData.map(r => r.kegiatan));
      document.getElementById('import-anggaran-stats').innerHTML = `
        <div class="col-md-4"><div class="stat-card p-2 text-center"><div style="font-size:11px;color:#64748b">Baris RAK</div><div style="font-weight:700">${importAnggaranData.length}</div></div></div>
        <div class="col-md-4"><div class="stat-card p-2 text-center"><div style="font-size:11px;color:#64748b">Kegiatan</div><div style="font-weight:700">${kegiatanSet.size}</div></div></div>
        <div class="col-md-4"><div class="stat-card p-2 text-center"><div style="font-size:11px;color:#64748b">Total Pagu</div><div style="font-weight:700">${formatRupiah(totalPagu)}</div></div></div>`;
      const head = document.getElementById('import-anggaran-thead');
      const tbody = document.getElementById('import-anggaran-tbody');
      head.innerHTML = '<tr><th>Kegiatan</th><th>Sub Kegiatan</th><th>Kode Rek.</th><th>Pekerjaan</th><th>PPTK</th><th class="text-end">Anggaran</th></tr>';
      tbody.innerHTML = importAnggaranData.slice(0, 25).map(r =>
        `<tr><td style="font-size:11px;max-width:140px">${r.kegiatan}</td><td style="font-size:11px">${r.sub_kegiatan||'-'}</td><td style="font-size:11px">${r.kode_rekening||'-'}</td><td style="font-size:11px;max-width:120px">${r.pekerjaan||'-'}</td><td style="font-size:11px;max-width:120px">${r.pptk||'-'}</td><td class="text-end" style="font-size:11px">${formatRupiah(r.anggaran)}</td></tr>`
      ).join('');
      document.getElementById('import-anggaran-count').textContent = importAnggaranData.length;
      document.getElementById('btn-confirm-impor-anggaran').style.display = '';
      showImportAnggaranAlert(`<i class="bi bi-check-circle me-1"></i>${importAnggaranData.length} baris siap diimpor${importAnggaranData.length > 25 ? ' (preview 25 baris pertama)' : ''}.`, 'success');
    } catch (err) {
      importAnggaranData = [];
      showImportAnggaranAlert('<i class="bi bi-x-circle me-1"></i>' + err.message, 'danger');
      document.getElementById('btn-confirm-impor-anggaran').style.display = 'none';
    }
  };
  reader.readAsArrayBuffer(file);
}


function previewKasRAK(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = async e => {
    try {
      await ensureXlsx();
      const wb = XLSX.read(e.target.result, { type: 'array', cellDates: true });
      const sheetName = wb.SheetNames.find(n => n.toUpperCase().includes('RAK')) || wb.SheetNames[0];
      const ws = wb.Sheets[sheetName];
      const rows = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '' });
      kasRakImportData = parseRakBelanjaSheet(rows);
      if (!kasRakImportData.length) throw new Error('Tidak ada baris belanja valid');
      const bulan = getKasBulan();
      document.getElementById('kas-rak-alert').innerHTML = `<i class="bi bi-check-circle me-1"></i>${kasRakImportData.length} baris siap diimpor dari sheet <strong>${sheetName}</strong>`;
      document.getElementById('kas-rak-preview-body').innerHTML = kasRakImportData.slice(0, 20).map(r =>
        `<tr><td>${r.kode_rekening}</td><td>${r.nama_rekening||'-'}</td><td style="max-width:160px">${r.nama_sub_kegiatan||'-'}</td><td class="kas-num">${formatKasAmount(r.anggaran)}</td><td class="kas-num">${formatKasAmount(r.bulan?.[bulan]||0)}</td></tr>`
      ).join('') + (kasRakImportData.length > 20 ? `<tr><td colspan="5" class="text-center text-muted">… dan ${kasRakImportData.length-20} baris lainnya</td></tr>` : '');
      document.getElementById('kas-rak-preview').style.display = '';
    } catch (err) {
      kasRakImportData = [];
      document.getElementById('kas-rak-alert').className = 'alert alert-danger py-2';
      document.getElementById('kas-rak-alert').textContent = err.message;
      document.getElementById('kas-rak-preview').style.display = '';
    }
  };
  reader.readAsArrayBuffer(file);
}


async function previewRealisasiPDF() {
  if (!realisasiReportCache) { alert('Belum ada data realisasi.'); return; }
  const btn = document.querySelector('#page-realisasi .btn-outline-danger');
  const orig = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Memuat…'; }
  try {
    const rows = await fetchRealisasiAllRows();
    if (!rows.length) { alert('Belum ada data realisasi.'); return; }
    realisasiPdfPreviewRows = rows;
    fillRealisasiPrint(rows);
    const stage = document.getElementById('rls-pdf-preview-stage');
    if (stage) stage.innerHTML = document.getElementById('realisasi-print')?.innerHTML || '';
    rlsPreviewZoomReset();
    const meta = getRealisasiPrintMeta();
    const metaEl = document.getElementById('rls-pdf-preview-meta');
    if (metaEl) {
      metaEl.textContent = `${meta.portalTitle} · TA ${meta.tahun} · ${rows.length} baris · ${document.querySelectorAll('#realisasi-print .rls-page').length} halaman`;
    }
    document.getElementById('rls-pdf-preview-backdrop')?.classList.add('open');
    document.getElementById('rls-pdf-preview-modal')?.classList.add('open');
  } catch (err) {
    alert('Gagal memuat preview PDF: ' + (err.message || err));
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
}


function printKasLaporan() {
  const { host, prevStyle } = mountKasLaporanForExport();
  fitKasLaporanPages(host);
  host.style.cssText = 'display:block;position:static;background:#fff;';
  document.body.classList.add('kas-printing');
  window.print();
  setTimeout(() => {
    document.body.classList.remove('kas-printing');
    restoreKasPrintHost(host, prevStyle);
  }, 500);
}


function printKasTahunanLaporan() {
  const { host, prevStyle } = mountKasTahunanForExport();
  fitKasLaporanPages(host);
  host.style.cssText = 'display:block;position:static;background:#fff;width:100%;';
  document.body.classList.add('kas-printing');
  window.print();
  setTimeout(() => {
    document.body.classList.remove('kas-printing');
    restoreKasPrintHost(host, prevStyle);
  }, 600);
}


function printRealisasiFromPreview() {
  if (!realisasiPdfPreviewRows.length) { alert('Belum ada data preview.'); return; }
  let styleEl = document.getElementById('realisasi-print-page-style');
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'realisasi-print-page-style';
    styleEl.textContent = '@media print { @page { size: A4 landscape; margin: 5mm; } }';
    document.head.appendChild(styleEl);
  }
  closeRealisasiPdfPreview();
  openPrintPreview('realisasi-printing', () => fillRealisasiPrint(realisasiPdfPreviewRows));
}


function pruneSelectedTrx(data) {
  const valid = new Set((data || []).map(t => t.id));
  for (const id of Array.from(selectedTrxIds)) {
    if (!valid.has(id)) selectedTrxIds.delete(id);
  }
}


function realisasiPdfFilename() {
  const f = getRealisasiFilterParams();
  const tahun = f.tahun || realisasiReportCache?.tahun_label || DB.tahun || 2026;
  return `SIPKEU_Realisasi_${tahun}.pdf`;
}


function recalcAllPotonganRows() {
  const dpp = parseFloat(document.getElementById('f-nilai')?.value) || 0;
  const rows = Array.from(document.querySelectorAll('#potongan-rows .potongan-row'));
  const ppnRows = [];
  const otherRows = [];
  rows.forEach(row => {
    const idx = row.dataset.idx;
    const catalogId = row.querySelector('.potongan-jenis')?.value;
    const catalog = getCatalogItem(catalogId);
    const kategori = row.querySelector('.potongan-kategori')?.value || 'pajak';
    const tarif = parseTarifInput(row.querySelector('.potongan-tarif')?.value);
    const nilaiEl = row.querySelector('.potongan-nilai');
    const isPpn = isPpnCatalog(catalog) && kategori === 'pajak';
    const entry = { row, idx, catalog, tarif, kategori, nilaiEl, isManual: !!potonganManualFlags[idx] };
    if (isPpn) ppnRows.push(entry);
    else otherRows.push(entry);
  });

  let totalPPN = 0;
  ppnRows.forEach(entry => {
    if (entry.isManual) {
      totalPPN += parseFloat(entry.nilaiEl?.value) || 0;
      return;
    }
    const nilai = calcPotonganNilai(dpp, entry.catalog, entry.tarif);
    if (nilai != null && entry.nilaiEl) {
      entry.nilaiEl.value = nilai;
      totalPPN += nilai;
    }
  });

  otherRows.forEach(entry => {
    if (entry.isManual) return;
    if (entry.kategori === 'potongan' || entry.catalog?.base === 'manual') return;
    const nilai = calcPotonganNilai(dpp, entry.catalog, entry.tarif, { ppnTotal: totalPPN });
    if (nilai != null && entry.nilaiEl) entry.nilaiEl.value = nilai;
  });

  updatePotonganSummaryDisplay();
}


function recalcKasAllTables() {
  recalcKasMainRollup();
  recalcKasPenRollup();
}


function recalcKasMainRollup() {
  const tbody = document.getElementById('kas-realisasi-body');
  if (!tbody) return;
  const map = kasReadMainRealisasiFromDOM();
  tbody.querySelectorAll('tr[data-kode]').forEach(tr => {
    const kode = tr.dataset.kode;
    const sisaLalu = parseKasNumber(tr.children[2]?.textContent);
    const anggaran = parseKasNumber(tr.children[3]?.textContent);
    const realisasi = map[kode] ?? 0;
    const calc = tr.querySelector('.kas-realisasi-calc');
    if (calc) calc.textContent = formatKasAmount(realisasi);
    kasUpdateRowSisaPct(tr, sisaLalu, anggaran, realisasi);
  });
}


function recalcKasPenRollup() {
  const tbody = document.getElementById('kas-realisasi-pen-body');
  if (!tbody) return;
  const mainMap = kasReadMainRealisasiFromDOM();
  const penDetails = kasReadPenRealisasiFromDOM();
  const penMap = kasComputePenRealisasiMap(mainMap, penDetails);

  tbody.querySelectorAll('tr[data-pen-key]').forEach(tr => {
    const kode = tr.dataset.kode;
    const penKey = tr.dataset.penKey || kode;
    const sisaLalu = parseKasNumber(tr.children[2]?.textContent);
    const anggaran = parseKasNumber(tr.children[3]?.textContent);
    let realisasi = 0;
    if (kasPenRealisasiEditable({ isDetail: tr.classList.contains('lvl-detail'), kode, angOnly: tr.dataset.angOnly === '1', afterTotal: tr.classList.contains('after-total') })) {
      realisasi = penDetails[kode] || 0;
    } else if (penKey === 'TOTAL_SERAPAN') {
      realisasi = penMap['TOTAL_SERAPAN'];
    } else if (penKey === 'TOTAL_PEN') {
      realisasi = penMap['TOTAL_PEN'];
    } else if (kode && penMap[kode] != null) {
      realisasi = penMap[kode];
    }
    const calc = tr.querySelector('.kas-realisasi-calc');
    if (calc) calc.textContent = formatKasAmount(realisasi);
    kasUpdateRowSisaPct(tr, sisaLalu, anggaran, realisasi);
    const pctEl = tr.querySelector('.kas-calc-pct');
    if (pctEl && anggaran > 0 && tr.dataset.angOnly !== '1') {
      const pct = (realisasi / anggaran) * 100;
      pctEl.textContent = pct.toFixed(2) + '%';
      pctEl.className = 'kas-num kas-calc-pct ' + kasPctClass(pct);
    }
  });
}


function recalcPotonganRow(idx, force) {
  recalcAllPotonganRows();
}


function registerPdfFilename() {
  const slug = buildRegisterFilterLabel().replace(/[^\w\-]+/g, '_').slice(0, 40);
  return `SIPKEU_Register_${slug}_${DB.tahun || 2026}.pdf`;
}


function reindexPotonganRows() {
  const rows = document.querySelectorAll('#potongan-rows .potongan-row');
  const newFlags = {};
  rows.forEach((row, i) => {
    const oldIdx = row.dataset.idx;
    row.dataset.idx = i;
    newFlags[i] = potonganManualFlags[oldIdx];
    row.querySelector('.potongan-jenis').setAttribute('onchange', `onPotonganJenisChange(${i})`);
    row.querySelector('.potongan-jenis-custom')?.setAttribute('oninput', `onPotonganCustomJenisInput(${i})`);
    row.querySelector('.potongan-tarif')?.setAttribute('oninput', `onPotonganTarifInput(${i})`);
    row.querySelector('.potongan-kategori')?.setAttribute('onchange', `onPotonganKategoriChange(${i})`);
    row.querySelector('.potongan-nilai')?.setAttribute('oninput', `onPotonganNilaiInput(${i})`);
    row.querySelector('.btn-remove-row')?.setAttribute('onclick', `removePotonganFormRow(${i})`);
  });
  potonganManualFlags = newFlags;
}


function removePotonganFormRow(idx) {
  getPotonganRowEl(idx)?.remove();
  delete potonganManualFlags[idx];
  reindexPotonganRows();
  recalcAllPotonganRows();
  syncTaxFieldVisibility();
  updateNoBPK();
}


function renderAdminRekapPptkRace() {
  const wrap = document.getElementById('sao-rekap-pptk-race');
  const legend = document.getElementById('sao-rekap-pptk-legend');
  if (!wrap) return;
  const stats = adminRekapCache.pptk_stats || [];

  const enriched = stats.map(p => ({
    pptk: p.pptk,
    portal_id: p.portal_id || 'sekretariat',
    portal: (p.portal_label || p.portal_id || '').replace('SIPKEU ', ''),
    pagu: p.anggaran || 0,
    realisasi: p.realisasi || 0,
    count: p.count || 0,
  }));
  const sorted = [...enriched].sort((a, b) => b.realisasi - a.realisasi || b.pagu - a.pagu || a.pptk.localeCompare(b.pptk, 'id'));
  const maxReal = sorted.length ? Math.max(...sorted.map(p => p.realisasi)) : 0;

  if (!sorted.length) {
    wrap.innerHTML = '<div class="op-race-empty"><i class="bi bi-compass me-1"></i> Belum ada data PPTK — impor RAK/anggaran di portal SIPKEU.</div>';
    if (legend) legend.innerHTML = '';
    return;
  }

  const assignmentMaps = buildPortalPptkAssignmentMaps(sorted);

  wrap.innerHTML = sorted.map((p, i) => {
    const pct = p.pagu > 0
      ? Math.min(100, Math.max(5, (p.realisasi / p.pagu) * 100))
      : (maxReal > 0 ? Math.max(8, (p.realisasi / maxReal) * 100) : 8);
    const shortName = p.pptk.length > 26 ? p.pptk.slice(0, 24) + '…' : p.pptk;
    const sisa = Math.max(0, p.pagu - p.realisasi);
    const pctLabel = p.pagu > 0 ? ((p.realisasi / p.pagu) * 100).toFixed(1) + '%' : '—';
    const portalAssign = assignmentMaps.get(p.portal_id);
    const runnerIdx = portalAssign?.map.get(p.pptk) ?? -1;
    return `<div class="op-race-lane" style="--lane-delay:${i * 0.06}s;--progress:${pct.toFixed(1)}%">
      <div class="op-race-label">
        <div class="op-wanted">${escHtml(p.portal)}</div>
        <strong title="${escHtml(p.pptk)}">${escHtml(shortName)}</strong>
        <small>Pagu: ${formatRupiah(p.pagu)}<br>Realisasi: ${formatRupiah(p.realisasi)} · ${p.count || 0} trx</small>
      </div>
      <div class="op-race-track-wrap">
        <div class="op-runner-hover-tip">
          <div class="tip-title">${escHtml(p.pptk)}</div>
          <div class="tip-row"><span>Portal</span><strong>${escHtml(p.portal)}</strong></div>
          <div class="tip-row"><span>Pagu</span><strong>${formatRupiah(p.pagu)}</strong></div>
          <div class="tip-row"><span>Realisasi</span><strong>${formatRupiah(p.realisasi)}</strong></div>
          <div class="tip-row"><span>Sisa</span><strong>${formatRupiah(sisa)}</strong></div>
          <div class="tip-pct">${pctLabel} dari pagu</div>
        </div>
        <div class="op-race-track">
          <div class="op-race-fill"></div>
          <div class="op-race-runner${portalRunnerClass(p.portal_id, runnerIdx)}" tabindex="0" role="button" aria-label="Detail pagu ${escHtml(p.pptk)}">
            ${portalRunnerImg(p.portal_id, runnerIdx)}<span class="op-race-dust" style="left:-6px;animation-delay:${i * 0.08}s"></span>
          </div>
        </div>
      </div>
    </div>`;
  }).join('');

  if (legend) {
    const portalsInData = [...new Set(sorted.map(p => p.portal_id))];
    legend.innerHTML = portalsInData.map(portalId => {
      const portalLabel = SETTINGS_PORTAL_LABELS[portalId] || portalId;
      const { runnerSet, map } = assignmentMaps.get(portalId) || { runnerSet: getPptkRunnerSetForPortal(portalId), map: new Map() };
      const ownerByIdx = new Map();
      map.forEach((idx, pptk) => { if (idx >= 0) ownerByIdx.set(idx, pptk); });
      const charsHtml = runnerSet.chars.map((c, i) => {
        const owner = ownerByIdx.get(i);
        const shortOwner = owner && owner.length > 18 ? owner.slice(0, 16) + '…' : owner;
        const cls = owner ? 'is-assigned' : 'is-free';
        const title = owner ? `Dipakai: ${escHtml(owner)}` : 'Belum dipakai';
        return `<span class="${cls}" title="${title}"><img src="${runnerSet.base}${c.file}?v=${runnerSet.ver}" alt="${escHtml(c.label)}" style="width:26px;height:26px;object-fit:contain;vertical-align:middle" /> ${escHtml(c.label)}${owner ? ` · ${escHtml(shortOwner)}` : ''}</span>`;
      }).join('');
      return `<span class="sao-rekap-legend-group"><strong>${escHtml(portalLabel)}:</strong> ${charsHtml}</span>`;
    }).join('') + `<span style="margin-left:auto;opacity:.85">${sorted.length} PPTK · ikon sesuai portal SIPKEU · arahkan kursor ke pelari</span>`;
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      wrap.querySelectorAll('.op-race-lane').forEach(lane => lane.classList.add('is-loaded'));
    });
  });
}


function renderDashboardData(data) {
  document.getElementById('stat-total').textContent = data.total_transaksi || 0;
  const pendingEl = document.getElementById('stat-pending-trx');
  if (pendingEl) pendingEl.textContent = data.pending_approval || 0;
  document.getElementById('stat-nilai').textContent = formatRupiah(data.total_nilai);
  document.getElementById('stat-pajak').textContent = formatRupiah(data.total_pajak);
  document.getElementById('stat-bersih').textContent = formatRupiah(data.nilai_bersih);
  document.getElementById('stat-pagu').textContent = formatRupiah(data.total_pagu || 0);
  document.getElementById('stat-realisasi').textContent = formatRupiah(data.realisasi || 0);
  document.getElementById('stat-sisa-pagu').textContent = formatRupiah(data.sisa_pagu || 0);
  const pct = data.persen_realisasi || 0;
  document.getElementById('stat-persen-realisasi').textContent = (data.total_pagu ? pct.toFixed(1) + '%' : '—');
  document.getElementById('stat-pagu-bar').style.width = Math.min(100, Math.max(0, pct)) + '%';

  const tbody = document.getElementById('recent-tbody');
  if (!data.recent_transaksi || !data.recent_transaksi.length) {
    tbody.innerHTML = `<tr><td colspan="6"><div class="empty-state"><i class="bi bi-inbox"></i><p>Belum ada transaksi</p></div></td></tr>`;
  } else {
    tbody.innerHTML = data.recent_transaksi.map(t => `
      <tr><td>${formatTanggal(t.tanggal)}</td>
      <td style="max-width:180px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${t.kegiatan}">${t.kegiatan||'-'}</td>
      <td>${t.penerima||'-'}</td>
      <td><span class="badge bg-light text-dark">${t.no_bpk||'-'}</span></td>
      <td>${trxStatusBadge(t)}</td>
      <td class="text-end"><span class="badge-rupiah">${formatRupiah(t.nilai)}</span></td></tr>`).join('');
  }

  const keg = (data.nilai_per_kegiatan || []).sort((a,b) => b.total-a.total);
  const colors = ['#ff6b00','#3b82f6','#22c55e','#fbbf24','#ef4444','#8b5cf6','#06b6d4'];
  if (chartKegiatan) chartKegiatan.destroy();
  chartKegiatan = new Chart(document.getElementById('chartKegiatan'), {
    type: 'bar',
    data: { labels: keg.map(k => k.kegiatan.length > 30 ? k.kegiatan.slice(0,30)+'…' : k.kegiatan), datasets: [{ label:'Nilai', data: keg.map(k=>k.total), backgroundColor: colors, borderRadius: 8, borderSkipped: false }] },
    options: { responsive:true, maintainAspectRatio:false, plugins:{legend:{display:false}}, scales:{y:{ticks:{callback:v=>'Rp '+(v/1000000).toFixed(1)+'jt',font:{size:10},color:'#94a3b8'},grid:{color:'rgba(56,189,248,.08)'}},x:{ticks:{font:{size:10},color:'#94a3b8'},grid:{display:false}}} }
  });

  // chartDoughnut lives on Analisis page — filled by renderDashAccountSection

  const monthly = (data.monthly_stats||[]).sort((a,b)=>a.bulan.localeCompare(b.bulan));
  const nm = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
  const bulanLabels = monthly.map(m=>{ const [y,mo]=m.bulan.split('-'); return nm[parseInt(mo)-1]+' '+y; });
  if (chartMonthly) chartMonthly.destroy();
  chartMonthly = new Chart(document.getElementById('chartMonthly'), {
    type:'line',
    data:{ labels:bulanLabels, datasets:[
      {label:'Nilai Bruto',data:monthly.map(m=>m.nilai),borderColor:'#ff6b00',backgroundColor:'rgba(255,107,0,.12)',borderWidth:2,fill:true,tension:.4,pointRadius:4,pointBackgroundColor:'#ff6b00'},
      {label:'Pajak',data:monthly.map(m=>m.pajak),borderColor:'#3b82f6',backgroundColor:'rgba(59,130,246,.1)',borderWidth:2,fill:true,tension:.4,pointRadius:4,pointBackgroundColor:'#3b82f6'}
    ]},
    options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'top',labels:{font:{size:12},color:'#94a3b8'}}},scales:{y:{ticks:{callback:v=>'Rp '+(v/1000000).toFixed(1)+'jt',font:{size:10},color:'#94a3b8'},grid:{color:'rgba(56,189,248,.08)'}},x:{ticks:{font:{size:10},color:'#94a3b8'},grid:{display:false}}}}
  });

  renderOpPptkRaceChart(data.nilai_per_pptk || []);

  const paguN = Number(data.total_pagu) || 0;
  const realN = Number(data.realisasi) || 0;
  const sisaN = Number(data.sisa_pagu) || Math.max(0, paguN - realN);
  const pctN = Number(data.persen_realisasi) || (paguN > 0 ? (realN / paguN) * 100 : 0);
  dashKpiCache = {
    pagu: paguN,
    realisasi: realN,
    sisa: sisaN,
    pct: pctN,
    monthlyCum: buildDashMonthCum(monthly, paguN),
  };
  dashBudgetCache = { monthly: monthly.slice(), pagu: paguN, realisasi: realN };
  dashRecentTxCache = Array.isArray(data.recent_transaksi) ? data.recent_transaksi.slice() : [];
  renderDashMonthChips();
  applyDashMonthFilterToKpis();
  try { updateRakMetaUI(); } catch (_) {}
  try {
    renderDashForecast(dashBudgetCache.monthly, dashKpiCache.pagu, dashKpiCache.realisasi);
  } catch (e) { console.warn('renderDashForecast:', e); }
  try {
    if (typeof syncDashAnomalyUI === 'function' && typeof detectDashAnomalies === 'function') {
      syncDashAnomalyUI(detectDashAnomalies(anomTxSource()));
    }
  } catch (e) { console.warn('dash anomaly sync:', e); }
}


function renderGajiDashboard() {
  const d = gajiStateCache?.dashboard || {};
  const paguEl = document.getElementById('gaji-stat-pagu');
  const reaEl = document.getElementById('gaji-stat-realisasi-sd');
  const kebEl = document.getElementById('gaji-stat-kebutuhan');
  const sisaEl = document.getElementById('gaji-stat-sisa');
  if (paguEl) paguEl.textContent = formatRupiah(d.total_pagu || 0);
  if (reaEl) reaEl.textContent = formatRupiah(d.total_realisasi_sd || 0);
  if (kebEl) kebEl.textContent = formatRupiah(d.total_kebutuhan_tahun || 0);
  const { pns, pppk, total } = gajiGetPegawaiCounts();
  document.getElementById('gaji-stat-pegawai').textContent = total.toLocaleString('id-ID');
  const badges = document.getElementById('gaji-stat-pegawai-badges');
  if (badges) {
    badges.innerHTML = [
      pns > 0 ? gajiPegawaiBadge('gaji_pns', pns) : '',
      pppk > 0 ? gajiPegawaiBadge('gaji_pppk', pppk) : '',
    ].filter(Boolean).join('') || '<span class="text-muted" style="font-size:11px">Belum diisi — gunakan panel di atas</span>';
  }
  if (sisaEl) sisaEl.textContent = formatRupiah(d.total_sisa_anggaran || 0);
  const selisih = d.total_selisih_pagu || 0;
  const el = document.getElementById('gaji-stat-selisih');
  if (el) {
    el.textContent = formatRupiah(Math.abs(selisih)) + (selisih < 0 ? ' (kurang)' : selisih > 0 ? ' (sisa)' : '');
    el.classList.remove('gaji-kebutuhan-negatif', 'gaji-kebutuhan-positif');
    if (selisih < 0) el.classList.add('gaji-kebutuhan-negatif');
    else if (selisih > 0) el.classList.add('gaji-kebutuhan-positif');
    el.style.color = '';
  }
  const pagu = d.total_pagu || 0;
  const rea = d.total_realisasi_sd || 0;
  const pct = pagu > 0 ? Math.min(100, (rea / pagu) * 100) : 0;
  const pctEl = document.getElementById('gaji-dash-pct-val');
  if (pctEl) pctEl.textContent = pct.toFixed(1) + '%';
  const pctStatEl = document.getElementById('gaji-stat-persen');
  if (pctStatEl) pctStatEl.textContent = pct.toFixed(1) + '%';
  [paguEl, reaEl, kebEl, sisaEl, el, pctStatEl].forEach(fitGajiStatVal);
  const catEl = document.getElementById('gaji-dash-categories');
  const cats = d.category_summaries || [];
  if (catEl) {
    catEl.innerHTML = cats.length ? cats.map(c => {
      const p = c.pagu > 0 ? Math.min(100, ((c.realisasi_sd || 0) / c.pagu) * 100) : 0;
      return `<div class="gaji-cat-card">
        <div class="lbl">${escHtml(c.label)}</div>
        <div class="val gaji-cat-val">${formatRupiah(c.realisasi_sd || 0)}</div>
        <div class="sub">
          <span>Pagu ${formatRupiah(c.pagu || 0)}</span>
          <span>Sisa ${formatRupiah(c.kebutuhan_sisa || 0)}</span>
        </div>
        <div class="bar"><span style="width:${p.toFixed(0)}%"></span></div>
      </div>`;
    }).join('') : '<div class="text-muted" style="font-size:12px;padding:8px">Upload template anggaran untuk melihat ringkasan kategori</div>';
    catEl.querySelectorAll('.gaji-cat-val').forEach(fitGajiStatVal);
  }
  renderGajiDashboardInsights(d, cats);
  renderGajiDashboardCharts();
}


async function renderGajiDashboardCharts() {
  if (!document.getElementById('gaji-page-dashboard')?.classList.contains('active')) return;
  try { await loadScript(SIPKEU_SCRIPTS.chart); } catch (_) { return; }
  if (typeof Chart === 'undefined') return;

  const rekap = gajiStateCache?.rekap || [];
  const cats = gajiStateCache?.dashboard?.category_summaries || [];
  const rekeningMonthly = gajiStateCache?.dashboard?.rekening_monthly || [];
  const pekerjaanRows = gajiStateCache?.dashboard?.rekening_pekerjaan || [];
  const programMeta = gajiStateCache?.dashboard?.program_meta || {};
  const rekeningCount = gajiStateCache?.dashboard?.rekening_count || gajiStateCache?.rekening?.length || 0;
  const tahun = gajiStateCache?.tahun || new Date().getFullYear();
  const countEl = document.getElementById('gaji-chart-rekening-count');
  const tahunEl = document.getElementById('gaji-chart-rekening-tahun');
  if (countEl) countEl.textContent = Number(rekeningCount).toLocaleString('id-ID');
  if (tahunEl) tahunEl.textContent = String(tahun);
  renderGajiRekeningChartProgram(programMeta, pekerjaanRows);

  const GAJI_CHART_BLUE = { line: '#3B82F6', fill: 'rgba(59,130,246,.12)', bar: 'rgba(59,130,246,.85)', border: '#1E3A8A' };
  const GAJI_CHART_CYAN = { line: '#60A5FA', fill: 'rgba(96,165,250,.1)', bar: 'rgba(30,58,138,.75)', border: '#2563EB' };
  const GAJI_PALETTE = ['#1E3A8A', '#3B82F6', '#10B981', '#F59E0B', '#8B5CF6', '#EF4444'];

  const bulanList = rekeningMonthly.length
    ? rekeningMonthly.map(r => r.bulan)
    : GAJI_BULAN_LIST;
  const rekLabels = rekeningMonthly.length
    ? rekeningMonthly.map(r => r.label_bulan || GAJI_BULAN_LABELS[r.bulan] || r.bulan)
    : GAJI_BULAN_LIST.map(b => GAJI_BULAN_LABELS[b]);
  const rekAng = rekeningMonthly.length
    ? rekeningMonthly.map(r => r.anggaran || 0)
    : GAJI_BULAN_LIST.map(() => 0);
  const rekRea = rekeningMonthly.length
    ? rekeningMonthly.map(r => r.realisasi || 0)
    : GAJI_BULAN_LIST.map(() => 0);
  const focusBulan = gajiResolveRekeningFocusBulan(bulanList);
  gajiRekeningChartFocusBulan = focusBulan;
  const rekSerapan = rekAng.map((a, i) => gajiRekeningSerapanPct(a, rekRea[i]));

  gajiRenderRekeningChartKPI(rekeningMonthly, focusBulan);
  gajiRenderRekeningMonthStrip(rekeningMonthly, focusBulan);

  if (gajiChartRekeningMonthly) { gajiChartRekeningMonthly.destroy(); gajiChartRekeningMonthly = null; }
  if (gajiChartRekeningPekerjaan) { gajiChartRekeningPekerjaan.destroy(); gajiChartRekeningPekerjaan = null; }
  const rekeningChartEl = document.getElementById('gaji-chart-rekening-monthly');
  if (rekeningChartEl) {
    gajiChartRekeningMonthly = new Chart(rekeningChartEl, {
      type: 'bar',
      data: {
        labels: rekLabels,
        datasets: [
          {
            label: 'Anggaran RAK',
            data: rekAng,
            backgroundColor: 'rgba(148,163,184,.32)',
            borderColor: '#94a3b8',
            borderWidth: 1,
            borderRadius: 8,
            borderSkipped: false,
            barPercentage: 0.55,
            categoryPercentage: 0.72,
            order: 2,
            yAxisID: 'y',
          },
          {
            label: 'Realisasi',
            data: rekRea,
            backgroundColor: (ctx) => {
              const { chart } = ctx;
              const { ctx: c, chartArea } = chart;
              if (!chartArea) return 'rgba(59,130,246,.85)';
              return gajiRekeningChartGradient(c, chartArea);
            },
            borderColor: '#1E3A8A',
            borderWidth: 1,
            borderRadius: 8,
            borderSkipped: false,
            barPercentage: 0.55,
            categoryPercentage: 0.72,
            order: 1,
            yAxisID: 'y',
          },
          {
            label: 'Serapan (%)',
            data: rekSerapan,
            type: 'line',
            borderColor: '#10B981',
            backgroundColor: 'rgba(16,185,129,.12)',
            borderWidth: 2.5,
            pointRadius: 5,
            pointHoverRadius: 7,
            pointBackgroundColor: '#fff',
            pointBorderColor: '#10B981',
            pointBorderWidth: 2,
            tension: 0.35,
            fill: false,
            order: 0,
            yAxisID: 'yPct',
          },
        ],
      },
      plugins: [gajiRekeningSerapanPlugin],
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              title: items => items[0]?.label || '',
              label: ctx => {
                if (ctx.dataset.yAxisID === 'yPct') return ` Serapan: ${(ctx.raw || 0).toFixed(1)}%`;
                return ` ${ctx.dataset.label}: ${formatRupiah(ctx.raw || 0)}`;
              },
              afterBody: items => {
                if (!items.length || !rekeningMonthly.length) return [];
                const idx = items[0].dataIndex;
                const row = rekeningMonthly[idx];
                if (!row) return [];
                const sisa = (row.anggaran || 0) - (row.realisasi || 0);
                const pct = gajiRekeningSerapanPct(row.anggaran, row.realisasi).toFixed(1);
                return [`Sisa: ${formatRupiah(sisa)}`, `Serapan bulan: ${pct}%`];
              },
            },
          },
        },
        scales: {
          x: {
            ticks: {
              color: '#64748b',
              font: { size: 11, weight: '600' },
              callback: (_, i) => {
                const key = rekeningMonthly[i]?.bulan || GAJI_BULAN_LIST[i];
                const lbl = rekLabels[i];
                return key === gajiRekeningChartFocusBulan ? `▶ ${lbl}` : lbl;
              },
            },
            grid: { display: false },
          },
          y: {
            position: 'left',
            ticks: { color: '#64748b', callback: v => formatGajiChartAxis(v), font: { size: 10 } },
            grid: { color: 'rgba(14,165,233,.08)' },
            title: { display: true, text: 'Nilai (Rp)', color: '#94a3b8', font: { size: 10 } },
          },
          yPct: {
            position: 'right',
            min: 0,
            max: 100,
            ticks: { color: '#10B981', callback: v => v + '%', font: { size: 10 } },
            grid: { drawOnChartArea: false },
            title: { display: true, text: 'Serapan', color: '#10B981', font: { size: 10 } },
          },
        },
        onClick: (_evt, elements, chart) => {
          if (!elements.length) return;
          const idx = elements[0].index;
          const key = rekeningMonthly[idx]?.bulan || GAJI_BULAN_LIST[idx];
          if (!key) return;
          gajiRekeningChartFocusBulan = key;
          gajiRefreshRekeningChartFocus();
        },
      },
    });
    gajiChartRekeningMonthly.$gajiFocusBulan = focusBulan;
    gajiChartRekeningMonthly.$gajiBulanList = bulanList;
  }
  renderGajiRekeningPekerjaanChart(pekerjaanRows, focusBulan);

  const monthLabels = rekap.length
    ? rekap.map(r => (r.label_bulan || r.bulan || '').slice(0, 3))
    : GAJI_BULAN_LIST.map(b => GAJI_BULAN_LABELS[b].slice(0, 3));
  const monthReal = rekap.length ? rekap.map(r => r.total_realisasi || 0) : GAJI_BULAN_LIST.map(() => 0);
  const monthAng = rekap.length ? rekap.map(r => r.total_anggaran || 0) : GAJI_BULAN_LIST.map(() => 0);

  if (gajiChartMonthly) { gajiChartMonthly.destroy(); gajiChartMonthly = null; }
  const monthlyEl = document.getElementById('gaji-chart-monthly');
  if (monthlyEl) {
    gajiChartMonthly = new Chart(monthlyEl, {
      type: 'line',
      data: {
        labels: monthLabels,
        datasets: [
          {
            label: 'Realisasi',
            data: monthReal,
            borderColor: GAJI_CHART_BLUE.line,
            backgroundColor: GAJI_CHART_BLUE.fill,
            fill: true, tension: 0.38, borderWidth: 3, pointRadius: 4,
            pointBackgroundColor: '#fff', pointBorderColor: GAJI_CHART_BLUE.line, pointBorderWidth: 2,
          },
          {
            label: 'Anggaran',
            data: monthAng,
            borderColor: GAJI_CHART_CYAN.line,
            backgroundColor: 'transparent',
            borderDash: [6, 4], tension: 0.38, borderWidth: 2, pointRadius: 3,
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { position: 'top', labels: { color: '#475569', boxWidth: 14, padding: 12, font: { size: 11, weight: '600' } } },
          tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${formatRupiah(ctx.raw || 0)}` } },
        },
        scales: {
          x: { ticks: { color: '#64748b', font: { size: 10 } }, grid: { color: 'rgba(14,165,233,.06)' } },
          y: { ticks: { color: '#64748b', callback: v => formatGajiChartAxis(v), font: { size: 10 } }, grid: { color: 'rgba(14,165,233,.08)' } },
        },
      },
    });
  }

  const catWithReal = cats.filter(c => (c.realisasi_sd || 0) > 0 || (c.pagu || 0) > 0);
  const catLabels = catWithReal.map(c => c.label);
  const catRealVals = catWithReal.map(c => c.realisasi_sd || 0);

  if (gajiChartDoughnut) { gajiChartDoughnut.destroy(); gajiChartDoughnut = null; }
  const doughnutEl = document.getElementById('gaji-chart-doughnut');
  if (doughnutEl) {
    gajiChartDoughnut = new Chart(doughnutEl, {
      type: 'doughnut',
      data: {
        labels: catLabels.length ? catLabels : ['Belum ada data'],
        datasets: [{
          data: catRealVals.length ? catRealVals : [1],
          backgroundColor: catRealVals.length ? GAJI_PALETTE.slice(0, catLabels.length) : ['#e2e8f0'],
          borderColor: '#fff', borderWidth: 3, hoverOffset: 8,
        }],
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '62%',
        plugins: {
          legend: { position: 'bottom', labels: { color: '#475569', boxWidth: 10, padding: 8, font: { size: 10 } } },
          tooltip: { callbacks: { label: ctx => `${ctx.label}: ${formatRupiah(ctx.raw || 0)}` } },
        },
      },
    });
  }

  const catPagu = catWithReal.map(c => c.pagu || 0);
  const catReal = catWithReal.map(c => c.realisasi_sd || 0);

  if (gajiChartCategory) { gajiChartCategory.destroy(); gajiChartCategory = null; }
  const catEl = document.getElementById('gaji-chart-category');
  if (catEl) {
    gajiChartCategory = new Chart(catEl, {
      type: 'bar',
      data: {
        labels: catLabels.length ? catLabels : ['Belum ada data'],
        datasets: [
          {
            label: 'Pagu',
            data: catPagu.length ? catPagu : [0],
            backgroundColor: 'rgba(148,163,184,.35)',
            borderColor: '#94a3b8', borderWidth: 1, borderRadius: 6,
            barPercentage: 0.65, categoryPercentage: 0.7,
          },
          {
            label: 'Realisasi s/d Bulan',
            data: catReal.length ? catReal : [0],
            backgroundColor: GAJI_CHART_BLUE.bar,
            borderColor: GAJI_CHART_BLUE.border, borderWidth: 1, borderRadius: 6,
            barPercentage: 0.65, categoryPercentage: 0.7,
          },
        ],
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top', labels: { color: '#475569', boxWidth: 14, font: { size: 11, weight: '600' } } },
          tooltip: { callbacks: { label: ctx => `${ctx.dataset.label}: ${formatRupiah(ctx.raw || 0)}` } },
        },
        scales: {
          x: { ticks: { color: '#64748b', maxRotation: 35, font: { size: 10 } }, grid: { display: false } },
          y: { ticks: { color: '#64748b', callback: v => formatGajiChartAxis(v), font: { size: 10 } }, grid: { color: 'rgba(14,165,233,.08)' } },
        },
      },
    });
  }
}


function renderGajiDashboardInsights(d, cats) {
  const thinEl = document.getElementById('gaji-insight-thin');
  const alertEl = document.getElementById('gaji-insight-alerts');
  if (!thinEl && !alertEl) return;
  const list = (cats || d?.category_summaries || []).slice()
    .filter(c => (c.pagu || 0) > 0)
    .sort((a, b) => (a.kebutuhan_sisa ?? a.pagu - (a.realisasi_sd || 0)) - (b.kebutuhan_sisa ?? b.pagu - (b.realisasi_sd || 0)))
    .slice(0, 10);
  if (thinEl) {
    thinEl.innerHTML = list.length ? list.map(c => {
      const sisa = c.kebutuhan_sisa ?? ((c.pagu || 0) - (c.realisasi_sd || 0));
      const p = c.pagu > 0 ? ((c.realisasi_sd || 0) / c.pagu) * 100 : 0;
      const cls = sisa <= 0 ? 'danger' : p >= 90 ? 'warn' : 'ok';
      return `<li><span class="lbl">${escHtml(c.label)}</span><span class="amt ${cls}">${formatRupiah(Math.max(0, sisa))}</span></li>`;
    }).join('') : '<li class="text-muted" style="border:none">Belum ada data kategori</li>';
  }
  if (alertEl) {
    const alerts = [];
    list.filter(c => {
      const sisa = c.kebutuhan_sisa ?? ((c.pagu || 0) - (c.realisasi_sd || 0));
      return sisa <= 0 || (c.pagu > 0 && ((c.realisasi_sd || 0) / c.pagu) >= 0.95);
    }).slice(0, 5).forEach(c => {
      const sisa = c.kebutuhan_sisa ?? ((c.pagu || 0) - (c.realisasi_sd || 0));
      const danger = sisa <= 0;
      alerts.push(`<div class="gaji-alert-item${danger ? ' danger' : ''}"><i class="bi bi-${danger ? 'x-circle' : 'exclamation-circle'}"></i><span><strong>${escHtml(c.label)}</strong> — ${danger ? 'sisa anggaran habis' : 'realisasi ≥ 95% pagu'}</span></div>`);
    });
    const pagu = d?.total_pagu || 0;
    const rea = d?.total_realisasi_sd || 0;
    if (pagu > 0 && rea / pagu >= 0.9 && !alerts.length) {
      alerts.push('<div class="gaji-alert-item ok"><i class="bi bi-check-circle"></i><span>Realisasi keseluruhan mendekati pagu — pantau komponen menipis.</span></div>');
    }
    alertEl.innerHTML = alerts.length ? alerts.join('') : '<div class="gaji-alert-item ok"><i class="bi bi-check-circle"></i><span>Semua komponen dalam batas aman.</span></div>';
  }
}


function renderGajiKebutuhan() {
  const tb = document.getElementById('gaji-kebutuhan-body');
  const foot = document.getElementById('gaji-kebutuhan-foot');
  const summaryEl = document.getElementById('gaji-keb-summary');
  const contextEl = document.getElementById('gaji-keb-context');
  if (!tb) return;
  const rows = gajiStateCache?.kebutuhan_rekening || [];
  const bulanList = getGajiKebBulanList();
  const bulanLabel = gajiKebBulanLabel(bulanList);
  const multi = bulanList.length > 1;
  const tahun = getGajiKebTahun();
  const angCol = document.getElementById('gaji-keb-col-anggaran');
  if (angCol) angCol.textContent = multi ? 'Anggaran Terpilih' : 'Anggaran Bulan';
  if (!rows.length) {
    tb.innerHTML = '<tr><td colspan="8" class="text-muted text-center py-5"><i class="bi bi-inbox d-block mb-2" style="font-size:28px;opacity:.35"></i>Belum ada rekening — upload <strong>Templet Anggaran Gaji.xlsx</strong> di menu Anggaran RAK</td></tr>';
    if (foot) foot.innerHTML = '';
    if (summaryEl) summaryEl.innerHTML = '';
    if (contextEl) contextEl.style.display = 'none';
    return;
  }
  const first = rows[0];
  if (contextEl) {
    contextEl.style.display = 'flex';
    contextEl.innerHTML = [
      `<span><i class="bi bi-folder2-open me-1"></i><strong>Kegiatan:</strong> ${escHtml(first.kegiatan || '—')}</span>`,
      `<span class="gaji-keb-ctx-sep">|</span>`,
      `<span><strong>Sub:</strong> ${escHtml(first.sub_kegiatan || '—')}</span>`,
    ].join('');
  }
  let totPagu = 0, totAng = 0, totRea = 0, totKeb = 0, totSur = 0;
  tb.innerHTML = rows.map((r, i) => {
    totPagu += r.pagu || 0;
    totAng += r.anggaran || 0;
    totRea += r.realisasi_sd || 0;
    totKeb += r.kebutuhan || 0;
    totSur += r.surplus || 0;
    const surCls = gajiSelisihClass(r.surplus);
    const badge = gajiKebJenisBadge(r.nama, r.kode);
    const meta = badge ? `<div class="gaji-keb-nama-meta">${badge}</div>` : '';
    return `<tr data-kode="${escHtml(r.kode)}" data-anggaran="${r.anggaran || 0}">
      <td class="gaji-keb-col-no text-muted">${i + 1}</td>
      <td class="gaji-keb-kode">${escHtml(r.kode)}</td>
      <td class="gaji-keb-nama"><div>${escHtml(r.nama)}</div>${meta}</td>
      <td class="kas-num">${formatRupiah(r.pagu || 0)}</td>
      <td class="kas-num">${formatRupiah(r.anggaran || 0)}</td>
      <td class="kas-num">${formatRupiah(r.realisasi_sd || 0)}</td>
      <td class="kas-num gaji-keb-col-input">
        <input type="text" class="gaji-keb-input manual-numeric gaji-keb-rea" data-kode="${escHtml(r.kode)}"
          value="${formatKasAmount(r.kebutuhan || 0)}" aria-label="Kebutuhan ${escHtml(r.kode)}" />
      </td>
      <td class="kas-num ${surCls} gaji-keb-surplus" data-kode="${escHtml(r.kode)}">${formatRupiah(r.surplus || 0)}</td>
    </tr>`;
  }).join('');
  if (foot) {
    foot.innerHTML = `<tr class="gaji-keb-total-row">
      <td colspan="3"><i class="bi bi-calculator me-1"></i>TOTAL · ${escHtml(bulanLabel)} ${tahun}</td>
      <td class="kas-num">${formatRupiah(totPagu)}</td>
      <td class="kas-num">${formatRupiah(totAng)}</td>
      <td class="kas-num">${formatRupiah(totRea)}</td>
      <td class="kas-num">${formatRupiah(totKeb)}</td>
      <td class="kas-num">${formatRupiah(totSur)}</td>
    </tr>`;
  }
  if (summaryEl) {
    summaryEl.innerHTML = [
      `<div class="chip gaji-keb-summary-period"><span class="text-muted">Periode</span>${gajiKebPeriodSummaryHtml(bulanList, tahun)}</div>`,
      `<div class="chip"><span class="text-muted">Anggaran${multi ? ' Terpilih' : ' Bulan'}</span><strong>${formatRupiah(totAng)}</strong></div>`,
      `<div class="chip"><span class="text-muted">Total Kebutuhan</span><strong>${formatRupiah(totKeb)}</strong></div>`,
      `<div class="chip"><span class="text-muted">Total Surplus</span><strong>${formatRupiah(totSur)}</strong></div>`,
    ].join('');
  }
  tb.querySelectorAll('.gaji-keb-rea').forEach(inp => {
    if (inp.dataset.bound) return;
    inp.dataset.bound = '1';
    inp.addEventListener('input', () => {
      const tr = inp.closest('tr');
      const ang = parseFloat(tr?.dataset.anggaran || '0') || 0;
      const keb = parseKasNumber(inp.value);
      const sur = ang - keb;
      const surEl = tr?.querySelector('.gaji-keb-surplus');
      if (surEl) {
        surEl.textContent = formatRupiah(sur);
        surEl.classList.remove('gaji-kebutuhan-negatif', 'gaji-kebutuhan-positif');
        if (sur < 0) surEl.classList.add('gaji-kebutuhan-negatif');
        else if (sur > 0) surEl.classList.add('gaji-kebutuhan-positif');
      }
    });
  });
}


function renderGajiMatrix() {
  const head = document.getElementById('gaji-matrix-head');
  const tb = document.getElementById('gaji-matrix-body');
  if (!head || !tb) return;
  const activeBulan = getGajiBulan();
  const bulanLabel = GAJI_BULAN_LABELS[activeBulan] || activeBulan;
  const rows = gajiStateCache?.rekening_matrix || [];
  const summary = gajiStateCache?.rekening_matrix_summary || {};
  const matrixGrups = gajiStateCache?.matrix_grups || getGajiMatrixGrups();
  const showMenuCol = matrixGrups.length > 1;
  syncGajiMatrixTabs();
  const monthHdr = GAJI_BULAN_LIST.map(b => {
    const lbl = GAJI_BULAN_LABELS[b];
    const cls = b === activeBulan ? ' gaji-col-active' : '';
    return `<th class="gaji-matrix-cell text-center${cls}" colspan="3" title="${escHtml(lbl)}">${escHtml(lbl)}</th>`;
  }).join('');
  const fixedCols = showMenuCol ? 6 : 5;
  const menuTh = showMenuCol ? `<th class="gaji-sticky gaji-matrix-sticky-menu" rowspan="3" title="Menu/komponen realisasi">Komponen</th>` : '';
  head.innerHTML = `<tr>
    <th class="gaji-sticky gaji-matrix-sticky-kode" rowspan="3">Kode Rekening</th>
    <th class="gaji-sticky gaji-matrix-sticky-nama" rowspan="3">Uraian Belanja</th>
    ${menuTh}
    <th class="kas-num gaji-matrix-meta" rowspan="3" title="Pagu anggaran tahun berjalan">Pagu Anggaran TA</th>
    <th class="kas-num gaji-matrix-meta" rowspan="3" title="Akumulasi realisasi s.d. ${escHtml(bulanLabel)}">Realisasi s.d.<br><small>${escHtml(bulanLabel)}</small></th>
    <th class="kas-num gaji-matrix-meta" rowspan="3" title="Pagu dikurangi realisasi s.d. bulan terpilih">Sisa Kebutuhan</th>
    ${monthHdr}
  </tr>
  <tr>${GAJI_BULAN_LIST.map(b => {
    const cls = b === activeBulan ? ' gaji-col-active' : '';
    return `<th class="gaji-matrix-cell text-center${cls}">Pegawai</th><th class="gaji-matrix-cell text-center${cls}">Realisasi</th><th class="gaji-matrix-cell text-center${cls}">Anggaran</th>`;
  }).join('')}</tr>
  <tr>${GAJI_BULAN_LIST.map(b => {
    const cls = b === activeBulan ? ' gaji-col-active' : '';
    return `<th class="gaji-matrix-cell text-center${cls}" style="font-size:8px">org</th><th class="gaji-matrix-cell text-center${cls}" style="font-size:8px">Rp</th><th class="gaji-matrix-cell text-center${cls}" style="font-size:8px">Rp</th>`;
  }).join('')}</tr>`;
  const colSpan = fixedCols + GAJI_BULAN_LIST.length * 3;
  if (!rows.length) {
    tb.innerHTML = `<tr><td colspan="${colSpan}" class="text-muted text-center py-4">Belum ada rekening — upload <strong>Templet Anggaran Gaji.xlsx</strong> di menu Anggaran RAK</td></tr>`;
    return;
  }
  let totPagu = 0, totRea = 0, totKeb = 0;
  tb.innerHTML = rows.map(r => {
    totPagu += r.pagu || 0;
    totRea += r.realisasi_sd || 0;
    totKeb += r.kebutuhan_sisa || 0;
    const viewGrup = r.view_grup || r.grup || matrixGrups[0] || 'gaji';
    const monthCells = GAJI_BULAN_LIST.map(b => {
      const cell = r.bulan?.[b] || {};
      const cls = b === activeBulan ? ' gaji-col-active' : '';
      const pegHtml = cell.pegawai
        ? `<div class="peg">${Number(cell.pegawai).toLocaleString('id-ID')} org</div>`
        : `<div class="peg text-muted">—</div>`;
      const reaHtml = cell.realisasi
        ? `<div class="rea">${formatGajiMatrixAmt(cell.realisasi)}</div>`
        : `<div class="rea text-muted">—</div>`;
      const angHtml = cell.anggaran
        ? `<div class="ang">${formatGajiMatrixAmt(cell.anggaran)}</div>`
        : `<div class="ang text-muted">—</div>`;
      return `<td class="gaji-matrix-cell${cls}">${pegHtml}</td><td class="gaji-matrix-cell${cls}">${reaHtml}</td><td class="gaji-matrix-cell${cls}">${angHtml}</td>`;
    }).join('');
    const potBadge = r.attached || (r.potongan && /jaminan|kesehatan/i.test(r.nama || ''))
      ? ' <span class="gaji-jaminan-badge" title="Jaminan kesehatan terlampir">JK</span>'
      : (r.potongan ? ' <span class="gaji-potongan-badge" title="Potongan">Pot</span>' : '');
    const menuCell = showMenuCol
      ? `<td class="gaji-sticky gaji-matrix-sticky-menu"><span class="gaji-matrix-menu-badge">${escHtml(GAJI_GRUP_LABELS[viewGrup] || viewGrup)}</span></td>`
      : '';
    return `<tr class="${r.potongan ? 'gaji-rek-potongan' : ''}">
      <td class="gaji-sticky gaji-matrix-sticky-kode gaji-matrix-kode">${escHtml(r.kode)}</td>
      <td class="gaji-sticky gaji-matrix-sticky-nama gaji-matrix-nama" title="${escHtml(r.nama)}">${escHtml(r.nama)}${potBadge}</td>
      ${menuCell}
      <td class="kas-num gaji-matrix-meta"><strong>${formatGajiMatrixAmt(r.pagu)}</strong></td>
      <td class="kas-num gaji-matrix-meta"><strong>${formatGajiMatrixAmt(r.realisasi_sd)}</strong></td>
      <td class="kas-num gaji-matrix-meta"><strong>${formatGajiMatrixAmt(r.kebutuhan_sisa)}</strong></td>
      ${monthCells}
    </tr>`;
  }).join('');
  if (summary.bulan) {
    const sumCells = GAJI_BULAN_LIST.map(b => {
      const cell = summary.bulan[b] || {};
      const cls = b === activeBulan ? ' gaji-col-active' : '';
      const peg = (cell.pegawai || 0) > 0 ? Number(cell.pegawai).toLocaleString('id-ID') + ' org' : '—';
      return `<td class="gaji-matrix-cell${cls}"><div class="peg">${peg}</div></td><td class="gaji-matrix-cell${cls}"><div class="rea">${formatGajiMatrixAmt(cell.realisasi)}</div></td><td class="gaji-matrix-cell${cls}"><div class="ang">${formatGajiMatrixAmt(cell.anggaran)}</div></td>`;
    }).join('');
    const menuFoot = showMenuCol ? '<td class="gaji-sticky gaji-matrix-sticky-menu"></td>' : '';
    tb.innerHTML += `<tr style="background:#f0f9ff;font-weight:700">
      <td class="gaji-sticky gaji-matrix-sticky-kode" colspan="2">TOTAL · ${escHtml(gajiMatrixGrupLabel(matrixGrups))}</td>
      ${menuFoot}
      <td class="kas-num gaji-matrix-meta">${formatGajiMatrixAmt(totPagu)}</td>
      <td class="kas-num gaji-matrix-meta">${formatGajiMatrixAmt(totRea)}</td>
      <td class="kas-num gaji-matrix-meta">${formatGajiMatrixAmt(totKeb)}</td>
      ${sumCells}
    </tr>`;
  }
}


function renderGajiPegawaiPanel() {
  const { pns, pppk, total } = gajiGetPegawaiCounts();
  const pnsEl = document.getElementById('gaji-peg-pns');
  const pppkEl = document.getElementById('gaji-peg-pppk');
  const totalEl = document.getElementById('gaji-peg-total');
  if (pnsEl && document.activeElement !== pnsEl) pnsEl.value = pns || '';
  if (pppkEl && document.activeElement !== pppkEl) pppkEl.value = pppk || '';
  if (totalEl) totalEl.textContent = total.toLocaleString('id-ID');
  const syncTotal = () => {
    const t = (parseInt(pnsEl?.value, 10) || 0) + (parseInt(pppkEl?.value, 10) || 0);
    if (totalEl) totalEl.textContent = t.toLocaleString('id-ID');
  };
  if (pnsEl && !pnsEl.dataset.bound) {
    pnsEl.dataset.bound = '1';
    pnsEl.addEventListener('input', syncTotal);
    pppkEl?.addEventListener('input', syncTotal);
  }
}


function renderGajiRekap() {
  const head = document.getElementById('gaji-rekap-head');
  const tb = document.getElementById('gaji-rekap-body');
  const foot = document.getElementById('gaji-rekap-foot');
  const summaryEl = document.getElementById('gaji-rekap-summary');
  if (!head || !tb) return;
  const rekap = gajiStateCache?.rekap || [];
  const grpHdr = GAJI_CATEGORIES.map(c =>
    `<th colspan="3" class="gaji-rekap-grp gaji-rekap-grp-${c.id} text-center">${escHtml(c.label)}</th>`
  ).join('');
  head.innerHTML = `<tr>
    <th class="gaji-rekap-sticky-label">Periode</th>
    ${grpHdr}
    <th colspan="3" class="gaji-rekap-grp gaji-rekap-total text-center">TOTAL</th>
  </tr>
  <tr>
    <th class="gaji-rekap-sticky-gap" aria-hidden="true"></th>
    ${GAJI_CATEGORIES.map(c => `<th class="kas-num gaji-rekap-sub gaji-rekap-grp-${c.id}">Anggaran</th><th class="kas-num gaji-rekap-sub gaji-rekap-grp-${c.id}">Realisasi</th><th class="kas-num gaji-rekap-sub gaji-rekap-grp-${c.id}">Sisa</th>`).join('')}
    <th class="kas-num gaji-rekap-sub gaji-rekap-total">Anggaran</th>
    <th class="kas-num gaji-rekap-sub gaji-rekap-total">Realisasi</th>
    <th class="kas-num gaji-rekap-sub gaji-rekap-total">Sisa</th>
  </tr>`;
  const totals = { cats: {}, ang: 0, rea: 0, sisa: 0 };
  GAJI_CATEGORIES.forEach(c => { totals.cats[c.id] = { ang: 0, rea: 0, sisa: 0 }; });
  if (!rekap.length) {
    tb.innerHTML = `<tr><td colspan="${1 + GAJI_CATEGORIES.length * 3 + 3}" class="text-muted text-center py-5">Belum ada data rekap — upload anggaran terlebih dahulu</td></tr>`;
    if (foot) foot.innerHTML = '';
    if (summaryEl) summaryEl.innerHTML = '';
    return;
  }
  tb.innerHTML = rekap.map(row => {
    let cells = `<td class="gaji-rekap-sticky">${escHtml(row.label_bulan || row.bulan)}</td>`;
    GAJI_CATEGORIES.forEach(c => {
      const cell = row.categories?.[c.id] || {};
      const sisa = (cell.anggaran || 0) - (cell.realisasi || 0);
      totals.cats[c.id].ang += cell.anggaran || 0;
      totals.cats[c.id].rea += cell.realisasi || 0;
      totals.cats[c.id].sisa += sisa;
      cells += `<td class="kas-num">${formatRupiah(cell.anggaran || 0)}</td><td class="kas-num">${formatRupiah(cell.realisasi || 0)}</td><td class="kas-num">${formatRupiah(sisa)}</td>`;
    });
    totals.ang += row.total_anggaran || 0;
    totals.rea += row.total_realisasi || 0;
    totals.sisa += row.total_sisa || 0;
    cells += `<td class="kas-num gaji-rekap-total-cell">${formatRupiah(row.total_anggaran || 0)}</td><td class="kas-num gaji-rekap-total-cell">${formatRupiah(row.total_realisasi || 0)}</td><td class="kas-num gaji-rekap-total-cell">${formatRupiah(row.total_sisa || 0)}</td>`;
    return `<tr>${cells}</tr>`;
  }).join('');
  if (foot) {
    let footCells = GAJI_CATEGORIES.map(c => {
      const t = totals.cats[c.id];
      return `<td class="kas-num">${formatRupiah(t.ang)}</td><td class="kas-num">${formatRupiah(t.rea)}</td><td class="kas-num">${formatRupiah(t.sisa)}</td>`;
    }).join('');
    foot.innerHTML = `<tr>
      <td class="gaji-rekap-sticky"><i class="bi bi-sigma me-1"></i>TOTAL</td>
      ${footCells}
      <td class="kas-num">${formatRupiah(totals.ang)}</td>
      <td class="kas-num">${formatRupiah(totals.rea)}</td>
      <td class="kas-num">${formatRupiah(totals.sisa)}</td>
    </tr>`;
  }
  const { pns, pppk } = gajiGetPegawaiCounts();
  if (summaryEl) {
    summaryEl.innerHTML = [
      `<div class="chip"><span class="text-muted">Periode</span><strong>${rekap.length} baris</strong></div>`,
      `<div class="chip"><span class="text-muted">Total Anggaran</span><strong>${formatRupiah(totals.ang)}</strong></div>`,
      `<div class="chip"><span class="text-muted">Total Realisasi</span><strong>${formatRupiah(totals.rea)}</strong></div>`,
      `<div class="chip"><span class="text-muted">Pegawai</span><strong>${pns.toLocaleString('id-ID')} PNS · ${pppk.toLocaleString('id-ID')} PPPK</strong></div>`,
    ].join('');
  }
}


function renderGajiRekeningChartProgram(meta, pekerjaanRows) {
  const el = document.getElementById('gaji-chart-rekening-program');
  if (!el) return;
  const kegiatan = meta?.kegiatan || 'Penyediaan Gaji dan Tunjangan ASN';
  const sub = meta?.sub_kegiatan || 'Penyediaan Gaji dan Tunjangan ASN Pemerintah';
  el.innerHTML = [
    `<span><strong>Kegiatan:</strong> ${escHtml(kegiatan)}</span>`,
    `<span><strong>Sub Kegiatan:</strong> ${escHtml(sub)}</span>`,
    `<span><strong>Pekerjaan:</strong> ${(pekerjaanRows || []).length} uraian belanja terdaftar</span>`,
  ].join('');
}


function renderGajiRekeningPekerjaanChart(pekerjaanRows, focusBulan) {
  const canvas = document.getElementById('gaji-chart-rekening-pekerjaan');
  const bulanLblEl = document.getElementById('gaji-chart-pekerjaan-bulan');
  const panel = canvas?.closest('.gaji-rek-pekerjaan-panel');
  if (!canvas) return;
  const focusLbl = GAJI_BULAN_LABELS[focusBulan] || focusBulan;
  if (bulanLblEl) bulanLblEl.textContent = focusLbl;
  if (gajiChartRekeningPekerjaan) { gajiChartRekeningPekerjaan.destroy(); gajiChartRekeningPekerjaan = null; }
  const items = gajiPekerjaanRowsForBulan(pekerjaanRows, focusBulan, 10);
  let emptyEl = panel?.querySelector('.gaji-rek-pekerjaan-empty');
  if (!items.length) {
    if (panel && !emptyEl) {
      emptyEl = document.createElement('p');
      emptyEl.className = 'gaji-rek-pekerjaan-empty text-muted mb-0 mt-2';
      emptyEl.style.fontSize = '12px';
      panel.appendChild(emptyEl);
    }
    if (emptyEl) emptyEl.textContent = 'Belum ada realisasi pada bulan ini.';
    canvas.style.display = 'none';
    return;
  }
  if (emptyEl) emptyEl.remove();
  canvas.style.display = '';
  gajiChartRekeningPekerjaan = new Chart(canvas, {
    type: 'bar',
    data: {
      labels: items.map(x => x.label),
      datasets: [{
        label: 'Realisasi',
        data: items.map(x => x.realisasi),
        backgroundColor: items.map((_, i) => gajiChartPekerjaanColor(i) + 'DD'),
        borderColor: items.map((_, i) => gajiChartPekerjaanColor(i)),
        borderWidth: 1,
        borderRadius: 6,
        barPercentage: 0.72,
      }],
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: ctx => ` ${formatRupiah(ctx.raw || 0)}`,
            afterLabel: ctx => {
              const item = items[ctx.dataIndex];
              return item.kode ? `Kode: ${item.kode}` : '';
            },
          },
        },
      },
      scales: {
        x: {
          ticks: { color: '#64748b', callback: v => formatGajiChartAxis(v), font: { size: 10 } },
          grid: { color: 'rgba(14,165,233,.08)' },
        },
        y: {
          ticks: { color: '#334155', font: { size: 11, weight: '600' }, autoSkip: false },
          grid: { display: false },
        },
      },
    },
  });
}


function renderGajiRekeningTable() {
  updateGajiRealisasiDesc();
  const table = document.getElementById('gaji-realisasi-table');
  const tb = document.getElementById('gaji-realisasi-body');
  const foot = document.getElementById('gaji-realisasi-foot');
  const summaryEl = document.getElementById('gaji-rek-summary');
  const filterCountEl = document.getElementById('gaji-rek-filter-count');
  const bulanLabel = document.getElementById('gaji-realisasi-bulan-label');
  const bulan = getGajiBulan();
  const grouped = ['tpg', 'tamsil'].includes(gajiActiveGrup);
  const hideJenis = grouped || gajiRealisasiJenisFilter !== 'all';
  const colCount = gajiRekTableColCount();
  if (table) {
    table.classList.toggle('is-grouped', grouped);
    table.classList.toggle('is-jenis-filtered', !grouped && gajiRealisasiJenisFilter !== 'all');
  }
  document.querySelectorAll('.gaji-rek-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.jenis === gajiRealisasiJenisFilter);
  });
  if (bulanLabel) bulanLabel.textContent = GAJI_BULAN_LABELS[bulan] || bulan;
  if (!tb) return;
  const allReport = gajiStateCache?.rekening_report || [];
  const report = gajiFilterReportByJenis(allReport);
  const summary = gajiRealisasiJenisFilter === 'all'
    ? (gajiStateCache?.rekening_summary || {})
    : { ...gajiSummarizeReportRows(report), locked: report.some(r => r.locked) };
  const anyLocked = report.some(r => r.locked);
  const allLocked = report.length > 0 && report.every(r => r.locked);
  const locked = anyLocked;
  const totalPct = summary.total_anggaran > 0
    ? Math.min(100, ((summary.total_realisasi || 0) / summary.total_anggaran) * 100)
    : 0;
  const filterLabels = { all: 'Semua', pns: 'PNS', pppk: 'PPPK' };
  if (filterCountEl) {
    filterCountEl.textContent = allReport.length
      ? `${report.length} dari ${allReport.length} rekening · ${filterLabels[gajiRealisasiJenisFilter] || 'Semua'}`
      : '';
  }
  if (summaryEl) {
    const { pns, pppk } = gajiGetPegawaiCounts();
    const pegLabel = gajiRealisasiJenisFilter === 'pns'
      ? `${pns.toLocaleString('id-ID')} PNS`
      : gajiRealisasiJenisFilter === 'pppk'
        ? `${pppk.toLocaleString('id-ID')} PPPK`
        : `${pns.toLocaleString('id-ID')} PNS · ${pppk.toLocaleString('id-ID')} PPPK`;
    summaryEl.innerHTML = [
      `<div class="chip"><span class="text-muted">Pegawai ASN</span><strong>${pegLabel}</strong></div>`,
      `<div class="chip"><span class="text-muted">Anggaran Bulan</span><strong>${formatGajiRekDisplayAmount(summary.total_anggaran || 0)}</strong></div>`,
      `<div class="chip"><span class="text-muted">Realisasi</span><strong>${formatGajiRekDisplayAmount(summary.total_realisasi || 0)}</strong></div>`,
      `<div class="chip"><span class="text-muted">Sisa</span><strong>${formatGajiRekDisplayAmount(summary.total_sisa || 0)}</strong></div>`,
      `<div class="chip chip-status">${allLocked
        ? '<span class="badge bg-success"><i class="bi bi-lock-fill me-1"></i>Bulan terkunci</span>'
        : anyLocked
          ? '<span class="badge bg-warning text-dark"><i class="bi bi-lock me-1"></i>Sebagian terkunci</span>'
          : '<span class="badge bg-light text-secondary border"><i class="bi bi-pencil me-1"></i>Draft — bisa diedit</span>'}</div>`,
    ].join('');
  }
  if (!allReport.length) {
    tb.innerHTML = `<tr><td colspan="${colCount}" class="text-muted text-center py-5">
      <i class="bi bi-inbox d-block mb-2" style="font-size:28px;opacity:.35"></i>
      Belum ada rekening — upload <strong>Templet Anggaran Gaji.xlsx</strong> (RAK BELANJA) di menu Anggaran
    </td></tr>`;
    if (foot) foot.innerHTML = '';
    const unlockBtn = document.getElementById('btn-gaji-unlock');
    if (unlockBtn) unlockBtn.disabled = true;
    return;
  }
  if (!report.length) {
    const jenisLbl = gajiRealisasiJenisFilter === 'pppk' ? 'PPPK' : 'PNS';
    tb.innerHTML = `<tr><td colspan="${colCount}" class="text-muted text-center py-5">
      <i class="bi bi-funnel d-block mb-2" style="font-size:28px;opacity:.35"></i>
      Tidak ada kode rekening untuk <strong>${jenisLbl}</strong> pada komponen ini
    </td></tr>`;
    if (foot) foot.innerHTML = '';
    const unlockBtn = document.getElementById('btn-gaji-unlock');
    if (unlockBtn) unlockBtn.disabled = locked ? false : true;
    return;
  }
  tb.innerHTML = renderGajiRekeningTableRows(report);
  if (foot) {
    const totalColspan = hideJenis ? 3 : 4;
    const totalLabel = gajiRealisasiJenisFilter === 'all'
      ? GAJI_GRUP_LABELS[gajiActiveGrup] || ''
      : `${GAJI_GRUP_LABELS[gajiActiveGrup] || ''} · ${filterLabels[gajiRealisasiJenisFilter]}`;
    foot.innerHTML = `<tr class="gaji-rek-total-row">
      <td colspan="${totalColspan}"><i class="bi bi-calculator me-1"></i>TOTAL ${escHtml(totalLabel)}</td>
      <td class="gaji-rek-num">${formatGajiRekDisplayAmount(summary.total_anggaran || 0)}</td>
      <td class="gaji-rek-num">${formatGajiRekDisplayAmount(summary.total_realisasi || 0)}</td>
      <td class="gaji-rek-num muted">${formatGajiRekDisplayAmount(summary.total_sisa || 0)}</td>
      <td class="gaji-rek-num">${gajiRekPctCell(totalPct, summary.total_anggaran, summary.total_realisasi)}</td>
    </tr>`;
  }
  const unlockBtn = document.getElementById('btn-gaji-unlock');
  if (unlockBtn) {
    unlockBtn.disabled = locked ? false : true;
    if (!locked) gajiUnlockBulan = '';
  }
}


function renderGajiRekeningTableRows(report) {
  let lastJenis = null;
  let idx = 0;
  const grouped = ['tpg', 'tamsil'].includes(gajiActiveGrup);
  const hideJenis = grouped || gajiRealisasiJenisFilter !== 'all';
  const colSpan = hideJenis ? 7 : 8;
  const showSections = grouped && gajiRealisasiJenisFilter === 'all';
  return report.map(r => {
    let section = '';
    const jenisKey = gajiRekRowJenis(r);
    if (showSections && jenisKey !== lastJenis) {
      lastJenis = jenisKey;
      const lbl = jenisKey === 'pppk' ? 'PPPK' : 'PNS';
      const icon = jenisKey === 'pppk' ? 'bi-person-vcard' : 'bi-person-badge';
      section = `<tr class="gaji-rek-section"><td colspan="${colSpan}"><i class="bi ${icon} me-2"></i>${lbl}</td></tr>`;
    }
    idx++;
    const rowLocked = !!r.locked;
    const isJaminan = gajiRekIsJaminan(r);
    const jenis = jenisKey.toUpperCase();
    const jenisCls = jenisKey === 'pppk' ? 'gaji-jenis-badge pppk' : 'gaji-jenis-badge';
    const reaVal = r.realisasi || 0;
    const reaInput = rowLocked
      ? `<span class="gaji-rek-readonly">${formatGajiRekDisplayAmount(reaVal)}</span>`
      : `<input type="text" class="kas-input gaji-rek-rea manual-numeric" data-kode="${escHtml(r.kode)}" value="${formatKasAmount(reaVal)}" placeholder="0,00" />`;
    const badge = gajiRekRowBadge(r);
    const rowCls = [
      r.potongan ? 'gaji-rek-potongan' : 'gaji-rek-benefit',
      isJaminan ? 'gaji-rek-jaminan' : '',
    ].filter(Boolean).join(' ');
    const noIcon = isJaminan ? '<i class="bi bi-heart-pulse" style="font-size:11px"></i>' : idx;
    const jenisCell = hideJenis ? '' : `<td><span class="${jenisCls}">${jenis}</span></td>`;
    const namaMeta = badge ? `<div class="gaji-rek-nama-meta">${badge}</div>` : '';
    return `${section}<tr data-kode="${escHtml(r.kode)}" class="${rowCls}">
      <td class="text-muted text-center">${noIcon}</td>
      <td class="kode">${escHtml(r.kode)}</td>
      <td class="nama"><div class="gaji-rek-nama-main">${escHtml(r.nama)}</div>${namaMeta}</td>
      ${jenisCell}
      <td class="gaji-rek-num">${formatGajiRekDisplayAmount(r.anggaran || 0)}</td>
      <td class="gaji-rek-rea-cell">${reaInput}</td>
      <td class="gaji-rek-num muted">${formatGajiRekDisplayAmount(r.sisa || 0)}</td>
      <td class="gaji-rek-num">${gajiRekPctCell(r.persen, r.anggaran, r.realisasi)}</td>
    </tr>`;
  }).join('');
}


function renderKasDashboard() {
  const totalRow = kasReportCache.find(r => r.uraian === 'TOTAL BELANJA') || {};
  const totalPagu = kasStateCache.total_pagu ?? (kasStateCache.rak_rows || []).reduce((s, r) => s + (r.anggaran || 0), 0);
  document.getElementById('kas-stat-pagu').textContent = formatRupiah(totalPagu);
  document.getElementById('kas-stat-rak').textContent = (kasStateCache.rak_rows || []).length;
  document.getElementById('kas-stat-anggaran').textContent = formatRupiah(totalRow.anggaran_kas || 0);
  document.getElementById('kas-stat-realisasi').textContent = formatRupiah(totalRow.realisasi || 0);
  document.getElementById('kas-stat-sisa').textContent = formatRupiah(totalRow.sisa_sd || 0);
  document.getElementById('kas-stat-persen').textContent = (totalRow.persen || 0).toFixed(2) + '%';
  if (kasStateCache.imported_at) {
    const imp = document.getElementById('kas-stat-rak');
    if (imp) imp.title = 'Terakhir import: ' + kasStateCache.imported_at;
  }
  renderKasFlameChart();
}


async function renderKasFlameChart() {
  await preloadGundamIcons();
  renderKasGundamChart();
}


function renderKasGundamChart() {
  initKasFlameEmbers();
  const bulan = getKasBulan();
  const bl = document.getElementById('kas-flame-bulan-label');
  if (bl) bl.textContent = (KAS_BULAN_NAMA[bulan] || bulan) + ' 2026';

  const box = document.getElementById('kas-gundam-chart');
  if (!box) return;

  const { fullLabels, anggaran, realisasi, persen } = buildKasFlameChartData();
  if (!fullLabels.length) {
    box.innerHTML = '<div class="kas-gundam-empty"><i class="bi bi-person-walking me-1"></i> Upload RAK APBD dan isi realisasi untuk menampilkan Hashira Trail.</div>';
    return;
  }

  const wrap = box.closest('.kas-flame-canvas-wrap');
  const chartH = Math.max(240, (wrap?.clientHeight || 460) - 72);
  const chartW = Math.max(320, box.clientWidth || wrap?.clientWidth || 900);
  const maxScale = Math.max(...anggaran, ...realisasi, 1);
  const gapPx = Math.min(20, Math.max(6, chartW * 0.014));

  const rawItems = fullLabels.map((label, i) => {
    const ang = anggaran[i] || 0;
    const real = realisasi[i] || 0;
    const pct = persen[i] || 0;
    const ratio = ang > 0 ? real / ang : (maxScale > 0 ? real / maxScale : 0);
    return {
      label, ang, real, pct,
      ratio,
      angH: kasGundamLiftHeight(ang, maxScale, chartH),
      reaH: kasGundamLiftHeight(real, maxScale, chartH),
      ds: DS_KAS_ICONS[i % DS_KAS_ICONS.length],
    };
  });

  const layouts = layoutHashiraColumns(rawItems, chartW, chartH, gapPx);

  box.innerHTML = '<div class="kas-gundam-chart-grid" aria-hidden="true"></div><div class="kas-gundam-chart-axis" aria-hidden="true"></div>' + layouts.map((row, i) => {
    const { label, ang, real, pct, ratio, angH, reaH, ds, icon, lift, aura } = row;
    const pctCls = pct >= 100 ? 'kas-pct-over' : pct >= 75 ? 'kas-pct-warn' : 'kas-pct-ok';
    const msCls = ratio >= 1 ? 'kas-ms-over' : ratio >= 0.75 ? 'kas-ms-high' : '';
    const reaCls = ratio >= 1 ? 'kas-rea-over' : '';
    const floatDelay = ((i % 6) * 0.35).toFixed(2);
    const auraOp = Math.min(0.85, 0.2 + Math.min(ratio, 1.2) * 0.45).toFixed(2);
    return `<div class="kas-gundam-col" tabindex="0" style="z-index:${3 + Math.round(Math.min(ratio, 1.5) * 8)}">
      <div class="kas-gundam-ang" style="height:${angH.toFixed(1)}px" title="Anggaran Kas"></div>
      <div class="kas-gundam-rea-bar ${reaCls}" style="height:${reaH.toFixed(1)}px" title="Realisasi"></div>
      <div class="kas-gundam-stage" style="height:${chartH.toFixed(1)}px">
        <div class="kas-gundam-ms ${msCls}" style="--ms-w:${icon.toFixed(1)}px;--ms-h:${icon.toFixed(1)}px;--ms-lift:${lift.toFixed(1)}px;--aura:${aura.toFixed(1)};--aura-op:${auraOp};--float-delay:${floatDelay}s" title="${label.replace(/"/g, '&quot;')}">
          <span class="kas-gundam-pct ${pctCls}">${pct.toFixed(1)}%</span>
          <img src="${dsKasIconUrl(ds.file)}" alt="${ds.name}" loading="lazy" decoding="async" />
          <div class="kas-gundam-tip">
            <strong>${label}</strong>
            <div class="tip-row"><span>Anggaran Kas</span><span>Rp ${formatKasAmount(ang)}</span></div>
            <div class="tip-row"><span>Realisasi</span><span>Rp ${formatKasAmount(real)}</span></div>
            <div class="tip-pct ${pctCls}">${pct.toFixed(2)}% realisasi · ${ds.name}</div>
          </div>
        </div>
      </div>
      <div class="kas-gundam-label" title="${label.replace(/"/g, '&quot;')}">${label}</div>
    </div>`;
  }).join('');
}


function renderKasLaporanPreview() {
  const el = document.getElementById('kas-laporan-preview');
  if (!el) return;
  el.innerHTML = buildKasLaporanHTML();
  requestAnimationFrame(() => requestAnimationFrame(() => fitKasLaporanPages(el)));
}


async function renderKasPageCanvas(pageEl) {
  await ensurePdfLibs();
  const h2c = window.html2canvas;
  const w = pageEl.offsetWidth;
  const h = pageEl.offsetHeight;
  if (!w || !h) throw new Error('Render laporan gagal (ukuran halaman nol).');
  const canvas = await h2c(pageEl, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    width: w,
    height: h,
    windowWidth: w,
    windowHeight: h,
    scrollX: 0,
    scrollY: 0,
    logging: false,
  });
  if (!canvas?.width) throw new Error('Render laporan gagal (canvas kosong).');
  return canvas;
}


function renderKasPenRealisasiTable() {
  const tbody = document.getElementById('kas-realisasi-pen-body');
  if (!tbody) return;
  const locked = isKasRealisasiLocked();
  const bulan = getKasBulan();
  const rows = buildKasPengecualianRows(bulan);
  tbody.innerHTML = rows.map(r => {
    const isTotalPen = r.uraian === 'TOTAL BELANJA PENGECUALIAN';
    const isTotalSerapan = r.uraian === 'TOTAL SERAPAN ANGGARAN';
    const isTotal = isTotalPen || isTotalSerapan;
    const hideKode = isTotal || (r.afterTotal && !kasPenIsSewaHotel(r));
    let cls = 'lvl-' + (r.level || 0);
    if (isTotal) cls = 'total-row';
    else if (r.afterTotal) cls = 'lvl-detail after-total';
    else if (r.isDetail) cls = 'lvl-detail';
    const kode = r.kode || '';
    const penKey = isTotalPen ? 'TOTAL_PEN' : (isTotalSerapan ? 'TOTAL_SERAPAN' : kode);
    const editable = kasPenRealisasiEditable(r);
    const c3 = formatKasAmount(r.sisa_bulan_lalu != null && r.sisa_bulan_lalu !== 0 ? r.sisa_bulan_lalu : 0);
    const c4 = (r.anggaran_kas == null || (r.anggaran_kas === 0 && !r.isDetail)) ? formatKasAmount(0) : formatKasAmount(r.anggaran_kas);
    const realCell = ((r.afterTotal && !kasPenIsSewaHotel(r)) || r.angOnly)
      ? `<span class="kas-realisasi-calc">${formatKasAmount(0)}</span>`
      : kasRealisasiCellHtml(kode, r.realisasi || 0, editable, locked, ' kas-realisasi-pen-input');
    const c6 = (r.afterTotal && !kasPenIsSewaHotel(r)) || r.angOnly ? formatKasAmount(0) : formatKasAmount(r.sisa_sd ?? 0);
    const c7 = kasFormatPenPct((r.angOnly || !r.anggaran_kas || (r.afterTotal && !kasPenIsSewaHotel(r))) ? 0 : (r.persen || 0));
    return `<tr class="${cls}" data-kode="${kode}" data-pen-key="${penKey}"${r.angOnly ? ' data-ang-only="1"' : ''}>
      <td>${hideKode ? '' : kode}</td>
      <td>${r.uraian || ''}</td>
      <td class="kas-num">${c3}</td>
      <td class="kas-num">${c4}</td>
      <td class="kas-num">${realCell}</td>
      <td class="kas-num kas-calc-sisa">${c6}</td>
      <td class="kas-num kas-calc-pct">${c7}%</td>
    </tr>`;
  }).join('');
  applyKasRealisasiLockUI();
}


function renderKasRealisasiTable() {
  const tbody = document.getElementById('kas-realisasi-body');
  if (!tbody) return;
  const locked = isKasRealisasiLocked();
  tbody.innerHTML = kasReportCache.map(r => {
    const isTotal = r.uraian === 'TOTAL BELANJA';
    const key = isTotal ? '5.' : (r.kode || '');
    const cls = isTotal ? 'total-row' : ('lvl-' + (r.level || 0));
    const editable = kasMainRealisasiEditable(r);
    return `<tr class="${cls}" data-kode="${key}">
      <td>${r.kode || ''}</td>
      <td>${r.uraian || ''}</td>
      <td class="kas-num">${formatKasAmount(r.sisa_bulan_lalu)}</td>
      <td class="kas-num">${formatKasAmount(r.anggaran_kas)}</td>
      <td class="kas-num">${kasRealisasiCellHtml(key, r.realisasi || 0, editable, locked)}</td>
      <td class="kas-num kas-calc-sisa">${formatKasAmount(r.sisa_sd)}</td>
      <td class="kas-num kas-calc-pct ${kasPctClass(r.persen)}">${(r.persen || 0).toFixed(2)}%</td>
    </tr>`;
  }).join('');
  applyKasRealisasiLockUI();
  renderKasPenRealisasiTable();
  recalcKasAllTables();
}


function renderKasTahunanBalanceCheck() {
  const el = document.getElementById('kas-tahunan-balance');
  if (!el || !kasTahunanReportCache.length) { if (el) el.innerHTML = ''; return; }
  const bad = kasTahunanReportCache.filter(r => (r.kode || r.uraian === 'TOTAL BELANJA') && !kasReportRowBalanced(r));
  const monthlyOk = kasTahunanStateCache.monthly_sum_ok !== false && verifyKasTahunanMonthlySumClient();
  const msgs = [];
  if (!monthlyOk) {
    msgs.push('<div class="alert alert-danger py-2 mb-2" style="font-size:12px"><i class="bi bi-x-circle me-1"></i> Total periode tidak sama dengan penjumlahan nilai per bulan — silakan muat ulang atau hubungi admin.</div>');
  } else {
    msgs.push('<div class="kas-tahunan-balance-ok"><i class="bi bi-check-circle-fill"></i> Anggaran &amp; realisasi periode = jumlah semua bulan dalam periode</div>');
  }
  if (bad.length) {
    msgs.push(`<div class="alert alert-warning py-2 mb-0" style="font-size:12px"><i class="bi bi-exclamation-triangle me-1"></i> ${bad.length} baris: Sisa (6) harus = Sisa awal (3) + Anggaran (4) − Realisasi (5)</div>`);
  } else if (monthlyOk) {
    msgs.push('<div class="kas-tahunan-balance-ok mt-2"><i class="bi bi-check-circle-fill"></i> Rumus kolom 6 = (3 + 4) − 5 terpenuhi di semua baris</div>');
  }
  el.innerHTML = msgs.join('');
}


function renderKasTahunanMonthlyAudit() {
  const wrap = document.getElementById('kas-tahunan-monthly-audit-wrap');
  const monthly = kasTahunanStateCache.monthly_reports;
  if (!wrap || !monthly?.length) { if (wrap) wrap.innerHTML = ''; return; }

  const focusKodes = kasTahunanReportCache
    .filter(r => r.kode && (r.level <= 1 || r.uraian === 'TOTAL BELANJA'))
    .map(r => ({ kode: r.kode, uraian: r.uraian, isTotal: r.uraian === 'TOTAL BELANJA' }));
  if (!focusKodes.find(r => r.isTotal)) {
    const t = kasTahunanReportCache.find(r => r.uraian === 'TOTAL BELANJA');
    if (t) focusKodes.push({ kode: '', uraian: 'TOTAL BELANJA', isTotal: true });
  }

  const monthHeaders = monthly.map(s => `<th>${KAS_BULAN_LABEL[s.bulan] || s.bulan}</th>`).join('');
  const rows = focusKodes.map(item => {
    const key = item.isTotal ? 'TOTAL BELANJA' : item.kode;
    const periodRow = item.isTotal
      ? kasTahunanReportCache.find(r => r.uraian === 'TOTAL BELANJA') || {}
      : kasTahunanReportCache.find(r => r.kode === item.kode) || {};
    let sumAng = 0, sumReal = 0;
    const monthCells = monthly.map(snap => {
      const row = item.isTotal
        ? (snap.report || []).find(r => r.uraian === 'TOTAL BELANJA')
        : (snap.report || []).find(r => r.kode === item.kode);
      const ang = row?.anggaran_kas || 0;
      const real = row?.realisasi || 0;
      sumAng += ang;
      sumReal += real;
      return `<td class="kas-num">${formatKasAmount(ang)}<br><small style="opacity:.75">R: ${formatKasAmount(real)}</small></td>`;
    }).join('');
    const angMatch = Math.abs(sumAng - (periodRow.anggaran_kas || 0)) < 0.02;
    const realMatch = Math.abs(sumReal - (periodRow.realisasi || 0)) < 0.02;
    const sumClass = angMatch && realMatch ? 'kas-audit-sum' : '';
    return `<tr class="${item.isTotal ? 'kas-audit-total' : ''}">
      <td>${item.kode || ''}</td>
      <td>${item.uraian || ''}</td>
      ${monthCells}
      <td class="kas-num ${sumClass}">${formatKasAmount(sumAng)}<br><small style="opacity:.75">R: ${formatKasAmount(sumReal)}</small></td>
      <td class="kas-num">${formatKasAmount(periodRow.anggaran_kas || 0)}<br><small style="opacity:.75">R: ${formatKasAmount(periodRow.realisasi || 0)}</small></td>
    </tr>`;
  }).join('');

  wrap.innerHTML = `
    <div class="kas-tahunan-monthly-audit-wrap">
      <h6><i class="bi bi-table me-1"></i>Verifikasi Penjumlahan per Bulan (Anggaran Kas / Realisasi)</h6>
      <table class="kas-tahunan-monthly-audit">
        <thead>
          <tr><th rowspan="2">Kode</th><th rowspan="2">Uraian</th>${monthHeaders}<th rowspan="2">Σ Bulan</th><th rowspan="2">Laporan Periode</th></tr>
          <tr>${monthly.map(() => '<th>Ang / Real</th>').join('')}</tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
      <small class="text-muted">Kolom <strong>Σ Bulan</strong> harus sama dengan <strong>Laporan Periode</strong>. Baris hijau = sudah cocok.</small>
    </div>`;
}


function renderKasTahunanPreview() {
  const el = document.getElementById('kas-tahunan-preview');
  if (!el) return;
  if (!kasTahunanReportCache.length) {
    el.innerHTML = '<div class="text-muted text-center py-4">Belum ada data — upload RAK dan isi realisasi terlebih dahulu.</div>';
    return;
  }
  el.innerHTML = buildKasTahunanHTML();
  requestAnimationFrame(() => requestAnimationFrame(() => fitKasLaporanPages(el)));
}


function renderKasTahunanSummary() {
  const wrap = document.getElementById('kas-tahunan-summary-wrap');
  if (!wrap) return;
  const label = kasTahunanStateCache.periode_label || '—';
  const rows = kasTahunanReportCache.filter(r => r.kode || r.uraian === 'TOTAL BELANJA');
  const body = rows.map(r => {
    const isTotal = r.uraian === 'TOTAL BELANJA';
    const indent = r.level === 1 ? 'padding-left:12px' : (r.level === 2 ? 'padding-left:22px' : '');
    return `<tr class="${isTotal ? 'kas-tahunan-total' : ''}">
      <td style="${indent}">${r.kode || ''}</td>
      <td style="${indent}">${r.uraian || ''}</td>
      <td class="kas-num">${formatKasAmount(r.sisa_bulan_lalu || 0)}</td>
      <td class="kas-num">${formatKasAmount(r.anggaran_kas || 0)}</td>
      <td class="kas-num">${formatKasAmount(r.realisasi || 0)}</td>
      <td class="kas-num">${formatKasAmount(r.sisa_sd || 0)}</td>
      <td class="kas-num">${(r.persen || 0).toFixed(2)}%</td>
    </tr>`;
  }).join('');
  wrap.innerHTML = `
    <table class="kas-tahunan-summary-table">
      <thead><tr>
        <th colspan="7">${label} · ${kasTahunanPeriodRangeLabel(kasTahunanStateCache.from_bulan, kasTahunanStateCache.to_bulan)}</th>
      </tr>
      <tr>
        <th>Kode</th><th>Uraian</th>
        <th>Sisa Awal (3)</th><th>Anggaran Kas (4)</th><th>Realisasi (5)</th><th>Sisa Akhir (6)</th><th>% (7)</th>
      </tr></thead>
      <tbody>${body}</tbody>
    </table>`;
}


async function renderKwitansiCanvas() {
  await ensurePdfLibs();
  const h2c = window.html2canvas;
  let sheet;
  try {
    sheet = await buildKwitansiCaptureNode();
    const w = Math.round(mmToPx(KW_A4_W_MM));
    const h = Math.round(mmToPx(KW_A4_H_MM));
    const raw = await h2c(sheet, {
      scale: 2,
      useCORS: true,
      allowTaint: true,
      backgroundColor: '#ffffff',
      width: w,
      height: h,
      windowWidth: w,
      windowHeight: h,
      scrollX: 0,
      scrollY: 0,
      logging: false,
      onclone(doc) {
        doc.querySelectorAll('.kw-wrap, .kw-wrap *').forEach(node => {
          node.style.setProperty('font-family', 'Arial, sans-serif', 'important');
        });
      },
    });
    if (!raw || !raw.width) throw new Error('Render kwitansi gagal (canvas kosong).');
    return cropCanvasToA4(raw);
  } finally {
    clearKwitansiCaptureNode();
  }
}


function renderKwitansiPotongan(t) {
  const tbody = document.getElementById('kw-deduct-tbody');
  if (!tbody) return;
  const items = getPotonganItemsFromTransaction(t);
  const pajakItems = items.filter(i => i.kategori === 'pajak');
  const potItems = items.filter(i => i.kategori === 'potongan');
  const totalPajak = pajakItems.reduce((s, i) => s + (i.nilai || 0), 0) || (t.pajak || 0);
  const totalPot = potItems.reduce((s, i) => s + (i.nilai || 0), 0) || (t.nilai_potongan || 0);
  let html = '';
  if (pajakItems.length) {
    pajakItems.forEach((item, i) => {
      html += `<tr><td>${i === 0 ? 'Pajak' : ''}</td><td>:</td><td>${item.jenis || '—'}</td><td class="kw-deduct-amt">Rp ${formatKwitansiAmount(item.nilai || 0)}</td></tr>`;
    });
  } else {
    html += `<tr><td>Pajak</td><td>:</td><td id="kw-jenis-pajak">${labelJenisPajak(t.jenis_pajak) || '—'}</td><td class="kw-deduct-amt">Rp <span id="kw-pajak-num">${formatKwitansiAmount(totalPajak)}</span></td></tr>`;
  }
  if (potItems.length) {
    potItems.forEach((item, i) => {
      html += `<tr><td>${i === 0 ? 'Potongan' : ''}</td><td>:</td><td>${item.jenis || '—'}</td><td class="kw-deduct-amt">Rp ${formatKwitansiAmount(item.nilai || 0)}</td></tr>`;
    });
  } else {
    html += `<tr><td>Potongan</td><td>:</td><td id="kw-jenis-potongan">${t.jenis_potongan || '—'}</td><td class="kw-deduct-amt">Rp <span id="kw-potongan-num">${formatKwitansiAmount(totalPot)}</span></td></tr>`;
  }
  tbody.innerHTML = html;
}


async function renderNp2dCanvas() {
  await ensurePdfLibs();
  const h2c = window.html2canvas;
  if (typeof h2c !== 'function') throw new Error('Library html2canvas belum dimuat. Tekan Ctrl+F5.');
  try {
    const sheet = await buildNp2dCaptureNode();
    const w = Math.round(mmToPx(KW_A4_W_MM));
    const h = Math.round(mmToPx(KW_A4_H_MM));
    const raw = await h2c(sheet, {
      scale: 2, useCORS: true, allowTaint: true, backgroundColor: '#ffffff',
      width: w, height: h, windowWidth: w, windowHeight: h, scrollX: 0, scrollY: 0, logging: false,
      onclone(doc) {
        doc.querySelectorAll('.np-wrap, .np-wrap *').forEach(node => {
          node.style.setProperty('font-family', 'Arial, sans-serif', 'important');
        });
        doc.querySelectorAll('.kw-scale-box').forEach(el => {
          el.style.setProperty('transform-origin', 'top center', 'important');
          el.style.setProperty('justify-content', 'center', 'important');
        });
      },
    });
    if (!raw || !raw.width) throw new Error('Render NP2D gagal (canvas kosong).');
    return cropCanvasToA4(raw);
  } finally {
    clearKwitansiCaptureNode();
  }
}


function renderOpPptkRaceChart(pptkStats) {
  const wrap = document.getElementById('op-pptk-race');
  const legend = document.getElementById('op-pptk-legend');
  if (!wrap) return;
  applyPptkRaceTheme();
  const runnerSet = getPptkRunnerSet();
  const raceTheme = getRaceTheme();
  const wantedLabel = raceTheme.wanted;
  const emptyMsg = raceTheme.empty;

  const enriched = pptkStats.map(p => {
    const pagu = p.pagu || getPaguByPPTK(p.pptk);
    const realisasi = p.total || 0;
    return { ...p, pagu, realisasi };
  });
  const sorted = [...enriched].sort((a, b) => b.realisasi - a.realisasi || b.pagu - a.pagu);
  const maxReal = sorted.length ? Math.max(...sorted.map(p => p.realisasi)) : 0;

  if (!sorted.length) {
    wrap.innerHTML = `<div class="op-race-empty"><i class="bi bi-compass me-1"></i> ${emptyMsg}</div>`;
    if (legend) legend.innerHTML = '';
    return;
  }

  const assignmentMap = buildUniqueRunnerAssignments(sorted.map(p => p.pptk));
  const ownerByChar = new Map();
  assignmentMap.forEach((idx, pptk) => {
    if (idx >= 0) ownerByChar.set(idx, pptk);
  });

  wrap.innerHTML = sorted.map((p, i) => {
    const pct = p.pagu > 0
      ? Math.min(100, Math.max(5, (p.realisasi / p.pagu) * 100))
      : (maxReal > 0 ? Math.max(8, (p.realisasi / maxReal) * 100) : 8);
    const shortName = p.pptk.length > 28 ? p.pptk.slice(0, 26) + '…' : p.pptk;
    const sisa = Math.max(0, p.pagu - p.realisasi);
    const pctLabel = p.pagu > 0 ? ((p.realisasi / p.pagu) * 100).toFixed(1) + '%' : '—';
    const esc = s => String(s || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
    return `<div class="op-race-lane" style="--lane-delay:${i * 0.08}s;--progress:${pct.toFixed(1)}%">
      <div class="op-race-label">
        <div class="op-wanted">${wantedLabel}</div>
        <strong title="${esc(p.pptk)}">${esc(shortName)}</strong>
        <small>Pagu: ${formatRupiah(p.pagu)}<br>Realisasi: ${formatRupiah(p.realisasi)} · ${p.count || 0} trx</small>
      </div>
      <div class="op-race-track-wrap">
        <div class="op-runner-hover-tip">
          <div class="tip-title">${esc(p.pptk)}</div>
          <div class="tip-row"><span>Pagu</span><strong>${formatRupiah(p.pagu)}</strong></div>
          <div class="tip-row"><span>Realisasi</span><strong>${formatRupiah(p.realisasi)}</strong></div>
          <div class="tip-row"><span>Sisa</span><strong>${formatRupiah(sisa)}</strong></div>
          <div class="tip-pct">${pctLabel} dari pagu</div>
        </div>
        <div class="op-race-track">
          <div class="op-race-fill"></div>
          <div class="op-race-runner" tabindex="0" role="button" aria-label="Detail pagu ${esc(p.pptk)}">
            ${opRunnerImg(assignmentMap.get(p.pptk))}<span class="op-race-dust" style="left:-6px;animation-delay:${i * 0.1}s"></span>
          </div>
        </div>
      </div>
    </div>`;
  }).join('');

  if (legend) {
    const escLeg = s => String(s || '').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
    legend.innerHTML = runnerSet.chars.map((c, i) => {
      const owner = ownerByChar.get(i);
      const shortOwner = owner && owner.length > 22 ? owner.slice(0, 20) + '…' : owner;
      const cls = owner ? 'is-assigned' : 'is-free';
      const title = owner ? `Dipakai: ${escLeg(owner)}` : 'Belum dipakai';
      return `<span class="${cls}" title="${title}"><img src="${runnerSet.base}${c.file}?v=${runnerSet.ver}" alt="${c.label}" style="width:28px;height:28px;object-fit:contain;vertical-align:middle" /> ${c.label}${owner ? ` · ${escLeg(shortOwner)}` : ''}</span>`;
    }).join('') + '<span style="margin-left:auto;opacity:.85">Satu tokoh = satu PPTK · arahkan kursor ke pelari untuk detail</span>';
  }

  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      wrap.querySelectorAll('.op-race-lane').forEach(lane => lane.classList.add('is-loaded'));
    });
  });
}


function renderOverBudgetList(rows) {
  const list = document.getElementById('rls-over-list');
  if (!list) return;
  const over = (rows || []).slice(0, 6);
  list.innerHTML = over.map(r => `<li><code>${escapeHtmlRegister(r.kode_rekening)}</code> ${escapeHtmlRegister(r.uraian_rekening || '')} — Realisasi ${formatRupiah(r.realisasi)} / Anggaran ${formatRupiah(r.anggaran)}</li>`).join('');
}


function renderPendingPanel() {
  const panel = document.getElementById('trx-pending-panel');
  const list = document.getElementById('trx-pending-list');
  const countEl = document.getElementById('trx-pending-count');
  if (!panel || !list) return;
  const pending = getPendingTransactions();
  if (countEl) countEl.textContent = pending.length;
  if (!isAdmin() || !pending.length) {
    panel.style.display = 'none';
    list.innerHTML = '';
    return;
  }
  panel.style.display = '';
  list.innerHTML = pending.map(t => `
    <div class="trx-pending-item">
      <div class="trx-pending-meta">
        <strong>#${t.id}</strong> · ${formatTanggal(t.tanggal)} · ${escHtml(t.penerima || '—')} · BPK ${escHtml(t.no_bpk || '—')} · <span class="badge-rupiah">${formatRupiah(t.nilai)}</span>
        ${t.created_by ? `<br><span class="text-muted">Operator: ${escHtml(t.created_by)}</span>` : ''}
      </div>
      <div class="trx-pending-actions">
        <button type="button" class="btn btn-sm btn-success" onclick="reviewTransaction(${t.id}, 'approve')"><i class="bi bi-check-lg me-1"></i>Setujui</button>
        <button type="button" class="btn btn-sm btn-outline-danger" onclick="reviewTransaction(${t.id}, 'reject')"><i class="bi bi-x-lg me-1"></i>Tolak</button>
      </div>
    </div>`).join('');
}


function renderPortalOperatorPerms(perms) {
  const host = document.getElementById('op-perm-checkboxes');
  if (!host) return;
  const p = perms || {};
  host.innerHTML = OPERATOR_PERM_DEFS.map(def => `
    <div class="col-md-6">
      <label class="settings-perm-item d-flex align-items-center gap-2 mb-0">
        <input type="checkbox" data-op-perm-key="${def.key}" ${p[def.key] ? 'checked' : ''}>
        <span>${escapeHtmlRegister(def.label)}</span>
      </label>
    </div>`).join('');
}


function renderPortalOperatorsTable(rows) {
  const tbody = document.getElementById('op-tbody');
  if (!tbody) return;
  if (!rows?.length) {
    tbody.innerHTML = '<tr><td colspan="4" class="text-center text-muted py-3">Belum ada operator. Buat akun pertama di formulir sebelah kiri.</td></tr>';
    return;
  }
  tbody.innerHTML = rows.map(op => {
    const status = op.enabled
      ? '<span class="badge text-bg-success">Aktif</span>'
      : '<span class="badge text-bg-secondary">Nonaktif</span>';
    return `<tr>
      <td>${escapeHtmlRegister(op.name || '—')}</td>
      <td><code>${escapeHtmlRegister(op.username || '')}</code></td>
      <td>${status}</td>
      <td>
        <button type="button" class="btn btn-sm btn-outline-primary me-1" onclick="editPortalOperator('${escapeHtmlRegister(op.id)}')" title="Edit"><i class="bi bi-pencil"></i></button>
        <button type="button" class="btn btn-sm btn-outline-danger" onclick="deletePortalOperator('${escapeHtmlRegister(op.id)}')" title="Hapus"><i class="bi bi-trash"></i></button>
      </td>
    </tr>`;
  }).join('');
}


function renderPotonganFormRows(items) {
  const wrap = document.getElementById('potongan-rows');
  if (!wrap) return;
  potonganManualFlags = {};
  wrap.innerHTML = '';
  if (!items.length) return;
  items.forEach((item, idx) => addPotonganFormRow(item, idx, { skipRecalc: true }));
  recalcAllPotonganRows();
  syncTaxFieldVisibility();
}


async function renderRealisasiCharts(data) {
  await ensureChartJS();
  destroyRealisasiCharts();
  const theme = rlsChartTheme();
  const base = rlsChartBaseOptions(theme);

  const subData = data.chart_sub || [];
  const hasSub = subData.some(x => (x.anggaran || 0) > 0 || (x.realisasi || 0) > 0);
  rlsToggleChartEmpty('rls-chart-sub', 'rls-chart-sub-empty', !hasSub);
  const subEl = document.getElementById('rls-chart-sub');
  if (subEl && hasSub) {
    realisasiCharts.sub = new Chart(subEl, {
      type: 'bar',
      data: {
        labels: subData.map(x => {
          const s = (x.sub_kegiatan || '—').trim();
          return s.length > 32 ? s.slice(0, 30) + '…' : s;
        }),
        datasets: [
          {
            label: 'Anggaran',
            data: subData.map(x => x.anggaran),
            backgroundColor: 'rgba(74,222,128,.72)',
            hoverBackgroundColor: 'rgba(74,222,128,.95)',
            borderRadius: 6,
            borderSkipped: false,
          },
          {
            label: 'Realisasi',
            data: subData.map(x => x.realisasi),
            backgroundColor: 'rgba(251,146,60,.78)',
            hoverBackgroundColor: 'rgba(251,146,60,.95)',
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        ...base,
        plugins: {
          ...base.plugins,
          legend: { display: true, position: 'top', align: 'end', labels: { color: theme.tick, boxWidth: 12, font: { size: 11 } } },
          tooltip: {
            ...base.plugins.tooltip,
            callbacks: {
              title(items) {
                const i = items[0]?.dataIndex ?? 0;
                return subData[i]?.sub_kegiatan || items[0]?.label || '';
              },
              label(ctx) {
                return (ctx.dataset.label || '') + ': ' + rlsChartFullMoney(ctx.parsed.y);
              },
            },
          },
        },
        scales: {
          x: { ticks: { color: theme.tick, font: { size: 10 }, maxRotation: 40, minRotation: 0 }, grid: { display: false } },
          y: { beginAtZero: true, ticks: { color: theme.tick, callback: v => rlsChartMoney(v) }, grid: { color: theme.grid } },
        },
      },
    });
  }

  const monthData = data.chart_month || [];
  const hasMonth = monthData.some(x => (x.realisasi || 0) > 0);
  rlsToggleChartEmpty('rls-chart-month', 'rls-chart-month-empty', !hasMonth);
  const monthEl = document.getElementById('rls-chart-month');
  if (monthEl && hasMonth) {
    realisasiCharts.month = new Chart(monthEl, {
      type: 'line',
      data: {
        labels: monthData.map(x => (x.bulan_label || '').split(' ')[0]),
        datasets: [{
          label: 'Realisasi',
          data: monthData.map(x => x.realisasi),
          borderColor: '#fb923c',
          backgroundColor: 'rgba(251,146,60,.2)',
          pointBackgroundColor: '#fb923c',
          pointBorderColor: '#fff',
          pointBorderWidth: 2,
          pointRadius: 5,
          pointHoverRadius: 7,
          fill: true,
          tension: 0.38,
        }],
      },
      options: {
        ...base,
        plugins: {
          ...base.plugins,
          tooltip: {
            ...base.plugins.tooltip,
            callbacks: {
              title(items) {
                const i = items[0]?.dataIndex ?? 0;
                return monthData[i]?.bulan_label || items[0]?.label || '';
              },
              label(ctx) {
                return 'Realisasi: ' + rlsChartFullMoney(ctx.parsed.y);
              },
            },
          },
        },
        scales: {
          y: { beginAtZero: true, ticks: { color: theme.tick, callback: v => rlsChartMoney(v) }, grid: { color: theme.grid } },
          x: { ticks: { color: theme.tick, font: { size: 11 } }, grid: { display: false } },
        },
      },
    });
  }

  const rekData = (data.chart_rekening || []).filter(x => (x.realisasi || 0) > 0);
  renderRealisasiTopRekeningTable(rekData);
}


function renderRealisasiMeta(data) {
  const updated = data.generated_at ? new Date(data.generated_at).toLocaleString('id-ID') : '—';
  const elUp = document.getElementById('rls-meta-updated');
  const elCnt = document.getElementById('rls-meta-count');
  if (elUp) elUp.textContent = 'Terakhir diperbarui: ' + updated;
  if (elCnt) elCnt.textContent = `Jumlah transaksi sumber: ${data.source_transaction_count ?? 0} transaksi`;
  const total = data.total_rows || 0;
  const page = data.page || 1;
  const maxPage = Math.max(1, Math.ceil(total / (data.page_size || 25)));
  const info = document.getElementById('rls-page-info');
  if (info) info.textContent = `Hal ${page} / ${maxPage} · ${total} baris`;
  const prev = document.getElementById('rls-prev');
  const next = document.getElementById('rls-next');
  if (prev) prev.disabled = page <= 1;
  if (next) next.disabled = page >= maxPage;
}


async function renderRealisasiPageCanvas(pageEl) {
  await ensurePdfLibs();
  const h2c = window.html2canvas;
  const w = pageEl.offsetWidth || Math.round(mmToPx(RLS_A4_LANDSCAPE_W_MM));
  const h = pageEl.offsetHeight || Math.round(mmToPx(RLS_A4_LANDSCAPE_H_MM));
  if (!w || !h) throw new Error('Render realisasi gagal (ukuran halaman nol).');
  const canvas = await h2c(pageEl, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    width: w,
    height: h,
    windowWidth: w,
    windowHeight: h,
    scrollX: 0,
    scrollY: 0,
    logging: false,
    onclone(doc) {
      doc.querySelectorAll('.rls-page, .rls-page *').forEach(el => {
        el.style.setProperty('font-family', 'Arial, sans-serif', 'important');
      });
    },
  });
  if (!canvas?.width) throw new Error('Render realisasi gagal (canvas kosong).');
  return canvas;
}


function renderRealisasiSummary(s) {
  if (!s) return;
  animateRlsStat('rls-stat-anggaran', formatRupiah(s.total_anggaran || 0));
  animateRlsStat('rls-stat-trx', String(s.total_transaksi ?? 0));
  animateRlsStat('rls-stat-realisasi', formatRupiah(s.total_realisasi || 0));
  const sisaEl = document.getElementById('rls-stat-sisa');
  if (sisaEl) {
    sisaEl.textContent = formatRupiah(s.sisa_anggaran ?? 0);
    sisaEl.className = 'rls-value ' + ((s.sisa_anggaran ?? 0) >= 0 ? 'rls-sisa-pos' : 'rls-sisa-neg');
  }
  animateRlsStat('rls-stat-pct', ((s.persen_realisasi || 0).toFixed ? s.persen_realisasi.toFixed(1) : parseFloat(s.persen_realisasi || 0).toFixed(1)) + '%');
  animateRlsStat('rls-stat-pptk', String(s.jumlah_pptk ?? 0));
  const alertEl = document.getElementById('rls-over-alert');
  const overCount = s.over_budget_count || 0;
  if (alertEl) {
    alertEl.classList.toggle('d-none', overCount <= 0);
    const oc = document.getElementById('rls-over-count');
    if (oc) oc.textContent = overCount ? ` (${overCount} baris)` : '';
  }
}


function renderRealisasiTable(data) {
  const tbody = document.getElementById('rls-tbody');
  if (!tbody) return;
  const rows = data?.rows || [];
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted py-4">Belum ada data realisasi</td></tr>';
    return;
  }
  const startNo = ((data.page || 1) - 1) * (data.page_size || 25);
  tbody.innerHTML = rows.map((r, i) => {
    const sisaCls = r.sisa >= 0 ? 'rls-sisa-pos' : 'rls-sisa-neg';
    return `<tr onclick="openRealisasiDrawer('${encodeURIComponent(r.row_key)}')" title="Klik untuk lihat transaksi sumber">
      <td class="table-num">${startNo + i + 1}</td>
      <td style="max-width:180px;font-size:12px">${escapeHtmlRegister(r.sub_kegiatan)}</td>
      <td style="font-size:12px"><code>${escapeHtmlRegister(r.kode_rekening)}</code></td>
      <td style="max-width:200px;font-size:12px">${escapeHtmlRegister(r.uraian_rekening)}</td>
      <td style="font-size:12px">${escapeHtmlRegister(r.pptk)}</td>
      <td class="text-end">${formatRupiah(r.anggaran)}</td>
      <td class="text-end"><span class="badge-rupiah">${formatRupiah(r.realisasi)}</span></td>
      <td class="text-end ${sisaCls}">${formatRupiah(r.sisa)}</td>
      <td class="text-end">${(r.pct || 0).toFixed(1)}%</td>
      <td>${rlsBadgeHtml(r.status, r.status_label)}</td>
    </tr>`;
  }).join('');
}


function renderRealisasiTopRekeningTable(rows) {
  const tbody = document.getElementById('rls-top-rek-tbody');
  if (!tbody) return;
  if (!rows?.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted py-3">Belum ada realisasi per kode rekening</td></tr>';
    return;
  }
  tbody.innerHTML = rows.map((r, i) => {
    const sisaCls = (r.sisa ?? 0) >= 0 ? 'rls-sisa-pos' : 'rls-sisa-neg';
    return `<tr>
      <td class="table-num">${i + 1}</td>
      <td><code>${escapeHtmlRegister(r.kode_rekening)}</code></td>
      <td style="font-size:12px;max-width:280px">${escapeHtmlRegister(r.uraian || '—')}</td>
      <td class="text-end">${formatRupiah(r.anggaran || 0)}</td>
      <td class="text-end"><span class="badge-rupiah">${formatRupiah(r.realisasi || 0)}</span></td>
      <td class="text-end ${sisaCls}">${formatRupiah(r.sisa || 0)}</td>
      <td class="text-end">${(r.pct || 0).toFixed(1)}%</td>
      <td>${rlsBadgeHtml(r.status, r.status_label)}</td>
    </tr>`;
  }).join('');
}


async function renderRegisterPageCanvas(pageEl) {
  await ensurePdfLibs();
  const h2c = window.html2canvas;
  const w = pageEl.offsetWidth || Math.round(mmToPx(RG_A4_LANDSCAPE_W_MM));
  const h = pageEl.offsetHeight || Math.round(mmToPx(RG_A4_LANDSCAPE_H_MM));
  if (!w || !h) throw new Error('Render register gagal (ukuran halaman nol).');
  const canvas = await h2c(pageEl, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: '#ffffff',
    width: w,
    height: h,
    windowWidth: w,
    windowHeight: h,
    scrollX: 0,
    scrollY: 0,
    logging: false,
    onclone(doc) {
      doc.querySelectorAll('.rg-page, .rg-page *').forEach(el => {
        el.style.setProperty('font-family', 'Arial, sans-serif', 'important');
      });
    },
  });
  if (!canvas?.width) throw new Error('Render register gagal (canvas kosong).');
  return canvas;
}


function renderRegisterPreview() {
  const rows = registerRowsCache;
  fillRegisterPejabatPreview();
  document.getElementById('reg-preview-tbody').innerHTML = buildRegisterTableBodyHtml(rows);
  document.getElementById('reg-preview-tfoot').innerHTML = buildRegisterTableFootHtml(rows);
  let totBruto = 0, totPot = 0, totNetto = 0;
  rows.forEach(t => { totBruto += t.nilai || 0; totPot += trxPotonganTotal(t); totNetto += trxNetto(t); });
  document.getElementById('register-info').textContent =
    `${rows.length} transaksi · Total bruto ${formatRupiah(totBruto)} · Total potongan ${formatRupiah(totPot)} · Total netto ${formatRupiah(totNetto)}`;
}


function renderTable() {
  const data = getFilteredTransactions();
  const tbody = document.getElementById('trx-tbody');
  let totalN = 0, totalP = 0, totalPot = 0;
  if (!data || !data.length) {
    const { start, end } = getTrxDateFilterBounds();
    const hasDateFilter = start || end;
    const emptyMsg = hasDateFilter
      ? 'Tidak ada transaksi pada periode tanggal yang dipilih.'
      : 'Belum ada data. Tambah lewat form di atas.';
    tbody.innerHTML = `<tr><td colspan="25"><div class="empty-state"><i class="bi bi-inbox"></i><p>${emptyMsg}</p></div></td></tr>`;
    document.getElementById('table-info').textContent = '0 data';
    document.getElementById('table-total-nilai').textContent = 'Rp 0';
    document.getElementById('table-total-pajak').textContent = 'Rp 0';
    document.getElementById('table-total-potongan').textContent = 'Rp 0';
    renderTrxPagination(0, 1, 0, 0);
    pruneSelectedTrx(data);
    updateTrxSelectionUI();
    return;
  }
  data.forEach(t => {
    if (!trxIsApproved(t)) return;
    totalN += t.nilai || 0;
    totalP += t.pajak || 0;
    totalPot += t.nilai_potongan || 0;
  });
  const totalPages = Math.max(1, Math.ceil(data.length / trxPageSize));
  if (trxPage > totalPages) trxPage = totalPages;
  const start = (trxPage - 1) * trxPageSize;
  const pageData = data.slice(start, start + trxPageSize);
  tbody.innerHTML = pageData.map((t, i) => {
    const checked = selectedTrxIds.has(t.id) ? 'checked' : '';
    const canSelect = isAdmin() || operatorMayEditTrx(t);
    return `<tr class="trx-row-hoverable${checked ? ' table-active' : ''}">
      <td class="text-center"><input type="checkbox" class="form-check-input trx-row-check" value="${t.id}" ${checked} ${canSelect ? '' : 'disabled title="Transaksi sudah diajukan — hanya bisa dihapus jika Admin menolak"'} onchange="toggleSelectTrx(${t.id}, this.checked)" /></td>
      <td class="table-num">${start + i + 1}</td>
      <td>${trxStatusBadge(t)}</td>
      <td><span class="badge ${trxJenisLabel(t) === 'LS' ? 'bg-info' : 'bg-primary'} bg-opacity-75">${trxJenisLabel(t)}</span></td>
      <td style="white-space:nowrap">${formatTanggal(t.tanggal)}</td>
      <td style="max-width:130px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${t.kegiatan||''}">${t.kegiatan||'-'}</td>
      <td style="max-width:110px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${t.sub_kegiatan||''}">${t.sub_kegiatan||'-'}</td>
      <td style="white-space:nowrap">${t.penerima||'-'}</td>
      <td><span class="badge bg-light text-secondary" style="font-size:10px">${t.no_bpk||'-'}</span></td>
      <td><span class="badge bg-light text-secondary" style="font-size:10px">${t.no_bast||'-'}</span></td>
      <td style="white-space:nowrap;font-size:11px">${formatTanggalTable(t.tanggal_bast)}</td>
      <td><span class="badge bg-light text-secondary" style="font-size:10px">${t.no_kontrak||'—'}</span></td>
      <td style="white-space:nowrap;font-size:11px">${formatTanggalTable(t.tanggal_kontrak)}</td>
      <td style="font-size:11px;white-space:nowrap">${t.kode_rekening||'-'}</td>
      <td style="max-width:140px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${t.pekerjaan||''}">${t.pekerjaan||'-'}</td>
      <td style="max-width:150px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${t.uraian||''}">${t.uraian||'-'}</td>
      <td class="text-end"><span class="badge-rupiah">${formatRupiah(t.nilai)}</span></td>
      <td><span class="badge badge-pajak-jenis" style="font-size:10px;white-space:normal;max-width:160px">${formatPotonganSummary(t, 'pajak')}</span></td>
      <td class="text-end"><span class="badge-pajak">${formatRupiah(t.pajak)}</span></td>
      <td><span class="badge bg-light text-secondary" style="font-size:10px;white-space:normal;max-width:140px">${formatPotonganSummary(t, 'potongan')}</span></td>
      <td class="text-end"><span class="badge bg-secondary bg-opacity-10 text-secondary" style="font-size:11px;font-weight:600">${formatRupiah(t.nilai_potongan)}</span></td>
      <td style="font-size:11px">${t.pengguna_anggaran||'-'}</td>
      <td style="font-size:11px">${t.pptk||'-'}</td>
      <td style="font-size:11px">${t.bendahara||'-'}</td>
      <td>
        <div class="d-flex gap-1">${trxActionButtons(t)}</div>
      </td></tr>`;
  }).join('');
  document.getElementById('table-total-nilai').textContent = formatRupiah(totalN);
  document.getElementById('table-total-pajak').textContent = formatRupiah(totalP);
  document.getElementById('table-total-potongan').textContent = formatRupiah(totalPot);
  renderTrxPagination(data.length, totalPages, start, pageData.length);
  pruneSelectedTrx(data);
  updateTrxSelectionUI();
}


function renderTrxPagination(total, totalPages, start, shown) {
  const el = document.getElementById('trx-pagination');
  if (!el) return;
  if (total === 0) {
    el.innerHTML = '';
    return;
  }
  const end = start + shown;
  el.innerHTML = `
    <button type="button" class="btn btn-sm btn-outline-secondary" ${trxPage <= 1 ? 'disabled' : ''} onclick="goTrxPage(${trxPage - 1})" title="Halaman sebelumnya"><i class="bi bi-chevron-left"></i></button>
    <span class="trx-page-indicator">Halaman ${trxPage} / ${totalPages}</span>
    <button type="button" class="btn btn-sm btn-outline-secondary" ${trxPage >= totalPages ? 'disabled' : ''} onclick="goTrxPage(${trxPage + 1})" title="Halaman berikutnya"><i class="bi bi-chevron-right"></i></button>`;
  document.getElementById('table-info').textContent =
    `Menampilkan ${start + 1}–${end} dari ${total} data`;
}


function resetForm() {
  editingId = null;
  const form = document.getElementById('trx-form');
  if (!form) return;
  form.reset();
  document.getElementById('f-id').value = '';
  document.getElementById('f-penerima').value = '';
  document.getElementById('f-nobast').value = '';
  document.getElementById('f-tglbast').value = '';
  document.getElementById('f-nokontrak').value = '';
  document.getElementById('f-tglkontrak').value = '';
  document.getElementById('f-uraian').value = '';
  document.getElementById('f-nilai').value = 0;
  document.getElementById('f-no-rekening').value = '';
  document.getElementById('f-npwp').value = '';
  document.getElementById('f-nonp2d').value = '';
  document.getElementById('f-pa').value = DB.pa?.nama || '';
  document.getElementById('f-bendahara').value = DB.bendahara?.nama || '';
  if (typeof setSelectWithFallback === 'function') setSelectWithFallback('f-bank', '');
  else { const bank = document.getElementById('f-bank'); if (bank) bank.value = ''; }
  const subSel = document.getElementById('f-subkegiatan');
  const pkSel = document.getElementById('f-pekerjaan');
  if (subSel) {
    subSel.innerHTML = '<option value="">— Pilih Sub Kegiatan —</option>';
    subSel.disabled = true;
  }
  if (pkSel) {
    pkSel.innerHTML = '<option value="">— Pilih Pekerjaan —</option>';
    pkSel.disabled = true;
  }
  document.getElementById('f-koderek').value = '';
  document.getElementById('f-pptk').value = '';
  if (typeof refreshKegiatanDropdown === 'function') refreshKegiatanDropdown(false);
  clearPotonganFormRows();
  document.getElementById('f-ntpn').value = '';
  document.getElementById('f-ntb').value = '';
  ['row-ntpn','row-ntb'].forEach(id => {
    const row = document.getElementById(id);
    if (row) row.style.display = 'none';
  });
  const paguWrap = document.getElementById('f-pagu-info-wrap');
  if (paguWrap) paguWrap.style.display = 'none';
  const modeLbl = document.getElementById('form-mode-label');
  if (modeLbl) modeLbl.textContent = 'Tambah Transaksi Baru';
  const submitBtn = document.getElementById('btn-submit');
  if (submitBtn) submitBtn.innerHTML = '<i class="bi bi-save me-2"></i>Simpan Data';
  document.getElementById('f-tanggal').value = new Date().toISOString().slice(0, 10);
  const jenisEl = document.getElementById('f-jenis-trx');
  if (jenisEl) jenisEl.value = 'UP';
  document.getElementById('f-nobpk').value = '';
  if (typeof updatePotonganSummaryDisplay === 'function') updatePotonganSummaryDisplay();
  updateNoBPK();
  updatePaguRekeningUI();
}


function resetKasPageFit(body, tableWrap) {
  body.style.setProperty('--kp-fit', '1');
  if (tableWrap) {
    tableWrap.style.zoom = '';
    tableWrap.style.transform = '';
    tableWrap.style.marginBottom = '';
    tableWrap.style.width = '';
  }
}


function resetNp2dSheetForPreview(sheet) {
  applyNp2dDensity(sheet);
  const scaleBox = sheet.querySelector('.kw-scale-box');
  const wrap = sheet.querySelector('.kw-wrap');
  if (!scaleBox || !wrap) return;
  wrap.style.transform = 'none';
  wrap.style.zoom = '1';
  scaleBox.style.transform = 'none';
  scaleBox.style.zoom = '1';
  scaleBox.style.transformOrigin = 'top center';
  scaleBox.style.width = KW_A4_W_MM + 'mm';
  scaleBox.style.height = 'auto';
  scaleBox.style.maxHeight = 'none';
  scaleBox.style.overflow = 'visible';
  sheet.style.width = KW_A4_W_MM + 'mm';
  sheet.style.height = 'auto';
  sheet.style.minHeight = KW_A4_H_MM + 'mm';
  sheet.style.maxHeight = 'none';
  sheet.style.overflow = 'visible';
  wrap.style.width = KW_A4_W_MM + 'mm';
}


function resetOperatorForm() {
  document.getElementById('op-edit-id').value = '';
  document.getElementById('op-name').value = '';
  document.getElementById('op-username').value = '';
  document.getElementById('op-password').value = '';
  document.getElementById('op-password').placeholder = 'Minimal 6 karakter';
  document.getElementById('op-password-label').textContent = 'Password';
  document.getElementById('op-password-hint').textContent = 'Wajib diisi saat membuat akun baru.';
  document.getElementById('op-enabled').checked = true;
  document.getElementById('op-enabled-wrap').hidden = true;
  document.getElementById('btn-op-reset').hidden = true;
  document.getElementById('op-form-title').innerHTML = '<i class="bi bi-person-plus me-2"></i>Tambah Operator';
  document.getElementById('btn-op-save').innerHTML = '<i class="bi bi-save me-1"></i>Simpan';
}


function resetRealisasiFilters() {
  ['rls-filter-sub', 'rls-filter-kode', 'rls-filter-pptk', 'rls-filter-bulan'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  const dari = document.getElementById('rls-filter-dari');
  const sampai = document.getElementById('rls-filter-sampai');
  if (dari) dari.value = '';
  if (sampai) sampai.value = '';
  const search = document.getElementById('rls-search');
  if (search) search.value = '';
  realisasiPage = 1;
  realisasiSort = 'realisasi';
  realisasiSortDir = 'desc';
  syncRlsComboInputs();
  loadRealisasi(true);
}


function resetRegisterFilters() {
  document.getElementById('reg-filter-dari-tgl').value = '';
  document.getElementById('reg-filter-sampai-tgl').value = '';
  document.getElementById('reg-filter-kegiatan').value = '';
  document.getElementById('reg-filter-sub').value = '';
  document.getElementById('reg-filter-pekerjaan').value = '';
  populateRegisterFilterOptions();
  onRegisterFilterChange();
}


function resetRlsComboMenu(menu) {
  menu.classList.remove('rls-combo-menu-fixed');
  menu.style.left = '';
  menu.style.top = '';
  menu.style.width = '';
  if (menu._rlsComboHome && menu.parentElement === document.body) {
    menu._rlsComboHome.appendChild(menu);
    menu._rlsComboHome = null;
  }
}


function resetTrxDateFilter() {
  const dariEl = document.getElementById('trx-filter-dari-tgl');
  const sampaiEl = document.getElementById('trx-filter-sampai-tgl');
  if (dariEl) dariEl.value = '';
  if (sampaiEl) sampaiEl.value = '';
  filterTable();
}


function resolveCatalogIdFromItem(item) {
  if (!item?.jenis) return '';
  if (LEGACY_LABEL_TO_ID[item.jenis]) return LEGACY_LABEL_TO_ID[item.jenis];
  const byLabel = CATALOG_BY_LABEL[item.jenis];
  if (byLabel) return byLabel.id;
  for (const c of PAJAK_POTONGAN_CATALOG) {
    if (item.jenis.startsWith(c.label.split(' — ')[0])) return c.id;
  }
  return item.kategori === 'potongan' ? 'custom-potongan' : 'custom-pajak';
}


function restoreKasPrintHost(host, prevStyle) {
  if (prevStyle) host.setAttribute('style', prevStyle);
  else { host.removeAttribute('style'); host.style.display = 'none'; }
}


async function reviewTransaction(id, action) {
  if (!isAdmin()) return;
  let note = '';
  if (action === 'reject') {
    note = prompt('Alasan penolakan (opsional):') || '';
    if (note === null) return;
  } else if (!confirm('Setujui transaksi #' + id + '?')) {
    return;
  }
  try {
    const res = await apiFetch(API + '/transactions/review', {
      method: 'POST',
      body: JSON.stringify({ id, action, note }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Gagal memproses persetujuan');
    invalidateTxCache();
    await loadTransaksi(true);
    if (document.getElementById('page-dashboard')?.classList.contains('active')) await loadDashboard(true);
    alert(data.message || 'Transaksi diproses.');
  } catch (e) {
    alert(e.message || 'Gagal memproses transaksi.');
  }
}


function rlsBadgeHtml(status, label) {
  const lbl = label || status;
  return `<span class="rls-badge ${status}">${escapeHtmlRegister(lbl)}</span>`;
}


function rlsChangePage(delta) {
  const total = realisasiReportCache?.total_rows || 0;
  const maxPage = Math.max(1, Math.ceil(total / 25));
  realisasiPage = Math.min(maxPage, Math.max(1, realisasiPage + delta));
  loadRealisasi(false);
}


function rlsChartBaseOptions(theme) {
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: theme.tooltipBg,
        titleColor: theme.tooltipTitle,
        bodyColor: theme.tooltipBody,
        borderColor: theme.tooltipBorder,
        borderWidth: 1,
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label(ctx) {
            const label = ctx.dataset.label || '';
            const val = ctx.parsed.y ?? ctx.parsed.x ?? ctx.raw;
            return (label ? label + ': ' : '') + rlsChartFullMoney(val);
          },
        },
      },
    },
  };
}


function rlsChartFullMoney(v) {
  return formatRupiah(Number(v) || 0);
}


function rlsChartMoney(v) {
  const n = Number(v) || 0;
  if (Math.abs(n) >= 1e9) return 'Rp ' + (n / 1e9).toFixed(2) + ' M';
  if (Math.abs(n) >= 1e6) return 'Rp ' + (n / 1e6).toFixed(1) + ' jt';
  if (Math.abs(n) >= 1e3) return 'Rp ' + (n / 1e3).toFixed(0) + ' rb';
  return formatRupiah(n);
}


function rlsChartTheme() {
  const light = document.documentElement.getAttribute('data-ui-mode') === 'light'
    || document.documentElement.getAttribute('data-theme') === 'light'
    || document.body?.dataset?.uiMode === 'light';
  return {
    tick: light ? '#334155' : '#94a3b8',
    grid: light ? 'rgba(15,23,42,.08)' : 'rgba(56,189,248,.08)',
    tooltipBg: light ? '#ffffff' : '#0f172a',
    tooltipTitle: light ? '#0f172a' : '#f1f5f9',
    tooltipBody: light ? '#334155' : '#cbd5e1',
    tooltipBorder: light ? '#cbd5e1' : 'rgba(56,189,248,.25)',
  };
}


function rlsPreviewZoomIn() {
  rlsPreviewZoomSet(Math.round((rlsPreviewZoomLevel + RLS_PREVIEW_ZOOM_STEP) * 10) / 10);
}


function rlsPreviewZoomOut() {
  rlsPreviewZoomSet(Math.round((rlsPreviewZoomLevel - RLS_PREVIEW_ZOOM_STEP) * 10) / 10);
}


function rlsPreviewZoomReset() {
  rlsPreviewZoomSet(1);
}


function rlsPreviewZoomSet(level) {
  rlsPreviewZoomLevel = Math.min(RLS_PREVIEW_ZOOM_MAX, Math.max(RLS_PREVIEW_ZOOM_MIN, level));
  applyRlsPreviewZoom();
}


function rlsSortBy(field) {
  if (realisasiSort === field) {
    realisasiSortDir = realisasiSortDir === 'asc' ? 'desc' : 'asc';
  } else {
    realisasiSort = field;
    realisasiSortDir = field === 'sub_kegiatan' || field === 'kode_rekening' || field === 'pptk' ? 'asc' : 'desc';
  }
  realisasiPage = 1;
  document.querySelectorAll('.rls-th-sort').forEach(th => {
    th.classList.toggle('active', th.getAttribute('data-sort') === realisasiSort);
  });
  loadRealisasi(false);
}


function rlsToggleChartEmpty(canvasId, emptyId, showEmpty) {
  const canvas = document.getElementById(canvasId);
  const empty = document.getElementById(emptyId);
  if (canvas) canvas.style.visibility = showEmpty ? 'hidden' : 'visible';
  if (empty) empty.hidden = !showEmpty;
}


async function saveGajiKebutuhan() {
  const tb = document.getElementById('gaji-kebutuhan-body');
  if (!tb) return;
  const rows = [];
  tb.querySelectorAll('tr[data-kode]').forEach(tr => {
    const kode = tr.dataset.kode;
    const inp = tr.querySelector('.gaji-keb-rea');
    if (!kode || !inp) return;
    rows.push({ kode, kebutuhan: parseKasNumber(inp.value) });
  });
  if (!rows.length) return alert('Tidak ada baris kebutuhan untuk disimpan.');
  try {
    const res = await apiFetch(API + '/gaji-tunjangan/kebutuhan', {
      method: 'PUT',
      body: JSON.stringify({
        tahun: getGajiKebTahun(),
        bulan_list: getGajiKebBulanList(),
        rows,
      }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal simpan kebutuhan');
    if (data.kebutuhan_rekening) gajiStateCache.kebutuhan_rekening = data.kebutuhan_rekening;
    renderGajiKebutuhan();
    alert(data.message || 'Kebutuhan disimpan');
  } catch (err) {
    alert(err.message || 'Gagal simpan kebutuhan');
  }
}


async function saveGajiPegawai() {
  const pns = parseInt(document.getElementById('gaji-peg-pns')?.value, 10) || 0;
  const pppk = parseInt(document.getElementById('gaji-peg-pppk')?.value, 10) || 0;
  if (pns <= 0 && pppk <= 0) return alert('Isi jumlah pegawai PNS dan/atau PPPK.');
  try {
    const res = await apiFetch(API + '/gaji-tunjangan/pegawai', {
      method: 'PUT',
      body: JSON.stringify({ pns, pppk }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal simpan pegawai');
    await loadGajiData();
    alert(data.message || 'Data pegawai disimpan');
  } catch (err) {
    alert(err.message || 'Gagal simpan pegawai');
  }
}


async function saveGajiRealisasi() {
  const bulan = getGajiBulan();
  const rows = [];
  document.querySelectorAll('#gaji-realisasi-body tr[data-kode]').forEach(tr => {
    const kode = tr.dataset.kode;
    const reaInp = tr.querySelector('.gaji-rek-rea');
    if (!reaInp) return;
    rows.push({
      kode,
      realisasi: parseKasNumber(reaInp.value),
    });
  });
  if (!rows.length) return alert('Tidak ada baris yang dapat disimpan. Klik Perbaiki Bulan jika data terkunci.');
  try {
    const res = await apiFetch(API + '/gaji-tunjangan/realisasi', {
      method: 'PUT',
      body: JSON.stringify({ grup: gajiActiveGrup, bulan, rows }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal simpan');
    gajiUnlockBulan = '';
    await loadGajiData();
    alert(data.message || 'Realisasi per rekening disimpan');
  } catch (err) {
    alert(err.message || 'Gagal simpan');
  }
}


async function saveKasPdf() {
  await ensurePdfLibs();
  const { host, prevStyle } = mountKasLaporanForExport();
  try {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const pages = [...host.querySelectorAll('.kp-page')];
    if (!pages.length) throw new Error('Tidak ada halaman laporan.');

    if (window.PDFLib?.PDFDocument) {
      const pdfDoc = await PDFLib.PDFDocument.create();
      const pageW = 595.28;
      const pageH = 841.89;
      for (const pageEl of pages) {
        const canvas = await renderKasPageCanvas(pageEl);
        const page = pdfDoc.addPage([pageW, pageH]);
        let img;
        try {
          img = await pdfDoc.embedJpg(dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.92)));
        } catch {
          img = await pdfDoc.embedPng(dataUrlToBytes(canvas.toDataURL('image/png')));
        }
        page.drawImage(img, { x: 0, y: 0, width: pageW, height: pageH });
      }
      downloadPdfBlob(await pdfDoc.save(), kasPdfFilename());
      return;
    }

    const h2pdf = window.html2pdf;
    if (typeof h2pdf !== 'function') {
      await ensureHtml2Pdf();
    }
    const h2pdfFn = window.html2pdf;
    if (typeof h2pdfFn !== 'function') throw new Error('Library PDF belum dimuat. Tekan Ctrl+F5.');
    await h2pdfFn().set({
      margin: 0,
      filename: kasPdfFilename(),
      image: { type: 'jpeg', quality: 0.95 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] },
    }).from(host).save();
  } catch (err) {
    console.error('Simpan PDF gagal:', err);
    alert('Gagal menyimpan PDF: ' + (err.message || err));
  } finally {
    restoreKasPrintHost(host, prevStyle);
  }
}


async function saveKasRealisasi() {
  if (isKasRealisasiLocked()) {
    alert('Data realisasi terkunci. Klik Perbaiki untuk mengubah.');
    return;
  }
  const bulan = getKasBulan();
  const realisasi = buildRealisasiPayload();
  try {
    const res = await apiFetch(API + '/kas-belanja/realisasi', {
      method: 'PUT',
      body: JSON.stringify({ bulan, realisasi }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal menyimpan');
    kasReportCache = data.report || [];
    kasStateCache.realisasi = kasStateCache.realisasi || {};
    kasStateCache.realisasi[bulan] = realisasi;
    kasStateCache.realisasi_locked = data.realisasi_locked !== false;
    renderKasRealisasiTable();
    renderKasDashboard();
    alert(data.message || 'Realisasi disimpan');
  } catch (err) {
    alert(err.message || 'Gagal menyimpan realisasi');
  }
}


async function saveKasTahunanPdf() {
  await ensurePdfLibs();
  const { host, prevStyle } = mountKasTahunanForExport();
  const filename = kasTahunanPdfFilename();
  try {
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    const pages = [...host.querySelectorAll('.kp-page')];
    if (!pages.length) throw new Error('Tidak ada halaman laporan.');
    if (window.PDFLib?.PDFDocument) {
      const pdfDoc = await PDFLib.PDFDocument.create();
      const pageW = 595.28;
      const pageH = 841.89;
      for (const pageEl of pages) {
        const canvas = await renderKasPageCanvas(pageEl);
        const page = pdfDoc.addPage([pageW, pageH]);
        let img;
        try {
          img = await pdfDoc.embedJpg(dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.92)));
        } catch {
          img = await pdfDoc.embedPng(dataUrlToBytes(canvas.toDataURL('image/png')));
        }
        page.drawImage(img, { x: 0, y: 0, width: pageW, height: pageH });
      }
      downloadPdfBlob(await pdfDoc.save(), filename);
      return;
    }
    const h2pdfFn = window.html2pdf;
    if (typeof h2pdfFn !== 'function') {
      await ensureHtml2Pdf();
    }
    if (typeof window.html2pdf !== 'function') throw new Error('Library PDF belum dimuat. Tekan Ctrl+F5.');
    await window.html2pdf().set({
      margin: 0,
      filename,
      image: { type: 'jpeg', quality: 0.95 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff' },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
      pagebreak: { mode: ['css', 'legacy'] },
    }).from(host).save();
  } catch (err) {
    console.error('Simpan PDF gagal:', err);
    alert('Gagal menyimpan PDF: ' + (err.message || err));
  } finally {
    restoreKasPrintHost(host, prevStyle);
  }
}


async function saveKwitansiPdfFromCanvas(canvas) {
  const filename = kwitansiPdfFilename();

  if (window.PDFLib?.PDFDocument) {
    try {
      const pdfDoc = await PDFLib.PDFDocument.create();
      const pageW = 595.28;
      const pageH = 841.89;
      const page = pdfDoc.addPage([pageW, pageH]);
      let img;
      try {
        img = await pdfDoc.embedJpg(dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.92)));
      } catch {
        img = await pdfDoc.embedPng(dataUrlToBytes(canvas.toDataURL('image/png')));
      }
      page.drawImage(img, { x: 0, y: 0, width: pageW, height: pageH });
      downloadPdfBlob(await pdfDoc.save(), filename);
      return;
    } catch (e) {
      console.warn('PDFLib gagal, fallback jsPDF:', e);
    }
  }

  const JsPDF = window.jspdf?.jsPDF;
  if (!JsPDF) throw new Error('Library PDF belum dimuat. Tekan Ctrl+F5.');
  const pdf = new JsPDF({ orientation: 'p', unit: 'mm', format: 'a4', compress: true });
  const pw = pdf.internal.pageSize.getWidth();
  const ph = pdf.internal.pageSize.getHeight();
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, pw - 0.2, ph - 0.2);
  let pages = pdf.internal.getNumberOfPages();
  while (pages > 1) { pdf.deletePage(pages); pages--; }
  pdf.save(filename);
}


async function saveNp2dPdfFromCanvas(canvas, filename) {
  const pageW = 595.28;
  const pageH = 841.89;
  const margin = 0;
  const drawW = pageW - margin * 2;
  const drawH = pageH - margin * 2;
  const x = margin;
  const y = margin;

  if (window.PDFLib?.PDFDocument) {
    try {
      const pdfDoc = await PDFLib.PDFDocument.create();
      const page = pdfDoc.addPage([pageW, pageH]);
      let img;
      try { img = await pdfDoc.embedJpg(dataUrlToBytes(canvas.toDataURL('image/jpeg', 0.92))); }
      catch { img = await pdfDoc.embedPng(dataUrlToBytes(canvas.toDataURL('image/png'))); }
      page.drawImage(img, { x, y, width: drawW, height: drawH });
      downloadPdfBlob(await pdfDoc.save(), filename);
      return;
    } catch (e) { console.warn('PDFLib NP2D gagal, fallback jsPDF:', e); }
  }
  const JsPDF = window.jspdf?.jsPDF;
  if (!JsPDF) throw new Error('Library PDF belum dimuat. Tekan Ctrl+F5.');
  const pdf = new JsPDF({ orientation: 'p', unit: 'pt', format: 'a4', compress: true });
  pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', x, y, drawW, drawH);
  pdf.save(filename);
}


async function savePortalOperator() {
  if (!isAdmin()) return;
  const id = document.getElementById('op-edit-id')?.value || '';
  const name = document.getElementById('op-name')?.value.trim() || '';
  const username = document.getElementById('op-username')?.value.trim() || '';
  const password = document.getElementById('op-password')?.value || '';
  const enabled = document.getElementById('op-enabled')?.checked !== false;
  if (!username) { alert('Username wajib diisi.'); return; }
  if (!id && password.length < 6) { alert('Password minimal 6 karakter.'); return; }
  if (id && password && password.length < 6) { alert('Password baru minimal 6 karakter.'); return; }

  const btn = document.getElementById('btn-op-save');
  const orig = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan…'; }
  try {
    const payload = { name, username, enabled };
    if (password) payload.password = password;
    const res = await apiFetch(API + (id ? '/operators/' + encodeURIComponent(id) : '/operators'), {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    portalOperatorsCache = data.operators || [];
    if (data.perms) portalOperatorPermsCache = data.perms;
    renderPortalOperatorsTable(portalOperatorsCache);
    resetOperatorForm();
    alert(data.message || 'Operator tersimpan.');
  } catch (err) {
    alert(err.message || 'Gagal menyimpan operator.');
  } finally {
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
}


async function savePortalOperatorPerms() {
  if (!isAdmin()) return;
  const perms = collectPortalOperatorPerms();
  try {
    const res = await apiFetch(API + '/operators/perms', { method: 'PUT', body: JSON.stringify(perms) });
    const data = await res.json();
    portalOperatorPermsCache = data.perms || perms;
    renderPortalOperatorPerms(portalOperatorPermsCache);
    alert(data.message || 'Hak akses operator disimpan.');
  } catch (err) {
    alert(err.message || 'Gagal menyimpan hak akses.');
  }
}


async function saveRealisasiPDF(rows, { btn } = {}) {
  await ensurePdfLibs();
  if (!rows.length) { alert('Belum ada data realisasi.'); return; }
  const targetBtn = btn || null;
  const orig = targetBtn?.innerHTML;
  if (targetBtn) { targetBtn.disabled = true; targetBtn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan…'; }
  let pages;
  try {
    pages = await buildRealisasiCapturePages(rows);
    await saveRealisasiPdfFromPages(pages, realisasiPdfFilename());
  } catch (err) {
    console.error('Simpan realisasi PDF gagal:', err);
    alert('Gagal menyimpan PDF realisasi: ' + (err.message || err));
  } finally {
    clearRealisasiCaptureNode();
    if (targetBtn) { targetBtn.disabled = false; targetBtn.innerHTML = orig; }
  }
}


async function saveRealisasiPdfFromPages(pages, filename) {
  const pageWpt = 841.89;
  const pageHpt = 595.28;

  if (window.PDFLib?.PDFDocument) {
    const pdfDoc = await PDFLib.PDFDocument.create();
    for (const pageEl of pages) {
      const canvas = await renderRealisasiPageCanvas(pageEl);
      const page = pdfDoc.addPage([pageWpt, pageHpt]);
      let img;
      const jpgUrl = canvas.toDataURL('image/jpeg', 0.92);
      try {
        img = await pdfDoc.embedJpg(dataUrlToBytes(jpgUrl));
      } catch {
        img = await pdfDoc.embedPng(dataUrlToBytes(canvas.toDataURL('image/png')));
      }
      page.drawImage(img, { x: 0, y: 0, width: pageWpt, height: pageHpt });
    }
    downloadPdfBlob(await pdfDoc.save(), filename);
    return;
  }

  const JsPDF = window.jspdf?.jsPDF || (typeof window.jsPDF === 'function' ? window.jsPDF : null);
  if (!JsPDF) throw new Error('Library PDF belum dimuat. Tekan Ctrl+F5.');
  const pdf = new JsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  for (let i = 0; i < pages.length; i++) {
    if (i > 0) pdf.addPage('a4', 'landscape');
    const canvas = await renderRealisasiPageCanvas(pages[i]);
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, RLS_A4_LANDSCAPE_W_MM, RLS_A4_LANDSCAPE_H_MM);
  }
  pdf.save(filename);
}


async function saveRealisasiPdfFromPreview() {
  if (!realisasiPdfPreviewRows.length) { alert('Belum ada data preview.'); return; }
  await saveRealisasiPDF(realisasiPdfPreviewRows, { btn: document.getElementById('btn-rls-save-pdf') });
}


async function saveRegisterPDF() {
  await ensurePdfLibs();
  const rows = registerRowsCache.length ? registerRowsCache : getRegisterFilteredTransactions();
  if (!rows.length) { alert('Tidak ada data register untuk filter ini.'); return; }
  const btn = document.querySelector('#page-register .btn-outline-danger');
  const orig = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.innerHTML = '<span class="spinner-border spinner-border-sm me-1"></span>Menyimpan…'; }
  let pages;
  try {
    pages = await buildRegisterCapturePages();
    await saveRegisterPdfFromPages(pages, registerPdfFilename());
  } catch (err) {
    console.error('Simpan register PDF gagal:', err);
    alert('Gagal menyimpan PDF register: ' + (err.message || err));
  } finally {
    clearRegisterCaptureNode();
    if (btn) { btn.disabled = false; btn.innerHTML = orig; }
  }
}


async function saveRegisterPdfFromPages(pages, filename) {
  const pageWpt = 841.89;
  const pageHpt = 595.28;

  if (window.PDFLib?.PDFDocument) {
    const pdfDoc = await PDFLib.PDFDocument.create();
    for (const pageEl of pages) {
      const canvas = await renderRegisterPageCanvas(pageEl);
      const page = pdfDoc.addPage([pageWpt, pageHpt]);
      let img;
      const jpgUrl = canvas.toDataURL('image/jpeg', 0.92);
      try {
        img = await pdfDoc.embedJpg(dataUrlToBytes(jpgUrl));
      } catch {
        img = await pdfDoc.embedPng(dataUrlToBytes(canvas.toDataURL('image/png')));
      }
      page.drawImage(img, { x: 0, y: 0, width: pageWpt, height: pageHpt });
    }
    downloadPdfBlob(await pdfDoc.save(), filename);
    return;
  }

  const JsPDF = window.jspdf?.jsPDF || (typeof window.jsPDF === 'function' ? window.jsPDF : null);
  if (!JsPDF) throw new Error('Library PDF belum dimuat. Tekan Ctrl+F5.');
  const pdf = new JsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true });
  for (let i = 0; i < pages.length; i++) {
    if (i > 0) pdf.addPage('a4', 'landscape');
    const canvas = await renderRegisterPageCanvas(pages[i]);
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.92), 'JPEG', 0, 0, RG_A4_LANDSCAPE_W_MM, RG_A4_LANDSCAPE_H_MM);
  }
  pdf.save(filename);
}


async function saveSettings() {
  const btn = document.getElementById('btn-save-settings');
  btn.disabled = true;
  const payload = {
    pa: {
      nama: document.getElementById('set-pa-nama').value.trim(),
      nip: document.getElementById('set-pa-nip').value.trim(),
    },
    bendahara: {
      nama: document.getElementById('set-bend-nama').value.trim(),
      nip: document.getElementById('set-bend-nip').value.trim(),
    },
  };
  try {
    const res = await apiFetch(API + '/settings', { method: 'PUT', body: JSON.stringify(payload) });
    const data = await parseJsonResponse(res);
    // Terapkan langsung dari respons agar UI tidak menunggu GET /settings.
    if (data.pa?.nama) DB.pa = { nama: data.pa.nama, nip: data.pa.nip || '' };
    else if (payload.pa.nama) DB.pa = { ...payload.pa };
    if (data.bendahara?.nama) DB.bendahara = { nama: data.bendahara.nama, nip: data.bendahara.nip || '' };
    else if (payload.bendahara.nama) DB.bendahara = { ...payload.bendahara };
    appSettings.pa = { ...DB.pa };
    appSettings.bendahara = { ...DB.bendahara };
    invalidateSettingsCache();
    await loadSettings(true);
    fillSettingsForm();
    applyPejabatUI();
    // Pejabat baru hanya untuk form/transaksi baru — transaksi lama tidak diubah.
    alert('Pengaturan pejabat berhasil disimpan. Transaksi baru akan memakai pejabat ini; transaksi lama tetap memakai pejabat saat dibuat.');
  } catch (e) {
    alert('Gagal menyimpan: ' + (e?.message || e));
  } finally {
    btn.disabled = false;
  }
}


function scaleKasTableWrap(tableWrap, scale) {
  tableWrap.style.zoom = '';
  tableWrap.style.transform = '';
  tableWrap.style.marginBottom = '';
  tableWrap.style.width = '';
  if (scale >= 0.998) return;
  const tableH = tableWrap.scrollHeight;
  tableWrap.style.zoom = String(scale);
  void tableWrap.offsetHeight;
  const scaledH = tableWrap.getBoundingClientRect().height;
  if (scaledH > tableH * scale + 1.5) {
    tableWrap.style.zoom = '';
    tableWrap.style.transform = `scale(${scale})`;
    tableWrap.style.transformOrigin = 'top center';
    tableWrap.style.marginBottom = `${-(tableH * (1 - scale))}px`;
    tableWrap.style.width = `${(100 / scale).toFixed(3)}%`;
  }
}


function scheduleRealisasiLoad() {
  clearTimeout(realisasiLoadTimer);
  realisasiLoadTimer = setTimeout(() => loadRealisasi(false), 320);
}


function setDefaultGajiBulan() {
  const now = new Date();
  const bulan = GAJI_BULAN_LIST[now.getMonth()] || 'januari';
  const sel = document.getElementById('gaji-bulan-select');
  if (sel) sel.value = bulan;
}


function setDefaultKasBulan() {
  const bulan = getCurrentKasBulan();
  const sel = document.getElementById('kas-bulan-select');
  if (sel) sel.value = bulan;
  updateKasBulanDisplay(bulan);
}


function setGajiRealisasiJenisFilter(jenis) {
  gajiRealisasiJenisFilter = jenis === 'pns' || jenis === 'pppk' ? jenis : 'all';
  document.querySelectorAll('.gaji-rek-filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.jenis === gajiRealisasiJenisFilter);
  });
  renderGajiRekeningTable();
}


function setRlsFilterPanelOpen(open) {
  document.querySelector('#page-realisasi .rls-filter-panel')?.classList.toggle('rls-filter-panel-open', open);
}


function setSelectWithFallback(selectId, value) {
  const el = document.getElementById(selectId);
  if (!el) return;
  const v = value || '';
  if (v && !Array.from(el.options).some(o => o.value === v)) {
    const opt = document.createElement('option');
    opt.value = v; opt.textContent = v;
    el.appendChild(opt);
  }
  el.value = v;
}


function sheetRows(namePart) {
    const sn = wb.SheetNames.find(n => String(n).toUpperCase().includes(namePart));
    if (!sn) return [];
    return XLSX.utils.sheet_to_json(wb.Sheets[sn], { header: 1, defval: '' });
  }


function showGajiPage(page, navEl, grup) {
  if (grup) gajiActiveGrup = normalizeGajiGrup(grup);
  document.querySelectorAll('#gaji-app-shell .gaji-page').forEach(p => p.classList.remove('active'));
  document.getElementById('gaji-page-' + page)?.classList.add('active');
  document.querySelectorAll('#gaji-sidebar .kas-nav-link').forEach(a => a.classList.remove('active'));
  if (navEl) navEl.classList.add('active');
  updateGajiTopbarForPage(page);
  const titles = {
    dashboard: 'Dashboard Gaji & Tunjangan ASN',
    matrix: 'Matrix Rekening · ' + gajiMatrixGrupLabel(),
    anggaran: 'Anggaran Gaji',
    realisasi: (GAJI_GRUP_LABELS[gajiActiveGrup] || 'Realisasi') + ' — per Rekening',
    kebutuhan: 'Kebutuhan Anggaran',
    rekap: 'Rekap Realisasi',
  };
  document.getElementById('gaji-topbar-title').textContent = titles[page] || 'Gaji & Tunjangan ASN';
  document.getElementById('gaji-topbar-crumb').textContent = titles[page] || page;
  if (page === 'realisasi') {
    gajiRealisasiJenisFilter = 'all';
    const t = document.getElementById('gaji-realisasi-title');
    if (t) t.textContent = GAJI_GRUP_LABELS[gajiActiveGrup] || gajiActiveGrup;
    loadGajiData();
  } else if (page === 'matrix') {
    syncGajiMatrixTabs();
    loadGajiData();
  } else if (page === 'kebutuhan') {
    initGajiKebutuhanControls();
    loadGajiKebutuhanData();
  } else if (page === 'rekap') {
    renderGajiRekap();
  } else if (page === 'dashboard') {
    renderGajiDashboard();
  } else if (page === 'anggaran') {
    syncGajiAnggaranVersionUI();
  }
  closeMobileSidebar();
}


function showImportAlert(msg, type) {
  const el = document.getElementById('import-alert');
  if (el) {
    el.className = `alert alert-${type} py-2 mb-2`;
    el.innerHTML = msg;
  }
  const preview = document.getElementById('import-preview');
  if (preview) preview.style.display = '';
}


function showImportAnggaranAlert(msg, type) {
  const el = document.getElementById('import-anggaran-alert');
  el.className = `alert alert-${type} py-2 mb-2`;
  el.innerHTML = msg;
  document.getElementById('import-anggaran-preview').style.display = '';
}


function showKasPage(page, navEl) {
  const activeKas = document.querySelector('#kas-app-shell .kas-page.active');
  if (activeKas?.id === 'kas-page-realisasi' && page !== 'realisasi' && typeof renderKasRealisasiTable === 'function') {
    renderKasRealisasiTable();
  }
  if (activeKas?.id === 'kas-page-import' && page !== 'import') {
    kasRakImportData = [];
    const kasFile = document.getElementById('kas-rak-file');
    if (kasFile) kasFile.value = '';
    const kasPreview = document.getElementById('kas-rak-preview');
    if (kasPreview) kasPreview.style.display = 'none';
    const kasAlert = document.getElementById('kas-rak-alert');
    if (kasAlert) kasAlert.innerHTML = '';
  }
  document.querySelectorAll('.kas-page').forEach(p => p.classList.remove('active'));
  document.getElementById('kas-page-' + page)?.classList.add('active');
  document.querySelectorAll('#kas-sidebar .kas-nav-link').forEach(a => a.classList.remove('active'));
  if (navEl) navEl.classList.add('active');
  const titles = { dashboard:'Dashboard Realisasi', import:'Upload RAK APBD', realisasi:'Input Realisasi', laporan:'Laporan Angkas', 'laporan-tahunan':'Laporan Kas Tahunan' };
  document.getElementById('kas-topbar-title').textContent = titles[page] || 'Kas Belanja';
  document.getElementById('kas-topbar-crumb').textContent = titles[page] || page;
  const bulanPicker = document.getElementById('kas-bulan-picker');
  if (bulanPicker) bulanPicker.style.display = page === 'laporan-tahunan' ? 'none' : '';
  if (page === 'laporan') { initKasTglCetak(); renderKasLaporanPreview(); }
  if (page === 'laporan-tahunan') { initKasTahunanPicker(); initKasTahunanTglCetak(); loadKasTahunanData(); }
  if (page === 'dashboard') renderKasFlameChart();
  closeMobileSidebar();
}


function showModalEkspor() {
  if (!canDo('export_transaksi')) { alert('Anda tidak memiliki hak ekspor transaksi.'); return; }
  // Populate kegiatan filter
  const sel = document.getElementById('export-kegiatan');
  sel.innerHTML = '<option value="">— Semua Kegiatan —</option>';
  [...new Set(allTransactions.map(t => t.kegiatan).filter(Boolean))]
    .filter(k => kegiatanForCurrentPortal(k))
    .sort()
    .forEach(k => sel.add(new Option(k.length > 60 ? k.slice(0,60)+'…' : k, k)));
  new bootstrap.Modal(document.getElementById('modalEkspor')).show();
}


function showModalImpor() {
  if (!canDo('import_transaksi')) { alert('Anda tidak memiliki hak impor transaksi.'); return; }
  const fileEl = document.getElementById('import-file');
  if (fileEl) fileEl.value = '';
  const previewEl = document.getElementById('import-preview');
  if (previewEl) previewEl.style.display = 'none';
  const confirmBtn = document.getElementById('btn-confirm-impor');
  if (confirmBtn) confirmBtn.style.display = 'none';
  importData = [];
  new bootstrap.Modal(document.getElementById('modalImpor')).show();
}


function showModalImporAnggaran() {
  if (!canDo('import_anggaran')) { alert('Anda tidak memiliki hak impor anggaran.'); return; }
  importAnggaranData = [];
  document.getElementById('import-anggaran-file').value = '';
  document.getElementById('import-anggaran-preview').style.display = 'none';
  document.getElementById('btn-confirm-impor-anggaran').style.display = 'none';
  updateRakMetaUI();
  bootstrap.Modal.getOrCreateInstance(document.getElementById('modalImporAnggaran')).show();
}


function splitPotonganTotals(items) {
  let ppn = 0, pph = 0, pot = 0;
  (items || []).forEach(item => {
    const nilai = parseFloat(item.nilai) || 0;
    if (item.kategori === 'potongan') { pot += nilai; return; }
    if (isPpnPotonganItem(item)) ppn += nilai;
    else pph += nilai;
  });
  return { ppn, pph, pot, totalPajak: ppn + pph };
}


function sumPotonganByKategori(items, kategori) {
  return items.filter(i => i.kategori === kategori).reduce((s, i) => s + (parseFloat(i.nilai) || 0), 0);
}


function syncGajiMatrixTabs() {
  const grups = getGajiMatrixGrups();
  document.querySelectorAll('#gaji-matrix-grup-tabs .gaji-grup-tab').forEach(btn => {
    btn.classList.toggle('active', grups.includes(normalizeGajiGrup(btn.dataset.grup)));
    btn.setAttribute('aria-pressed', btn.classList.contains('active') ? 'true' : 'false');
  });
  const lbl = document.getElementById('gaji-matrix-grup-label');
  if (lbl) lbl.textContent = gajiMatrixGrupLabel(grups);
}


function syncKwitansiBeforeExport() {
  const source = getKwitansiPrintElement();
  const preview = document.querySelector('#kwitansi-preview .kw-a4-sheet');
  if (source) fitKwitansiSheet(source);
  if (preview) fitKwitansiSheet(preview);
  return source;
}


function syncLegacyTaxFieldsFromItems(items) {
  const pajakItems = items.filter(i => i.kategori === 'pajak');
  const potItems = items.filter(i => i.kategori === 'potongan');
  return {
    jenis_pajak: pajakItems.map(i => i.jenis).filter(Boolean).join('; '),
    jenis_potongan: potItems.map(i => i.jenis).filter(Boolean).join('; '),
    pajak: sumPotonganByKategori(items, 'pajak'),
    nilai_potongan: sumPotonganByKategori(items, 'potongan'),
  };
}


function syncRealisasiPageHead(data) {
  const portal = PORTAL_APPS[selectedPortalApp]?.label || data?.portal_label || 'SIPKEU';
  const title = document.getElementById('rls-page-title');
  const sub = document.getElementById('rls-page-sub');
  if (title) title.textContent = 'Dashboard Realisasi Anggaran';
  if (sub) sub.textContent = `Filter: Sub Kegiatan · Kode Rekening · PPTK · Periode · ${portal}`;
  document.querySelectorAll('.rls-th-sort').forEach(th => {
    th.classList.toggle('active', th.getAttribute('data-sort') === realisasiSort);
  });
}


function syncRlsComboInputs() {
  document.querySelectorAll('.rls-combo').forEach(wrap => {
    const sel = document.getElementById(wrap.getAttribute('data-target'));
    const input = wrap.querySelector('.rls-combo-input');
    if (sel && input) input.value = sel.selectedOptions[0]?.textContent || '';
  });
}


function syncTaxFieldVisibility() {
  const items = collectPotonganFromForm();
  const hasPajak = items.some(i => i.kategori === 'pajak' && (i.jenis || i.nilai));
  ['row-ntpn', 'row-ntb'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = hasPajak ? '' : 'none';
  });
  if (!hasPajak) {
    ['f-ntpn', 'f-ntb'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.value = '';
    });
  }
}


function taxArticleLabel(item) {
  const id = resolveCatalogIdFromItem(item);
  const c = getCatalogItem(id);
  let g = c?.group || '';
  if (!g || g === 'Input Manual' || g === 'Potongan Lainnya') {
    g = String(item?.jenis || '').split('—')[0].trim();
  }
  return g.replace(/\s*\(Final\)\s*/i, '').trim();
}


function toggleGajiMatrixGrup(grup, btnEl) {
  grup = normalizeGajiGrup(grup);
  const activeCount = document.querySelectorAll('#gaji-matrix-grup-tabs .gaji-grup-tab.active').length;
  if (btnEl.classList.contains('active') && activeCount <= 1) return;
  btnEl.classList.toggle('active');
  syncGajiMatrixTabs();
  const topTitle = document.getElementById('gaji-topbar-title');
  if (topTitle && document.getElementById('gaji-page-matrix')?.classList.contains('active')) {
    topTitle.textContent = 'Matrix Rekening · ' + gajiMatrixGrupLabel();
  }
  loadGajiData();
}


function toggleKasBulanMenu(e) {
  e?.stopPropagation();
  initKasBulanPicker();
  document.getElementById('kas-bulan-menu')?.classList.toggle('open');
}


function toggleSelectAllTrx(checked) {
  const data = getFilteredTransactions();
  data.forEach(t => {
    if (!isAdmin() && !operatorMayEditTrx(t)) return;
    if (checked) selectedTrxIds.add(t.id); else selectedTrxIds.delete(t.id);
  });
  document.querySelectorAll('.trx-row-check').forEach(cb => {
    if (cb.disabled) return;
    cb.checked = checked;
    cb.closest('tr')?.classList.toggle('table-active', checked);
  });
  updateTrxSelectionUI();
}


function toggleSelectTrx(id, checked) {
  if (checked) selectedTrxIds.add(id);
  else selectedTrxIds.delete(id);
  const row = document.querySelector(`.trx-row-check[value="${id}"]`)?.closest('tr');
  if (row) row.classList.toggle('table-active', checked);
  updateTrxSelectionUI();
}


function trxActionButtons(t) {
  let html = '';
  if (isAdmin() && trxEffectiveStatus(t) === 'pending') {
    html += `<button class="btn btn-sm btn-success" title="Setujui" onclick="reviewTransaction(${t.id}, 'approve')"><i class="bi bi-check-lg"></i></button> `;
    html += `<button class="btn btn-sm btn-outline-danger" title="Tolak" onclick="reviewTransaction(${t.id}, 'reject')"><i class="bi bi-x-lg"></i></button> `;
  }
  if (canDo('cetak_kwitansi') && trxIsApproved(t)) html += `<button class="btn btn-sm btn-outline-success" title="Cetak Kwitansi" onclick="cetakKwitansi(${t.id})"><i class="bi bi-printer"></i></button> `;
  if (canDo('cetak_np2d') && trxIsApproved(t)) html += `<button class="btn btn-sm btn-outline-info" title="Cetak NP2D" onclick="cetakNP2D(${t.id})"><i class="bi bi-bank"></i></button> `;
  if (canDo('edit_transaksi') && operatorMayEditTrx(t)) html += `<button class="btn btn-sm btn-outline-warning" title="Edit" onclick="editTrx(${t.id})"><i class="bi bi-pencil"></i></button> `;
  if (canDo('delete_transaksi') && operatorMayEditTrx(t)) html += `<button class="btn btn-sm btn-outline-danger" title="Hapus" onclick="confirmHapus(${t.id})"><i class="bi bi-trash"></i></button>`;
  return html || '<span class="text-muted" style="font-size:11px">—</span>';
}


function trxJenisPotonganLabel(t) {
  const pajakLbl = formatPotonganSummary(t, 'pajak');
  const potLbl = formatPotonganSummary(t, 'potongan');
  const parts = [];
  if (pajakLbl && pajakLbl !== '—') parts.push(pajakLbl);
  if (potLbl && potLbl !== '—') parts.push(potLbl);
  if (parts.length) return parts.join(' · ');
  const legacy = [t.jenis_pajak, t.jenis_potongan].filter(Boolean).map(s => String(s).trim()).filter(Boolean);
  return legacy.length ? legacy.join(' · ') : '—';
}


function trxMatchesRegisterPeriod(t, rangeStart, rangeEnd) {
  const tanggal = normalizeTrxDateKey(t.tanggal);
  if (!rangeStart && !rangeEnd) return true;
  if (!tanggal) return false;
  if (rangeStart && tanggal < rangeStart) return false;
  if (rangeEnd && tanggal > rangeEnd) return false;
  return true;
}


function trxNetto(t) {
  const items = getPotonganItemsFromTransaction(t);
  if (items.length) return calcNettoFromPotongan(t.nilai || 0, items);
  return Math.max(0, (t.nilai || 0) - trxPotonganTotal(t));
}


function trxPenerimaNama(t) {
  return String(t?.penerima ?? '').trim();
}


function trxPotonganTotal(t) {
  return (t.pajak || 0) + (t.nilai_potongan || 0);
}


async function unlockGajiRealisasiBulan() {
  const bulan = getGajiBulan();
  try {
    const res = await apiFetch(API + '/gaji-tunjangan/realisasi/unlock', {
      method: 'POST',
      body: JSON.stringify({ grup: gajiActiveGrup, bulan }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal unlock');
    gajiUnlockBulan = bulan;
    await loadGajiData();
    alert(data.message || 'Mode perbaiki aktif — silakan edit lalu simpan');
  } catch (err) {
    alert(err.message || 'Gagal unlock');
  }
}


async function unlockKasRealisasi() {
  if (!isKasRealisasiLocked()) return;
  const bulan = getKasBulan();
  try {
    const res = await apiFetch(API + '/kas-belanja/realisasi/unlock', {
      method: 'POST',
      body: JSON.stringify({ bulan }),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Gagal membuka kunci');
    kasStateCache.realisasi_locked = false;
    renderKasRealisasiTable();
  } catch (err) {
    alert(err.message || 'Gagal mengaktifkan mode perbaiki');
  }
}


function updateGajiRealisasiDesc() {
  const el = document.getElementById('gaji-realisasi-desc');
  if (!el) return;
  const g = gajiActiveGrup;
  const filterHint = gajiRealisasiJenisFilter === 'pns'
    ? ' — menampilkan rekening <strong>PNS</strong>'
    : gajiRealisasiJenisFilter === 'pppk'
      ? ' — menampilkan rekening <strong>PPPK</strong>'
      : '';
  if (g === 'tpg' || g === 'tamsil') {
    el.innerHTML = 'Tunjangan + <strong>Iuran Jaminan Kesehatan</strong> per jenis pegawai — jumlah pegawai di <strong>bar atas</strong>, input <strong>realisasi</strong> per rekening' + filterHint;
  } else {
    el.innerHTML = 'Input <strong>realisasi</strong> per kode rekening — jumlah pegawai PNS/PPPK di <strong>bar atas</strong>' + filterHint;
  }
}


function updateGajiTopbarForPage(page) {
  const pegStrip = document.getElementById('gaji-pegawai-strip');
  if (pegStrip) pegStrip.classList.toggle('is-hidden', page !== 'realisasi');
  const topbar = document.querySelector('#gaji-app-shell .gaji-topbar-wrap');
  if (topbar) topbar.classList.toggle('is-hidden', page === 'kebutuhan' || page === 'anggaran');
  const shell = document.getElementById('gaji-app-shell');
  shell?.classList.toggle('gaji-page-kebutuhan-active', page === 'kebutuhan');
  shell?.classList.toggle('gaji-page-anggaran-active', page === 'anggaran');
}


function updateKasBulanDisplay(bulan) {
  const el = document.getElementById('kas-bulan-display');
  if (!el) return;
  el.textContent = KAS_BULAN_NAMA[bulan] || bulan;
  el.className = 'val kas-bulan-c-' + bulan;
}


function updatePendingNavBadge() {
  const pending = getPendingTransactions().length;
  const nav = document.getElementById('nav-transaksi');
  const badge = document.getElementById('nav-pending-badge');
  if (badge) badge.textContent = pending;
  nav?.classList.toggle('has-pending', isAdmin() && pending > 0);
}


function updatePotonganSummaryDisplay() {
  const items = collectPotonganFromForm();
  const { ppn, pph, pot, totalPajak } = splitPotonganTotals(items);
  const dpp = parseFloat(document.getElementById('f-nilai')?.value) || 0;
  const elP = document.getElementById('f-total-pajak');
  const elPot = document.getElementById('f-total-potongan');
  const elNet = document.getElementById('f-total-netto');
  if (elP) elP.textContent = formatRupiah(totalPajak);
  if (elPot) elPot.textContent = formatRupiah(pot);
  if (elNet) elNet.textContent = formatRupiah(calcNettoFromPotongan(dpp, items));
}


function updateTrxSelectionUI() {
  const count = selectedTrxIds.size;
  const countEl = document.getElementById('trx-selected-count');
  if (countEl) countEl.textContent = count;
  const btn = document.getElementById('btn-hapus-terpilih');
  if (btn) btn.disabled = count === 0;
  const data = getFilteredTransactions();
  const all = document.getElementById('trx-check-all');
  if (all) {
    const total = data.length;
    const selectedInData = data.filter(t => selectedTrxIds.has(t.id)).length;
    all.checked = total > 0 && selectedInData === total;
    all.indeterminate = selectedInData > 0 && selectedInData < total;
  }
}


function verifyKasTahunanMonthlySumClient() {
  const monthly = kasTahunanStateCache.monthly_reports;
  if (!monthly?.length || !kasTahunanReportCache.length) return true;
  const eps = 0.02;
  for (const row of kasTahunanReportCache) {
    if (!row.kode && row.uraian !== 'TOTAL BELANJA') continue;
    let sumAng = 0, sumReal = 0;
    monthly.forEach(snap => {
      const mRow = row.uraian === 'TOTAL BELANJA'
        ? (snap.report || []).find(r => r.uraian === 'TOTAL BELANJA')
        : (snap.report || []).find(r => r.kode === row.kode);
      if (mRow) {
        sumAng += +(mRow.anggaran_kas || 0);
        sumReal += +(mRow.realisasi || 0);
      }
    });
    if (Math.abs((row.anggaran_kas || 0) - sumAng) > eps || Math.abs((row.realisasi || 0) - sumReal) > eps) {
      return false;
    }
  }
  return true;
}


/* ── Lab: Analisis Akun + Aksi Cepat ── */
function belanjaAcctStatus(pct, sisa) {
  if (sisa < 0 || pct > 100.5) return 'lebih';
  if (pct >= 75) return 'kuat';
  if (pct >= 40) return 'jalan';
  return 'lambat';
}

function belanjaAcctStatusLabel(st) {
  return ({ kuat: 'Serapan kuat', jalan: 'Berjalan', lambat: 'Lambat', lebih: 'Melebihi pagu' })[st] || st;
}

function belanjaAcctCategory(kode) {
  const k = String(kode || '');
  if (k.startsWith('5.1.01')) return 'Belanja Pegawai';
  if (k.startsWith('5.1.02')) return 'Belanja Barang & Jasa';
  if (k.startsWith('5.2')) return 'Belanja Modal';
  if (k.startsWith('5.1')) return 'Belanja Operasi';
  if (k.startsWith('5')) return 'Belanja Lainnya';
  return 'Lainnya';
}

function buildBelanjaAccountStats(txList) {
  const byKode = new Map();
  const rak = (appSettings && Array.isArray(appSettings.rak)) ? appSettings.rak : [];
  rak.forEach(r => {
    const kode = String(r.kode_rekening || '').trim();
    if (!kode) return;
    const cur = byKode.get(kode) || { kode, uraian: '', pagu: 0, realisasi: 0, count: 0 };
    cur.pagu += Number(r.anggaran) || 0;
    if (!cur.uraian && r.pekerjaan) cur.uraian = String(r.pekerjaan);
    byKode.set(kode, cur);
  });

  const src = (txList && txList.length)
    ? txList
    : ((allTransactions && allTransactions.length) ? allTransactions : (dashRecentTxCache || []));
  src.forEach(t => {
    if (!trxIsApproved(t)) return;
    const kode = String(t.kode_rekening || '').trim() || 'TANPA-KODE';
    const cur = byKode.get(kode) || { kode, uraian: '', pagu: 0, realisasi: 0, count: 0 };
    cur.realisasi += Number(t.nilai) || 0;
    cur.count += 1;
    if (!cur.uraian) cur.uraian = String(t.uraian || t.pekerjaan || t.kegiatan || '');
    byKode.set(kode, cur);
  });

  const accounts = [...byKode.values()].map(a => {
    const sisa = a.pagu - a.realisasi;
    const pct = a.pagu > 0 ? (a.realisasi / a.pagu) * 100 : (a.realisasi > 0 ? 100 : 0);
    const status = belanjaAcctStatus(pct, sisa);
    return {
      ...a,
      sisa,
      pct,
      status,
      category: belanjaAcctCategory(a.kode),
      uraian: a.uraian || a.kode,
    };
  }).sort((a, b) => b.realisasi - a.realisasi);

  const totalPagu = accounts.reduce((s, a) => s + a.pagu, 0);
  const totalReal = accounts.reduce((s, a) => s + a.realisasi, 0);
  const cats = {};
  accounts.forEach(a => {
    const c = cats[a.category] || { name: a.category, pagu: 0, realisasi: 0, count: 0 };
    c.pagu += a.pagu;
    c.realisasi += a.realisasi;
    c.count += 1;
    cats[a.category] = c;
  });
  const categories = Object.values(cats).map(c => ({
    ...c,
    pct: c.pagu > 0 ? (c.realisasi / c.pagu) * 100 : 0,
    sisa: c.pagu - c.realisasi,
  })).sort((a, b) => b.realisasi - a.realisasi);

  return {
    accounts,
    categories,
    totalPagu,
    totalReal,
    totalSisa: totalPagu - totalReal,
    totalPct: totalPagu > 0 ? (totalReal / totalPagu) * 100 : 0,
  };
}

function onDashAcctFilterChange() {
  const v = parseInt(document.getElementById('dash-acct-filter')?.value || '5', 10);
  dashAcctFilterLimit = Number.isFinite(v) ? v : 5;
  if (dashAcctCache) renderDashAccountSection(dashAcctCache);
}

function renderDashAccountSection(stats) {
  dashAcctCache = stats || dashAcctCache || buildBelanjaAccountStats();
  const s = dashAcctCache;
  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setTxt('ax-kpi-pagu', shortRp(s.totalPagu));
  setTxt('ax-kpi-real', shortRp(s.totalReal));
  setTxt('ax-kpi-sisa', shortRp(Math.max(0, s.totalSisa)));
  setTxt('ax-kpi-pct', s.totalPagu ? (s.totalPct.toFixed(1).replace('.', ',') + '%') : '—');
  setTxt('ax-kpi-pagu-sub', `${s.accounts.length} kode rekening`);
  setTxt('ax-kpi-real-sub', 'Transaksi disetujui');
  setTxt('ax-kpi-sisa-sub', s.totalSisa < 0 ? 'Over pagu' : 'Belum terserap');
  setTxt('ax-kpi-pct-sub', s.totalPct >= 75 ? 'Di atas target 75%' : 'Target minimal 75%');
  setTxt('ax-acct-count', `${s.accounts.length} akun`);
  setTxt('donut-pct-val', s.totalPagu ? (s.totalPct.toFixed(1).replace('.', ',') + '%') : '—');
  setTxt('donut-real-val', shortRp(s.totalReal));
  setTxt('donut-pagu-val', s.totalPagu ? ('dari ' + shortRp(s.totalPagu)) : '');

  const catHost = document.getElementById('ax-cat-grid');
  if (catHost) {
    const tones = ['ax-cat-tone-cyan','ax-cat-tone-blue','ax-cat-tone-lime','ax-cat-tone-amber'];
    catHost.innerHTML = s.categories.length ? s.categories.map((c, i) => `
      <div class="ax-cat ${tones[i % tones.length]}">
        <div class="ax-cat-top"><span class="ax-cat-name">${escHtml(c.name)}</span><span class="ax-cat-pct">${c.pct.toFixed(1).replace('.', ',')}%</span></div>
        <div class="ax-cat-bar"><i style="width:${Math.min(100, Math.max(0, c.pct)).toFixed(0)}%"></i></div>
        <div class="ax-cat-meta"><span>Pagu <strong>${shortRp(c.pagu)}</strong></span><span>Real <strong>${shortRp(c.realisasi)}</strong></span></div>
      </div>`).join('') : '<div class="text-muted small p-2">Belum ada data akun. Impor RAK dan/atau setujui transaksi.</div>';
  }

  const limit = dashAcctFilterLimit > 0 ? dashAcctFilterLimit : s.accounts.length;
  const top = s.accounts.slice(0, limit);
  const palette = ['#00E5FF', '#3B82F6', '#A855F7', '#22C55E', '#F59E0B', '#EF4444', '#06B6D4', '#8B5CF6'];
  const bars = document.getElementById('dash-acct-bars');
  if (bars) {
    const maxReal = Math.max(1, ...top.map(a => a.realisasi));
    bars.innerHTML = top.length ? top.map((a, i) => `
      <div class="midnight-acct-row">
        <span class="lab" title="${escHtml(a.uraian)}">${escHtml(a.kode)}</span>
        <span class="val">${shortRp(a.realisasi)}</span>
        <div class="midnight-acct-track"><i style="width:${(a.realisasi / maxReal * 100).toFixed(0)}%"></i></div>
      </div>`).join('') : '<div class="text-muted small">Tidak ada realisasi akun</div>';
  }

  const canvas = document.getElementById('chartDoughnut');
  if (canvas && typeof Chart !== 'undefined') {
    if (chartDoughnut) { try { chartDoughnut.destroy(); } catch (_) {} chartDoughnut = null; }
    const donutData = top.length ? top : [{ uraian: 'Kosong', realisasi: 1 }];
    chartDoughnut = new Chart(canvas, {
      type: 'doughnut',
      data: {
        labels: donutData.map(a => a.kode || a.uraian),
        datasets: [{
          data: donutData.map(a => a.realisasi || 0),
          backgroundColor: donutData.map((_, i) => palette[i % palette.length]),
          borderWidth: 2,
          borderColor: 'rgba(15,22,41,.85)',
          hoverOffset: 6,
        }],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '72%',
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => ' ' + formatRupiah(ctx.parsed) } },
        },
      },
    });
  }

  const insights = document.getElementById('ax-insight-list');
  if (insights) {
    const items = [];
    if (!s.accounts.length) {
      items.push({ title: 'Belum ada data', body: 'Impor RAK (menu RAK) dan pastikan ada transaksi disetujui.', tone: 'tone-warn', icon: 'bi-exclamation-triangle' });
    } else {
      const topA = s.accounts[0];
      items.push({ title: 'Kontributor terbesar', body: `${topA.kode} — ${shortRp(topA.realisasi)} (${topA.pct.toFixed(1).replace('.', ',')}% pagu akun).` });
      const slow = s.accounts.filter(a => a.status === 'lambat' && a.pagu > 0).slice(0, 3);
      if (slow.length) items.push({ title: 'Perlu dorongan', body: slow.map(a => a.kode).join(', ') + ' masih di bawah 40% serapan.' });
      const over = s.accounts.filter(a => a.status === 'lebih');
      if (over.length) items.push({ title: 'Over pagu', body: `${over.length} akun melebihi pagu — cek realisasi vs RAK.` });
      items.push({ title: 'Serapan portal', body: s.totalPagu ? `${s.totalPct.toFixed(1).replace('.', ',')}% dari pagu ${shortRp(s.totalPagu)}.` : 'Pagu RAK belum tersedia.' });
    }
    insights.innerHTML = items.map(it => `
      <div class="ax-insight ${it.tone || ''}">
        <div class="ax-insight-ico"><i class="bi ${it.icon || 'bi-lightbulb'}"></i></div>
        <div><strong>${escHtml(it.title)}</strong><span>${escHtml(it.body)}</span></div>
      </div>`).join('');
  }

  const lead = document.getElementById('ax-lead-grid');
  if (lead) {
    const best = s.accounts.filter(a => a.pagu > 0).slice().sort((a, b) => b.pct - a.pct).slice(0, 3);
    const worst = s.accounts.filter(a => a.pagu > 0).slice().sort((a, b) => a.pct - b.pct).slice(0, 3);
    const block = (title, rows, low) => `
      <div class="ax-lead-col">
        <h6>${title}</h6>
        ${rows.length ? rows.map(a => `
          <div class="ax-lead-item${low ? ' is-low' : ''}">
            <span class="lab" title="${escHtml(a.uraian)}">${escHtml(a.kode)}</span>
            <span class="val">${a.pct.toFixed(1).replace('.', ',')}%</span>
          </div>`).join('') : '<div class="small text-muted">—</div>'}
      </div>`;
    lead.innerHTML = block('Tertinggi', best, false) + block('Tertinggal', worst, true);
  }

  renderAnalisisTable();
}

function renderAnalisisTable() {
  const tbody = document.getElementById('ax-table-body');
  if (!tbody) return;
  const stats = dashAcctCache || buildBelanjaAccountStats();
  dashAcctCache = stats;
  const q = (document.getElementById('ax-table-q')?.value || '').trim().toLowerCase();
  const st = document.getElementById('ax-table-status')?.value || 'all';
  const sort = document.getElementById('ax-table-sort')?.value || 'real-desc';
  let rows = stats.accounts.slice();
  if (st !== 'all') rows = rows.filter(a => a.status === st);
  if (q) {
    rows = rows.filter(a => `${a.kode} ${a.uraian} ${a.category}`.toLowerCase().includes(q));
  }
  rows.sort((a, b) => {
    if (sort === 'real-asc') return a.realisasi - b.realisasi;
    if (sort === 'pct-desc') return b.pct - a.pct;
    if (sort === 'pct-asc') return a.pct - b.pct;
    if (sort === 'sisa-desc') return b.sisa - a.sisa;
    if (sort === 'kode') return String(a.kode).localeCompare(String(b.kode));
    return b.realisasi - a.realisasi;
  });
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted py-4">Tidak ada akun untuk filter ini.</td></tr>';
    return;
  }
  tbody.innerHTML = rows.map((a, i) => {
    const pctW = Math.min(100, Math.max(0, a.pct));
    return `<tr>
      <td>${i + 1}</td>
      <td><span class="ax-code">${escHtml(a.kode)}</span></td>
      <td style="max-width:240px" title="${escHtml(a.uraian)}">${escHtml(a.uraian)}</td>
      <td class="text-end">${formatRupiah(a.pagu)}</td>
      <td class="text-end">${formatRupiah(a.realisasi)}</td>
      <td class="text-end">${formatRupiah(a.sisa)}</td>
      <td>
        <div class="ax-mini-bar"><i style="width:${pctW.toFixed(0)}%"></i></div>
        <small>${a.pct.toFixed(1).replace('.', ',')}%</small>
      </td>
      <td><span class="ax-status ${a.status}">${escHtml(belanjaAcctStatusLabel(a.status))}</span></td>
    </tr>`;
  }).join('');
}

function refreshAnalisisPage(force) {
  const needDash = force || !pageIsFresh('dashboard');
  const needTx = !(allTransactions && allTransactions.length);
  const needSettings = force || !(appSettings?.rak && appSettings.rak.length);
  Promise.all([
    needDash ? loadDashboard().then(() => touchPage('dashboard')).catch((e) => console.error('analisis dash:', e)) : Promise.resolve(),
    needTx ? fetchAllTransactions(!!force).then(tx => { allTransactions = tx || []; }).catch((e) => console.error('analisis tx:', e)) : Promise.resolve(),
    needSettings ? loadSettings(!!force).catch((e) => console.warn('analisis settings:', e)) : Promise.resolve(),
  ]).finally(() => {
    try {
      dashAcctCache = buildBelanjaAccountStats(allTransactions);
      renderDashAccountSection(dashAcctCache);
      resizeDashMovedCharts();
    } catch (err) {
      console.error('refreshAnalisisPage:', err);
      const tbody = document.getElementById('ax-table-body');
      if (tbody) tbody.innerHTML = `<tr><td colspan="8" class="text-center text-danger py-4">Gagal memuat analisis: ${escHtml(err.message || err)}</td></tr>`;
    }
  });
}

function openDashActionModal(type) {
  const modal = document.getElementById('dash-action-modal');
  const body = document.getElementById('dash-action-body');
  const title = document.getElementById('dash-action-title');
  const icon = document.getElementById('dash-action-icon');
  const foot = document.getElementById('dash-action-foot');
  if (!modal || !body) return;

  if (type === 'rak') {
    closeDashActionModal();
    showModalImporAnggaran();
    return;
  }

  const configs = {
    upload: {
      title: 'Upload Dokumen SPJ / SP2D',
      icon: 'bi-cloud-upload',
      html: `
        <p class="small text-muted mb-3">Unggah bukti pendukung atau impor data. Untuk anggaran RAK gunakan pintasan di bawah.</p>
        <div class="d-grid gap-2">
          <button type="button" class="btn btn-outline-primary" onclick="closeDashActionModal();showModalImpor();"><i class="bi bi-file-earmark-arrow-up me-1"></i>Impor Transaksi (Excel)</button>
          <button type="button" class="btn btn-outline-info" onclick="closeDashActionModal();showModalImporAnggaran();"><i class="bi bi-calendar2-range me-1"></i>Impor / Kelola RAK</button>
          <button type="button" class="btn btn-outline-secondary" onclick="closeDashActionModal();showPage('transaksi',document.getElementById('nav-transaksi'));"><i class="bi bi-plus-lg me-1"></i>Input Transaksi Manual</button>
        </div>`,
      foot: 'Format: XLSX / data portal aktif',
    },
    print: {
      title: 'Cetak / Ekspor Laporan',
      icon: 'bi-printer',
      html: `
        <p class="small text-muted mb-3">Pilih dokumen resmi dari data tersimpan pada portal ini.</p>
        <div class="d-grid gap-2">
          <button type="button" class="btn btn-info" onclick="closeDashActionModal();showPage('realisasi',document.getElementById('nav-realisasi'));"><i class="bi bi-graph-up-arrow me-1"></i>Buka Realisasi (LRA)</button>
          <button type="button" class="btn btn-outline-success" onclick="closeDashActionModal();showPage('register',document.getElementById('nav-register'));"><i class="bi bi-journal-text me-1"></i>Register Pengeluaran</button>
          <button type="button" class="btn btn-outline-danger" id="dash-action-lra-pdf" onclick="closeDashActionModal();downloadDashLraPdf(document.getElementById('btn-dash-lra-pdf'));"><i class="bi bi-file-earmark-pdf me-1"></i>Unduh PDF LRA</button>
        </div>`,
      foot: 'PDF memakai data realisasi portal aktif',
    },
  };
  const cfg = configs[type] || configs.upload;
  if (title) title.textContent = cfg.title;
  if (icon) icon.className = 'bi ' + cfg.icon + ' text-info';
  body.innerHTML = cfg.html;
  if (foot) foot.textContent = cfg.foot || '';
  modal.classList.add('open');
  modal.style.display = 'flex';
}

function closeDashActionModal() {
  const modal = document.getElementById('dash-action-modal');
  if (!modal) return;
  modal.classList.remove('open');
  modal.style.display = '';
}


/* ── App boot: session restore + portal home init ── */
window.addEventListener('DOMContentLoaded', () => {
  try { if (typeof initPwdToggleButtons === 'function') initPwdToggleButtons(); } catch (_) {}
  try { if (typeof initManualNumericInputUX === 'function') initManualNumericInputUX(); } catch (_) {}
  try { if (typeof initSettingsNav === 'function') initSettingsNav(); } catch (_) {}
  try { if (typeof initPortalUiModeSystem === 'function') initPortalUiModeSystem(); } catch (_) {}
  try { if (typeof initMobileSidebarUx === 'function') initMobileSidebarUx(); } catch (_) {}
  try { if (typeof resetAllShells === 'function') resetAllShells(); } catch (_) {}
  try { if (typeof setFxLayerActive === 'function') setFxLayerActive(true); } catch (_) {}

  const bootWatchdog = setTimeout(() => {
    try {
      const portal = document.getElementById('portal-screen');
      const login = document.getElementById('login-screen');
      const app = document.getElementById('app-shell');
      const stuck =
        (!portal || portal.classList.contains('hidden')) &&
        (!login || login.classList.contains('hidden')) &&
        (!app || app.classList.contains('hidden') || app.style.display === 'none');
      if (stuck && typeof showPortal === 'function') {
        console.warn('[sipkeu] boot watchdog → showPortal()');
        showPortal();
      }
    } catch (_) {}
  }, 12000);

  if (typeof loadPortalStatus === 'function') {
    loadPortalStatus().catch(() => {});
  }
  if (typeof schedulePortalFx === 'function') schedulePortalFx();

  const restore =
    typeof tryRestoreSession === 'function'
      ? tryRestoreSession()
      : Promise.reject(new Error('no tryRestoreSession'));

  restore
    .catch(() => {
      if (typeof showPortal === 'function') showPortal();
    })
    .finally(() => {
      clearTimeout(bootWatchdog);
      if (typeof schedulePortalFx === 'function') schedulePortalFx();
      try {
        const portal = document.getElementById('portal-screen');
        if (portal && !portal.classList.contains('hidden')) {
          document.body.classList.add('fx-portal-home', 'portal-video-mode');
          if (typeof setPortalHomeFx === 'function') setPortalHomeFx(true);
          if (typeof ensurePortalModulesVisible === 'function') ensurePortalModulesVisible();
        }
      } catch (_) {}
    });
});
window.addEventListener('load', () => {
  if (typeof schedulePortalFx === 'function') schedulePortalFx();
});

(function ensurePortalHomeLayoutBoot() {
  function apply() {
    try {
      const portal = document.getElementById('portal-screen');
      if (portal && !portal.classList.contains('hidden')) {
        document.body.classList.add('fx-portal-home', 'portal-video-mode');
        if (typeof setPortalHomeFx === 'function') setPortalHomeFx(true);
      }
    } catch (_) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', apply);
  else apply();
  window.addEventListener('load', apply);
})();

