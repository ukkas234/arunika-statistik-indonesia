// ARUNIKA — data layer.
// Every figure below is a published official figure (BPS unless noted),
// with its reference year. Nothing here is estimated or invented.
// Sources are listed in full in SOURCES and on the Metodologi page.

export const META = {
  country: "Indonesia",
  siteName: "ARUNIKA",
  tagline: "Indonesia dalam angka",
  updated: "26 November 2026",
  currency: "IDR",
};

// Headline indicators shown on the home page and the Data explorer.
export const INDICATORS = [
  {
    id: "penduduk",
    name: "Jumlah penduduk",
    value: 284.67,
    unit: "juta jiwa",
    year: 2025,
    change: "+1,08% per tahun",
    changeNote: "laju 2020–2025",
    group: "Penduduk",
    source: "BPS, SUPAS 2025",
    blurb: "Satu dari setiap empat penduduk dunia yang tinggal di Asia Tenggara tinggal di Indonesia.",
  },
  {
    id: "pdb",
    name: "PDB harga berlaku",
    value: 23821.1,
    unit: "Rp triliun",
    year: 2025,
    change: "+5,11% (yoy)",
    changeNote: "pertumbuhan ekonomi 2025",
    group: "Ekonomi",
    source: "BPS, rilis PDB 5 Feb 2026",
    blurb: "Nilai seluruh barang dan jasa yang dihasilkan Indonesia dalam setahun.",
  },
  {
    id: "pdb-kapita",
    name: "PDB per kapita",
    value: 83.7,
    unit: "Rp juta",
    year: 2025,
    change: "US$ 5.083,4",
    changeNote: "setara dolar AS",
    group: "Ekonomi",
    source: "BPS, rilis PDB 5 Feb 2026",
    blurb: "Rata-rata output ekonomi per orang — naik dari Rp78,6 juta pada 2024.",
  },
  {
    id: "kemiskinan",
    name: "Tingkat kemiskinan",
    value: 8.47,
    unit: "% penduduk",
    year: 2025,
    change: "23,85 juta orang",
    changeNote: "Maret 2025, terendah sepanjang sejarah",
    group: "Sosial",
    source: "BPS, Susenas Maret 2025",
    blurb: "Turun dari 9,03% pada Maret 2024 dan 8,57% pada September 2024.",
  },
  {
    id: "tpt",
    name: "Tingkat pengangguran terbuka",
    value: 4.76,
    unit: "% angkatan kerja",
    year: 2025,
    change: "terendah sejak 1998",
    changeNote: "Februari 2025",
    group: "Sosial",
    source: "BPS, Sakernas Feb 2025",
    blurb: "Turun dari 4,82% pada Februari 2024; 59,40% pekerja berada di sektor informal.",
  },
  {
    id: "ipm",
    name: "Indeks Pembangunan Manusia",
    value: 75.9,
    unit: "poin (0–100)",
    year: 2025,
    change: "+0,88 poin",
    changeNote: "dari 75,02 pada 2024",
    group: "Sosial",
    source: "BPS, IPM 2025",
    blurb: "Kesehatan, pendidikan, dan standar hidup layak — naik setiap tahun sejak 2020.",
  },
  {
    id: "inflasi",
    name: "Inflasi tahunan (yoy)",
    value: 1.57,
    unit: "%",
    year: 2024,
    change: "Desember 2024",
    changeNote: "Mei 2025: 1,60% yoy",
    group: "Ekonomi",
    source: "BPS, Berita Resmi Statistik",
    blurb: "Kenaikan harga-harga setahun penuh — di bawah sasaran Bank Indonesia.",
  },
  {
    id: "tfr",
    name: "Angka kelahiran total (TFR)",
    value: 2.13,
    unit: "anak per perempuan",
    year: 2025,
    change: "mendekati 2,1",
    changeNote: "angka pengganti (replacement level)",
    group: "Penduduk",
    source: "BPS, SUPAS 2025",
    blurb: "Keluarga Indonesia kini rata-rata punya dua anak — perlambatan alami sudah dekat.",
  },
];

// Annual series. Values are the published BPS figures for the stated year.
export const SERIES = {
  growth: {
    title: "Pertumbuhan ekonomi (PDB, % yoy)",
    unit: "%",
    source: "BPS, PDB tahunan",
    note: "2020: kontraksi pandemi. 2021–2025: pemulihan di atas 5% kecuali 2021.",
    points: [
      [2015, 4.88], [2016, 5.02], [2017, 5.07], [2018, 5.17], [2019, 5.02],
      [2020, -2.07], [2021, 3.7], [2022, 5.31], [2023, 5.05], [2024, 5.03], [2025, 5.11],
    ],
  },
  population: {
    title: "Jumlah penduduk (juta jiwa)",
    unit: "juta",
    source: "BPS, Sensus Penduduk & SUPAS",
    note: "SP2010, SUPAS 2015, SP2020, SUPAS 2025.",
    points: [[2010, 237.64], [2015, 255.18], [2020, 270.2], [2025, 284.67]],
  },
  poverty: {
    title: "Tingkat kemiskinan (% penduduk)",
    unit: "%",
    source: "BPS, Susenas",
    note: "September tiap tahun, kecuali Maret 2025.",
    points: [
      [2010, 13.33], [2015, 11.22], [2019, 9.41], [2020, 9.78], [2021, 10.14],
      [2022, 9.54], [2023, 9.36], [2024, 9.03], [2025, 8.47],
    ],
  },
  hdi: {
    title: "Indeks Pembangunan Manusia (poin)",
    unit: "poin",
    source: "BPS, IPM",
    note: "Status pembangunan manusia: tinggi sejak 2016.",
    points: [
      [2020, 72.81], [2021, 73.16], [2022, 73.77],
      [2023, 74.39], [2024, 75.02], [2025, 75.9],
    ],
  },
};

// Demographic structure from SUPAS 2025.
export const DEMOGRAPHICS = [
  { label: "Tinggal di Pulau Jawa", value: 56, unit: "% penduduk", note: "lebih dari separuh penduduk di satu pulau" },
  { label: "Generasi Z (terbesar)", value: 24.93, unit: "% penduduk", note: "kohor terbesar, disusul Milenial" },
  { label: "Penduduk lansia (60+)", value: 10, unit: "% penduduk", note: "lebih dari 10%; tertinggi di DI Yogyakarta 17,83%" },
  { label: "Rasio ketergantungan", value: 45.05, unit: "per 100 produktif", note: "100 usia produktif menanggung ~45 nonproduktif" },
  { label: "Provinsi terpadat: Jawa Barat", value: 50.8, unit: "juta jiwa", note: "2025, disusul Jawa Timur dan Jawa Tengah" },
  { label: "Migrasi neto DKI Jakarta", value: -5.4, unit: "%", note: "angka negatif terbesar — arus keluar dari ibu kota" },
];

// Poverty split, March 2025 (Susenas).
export const POVERTY_SPLIT = [
  { label: "Perkotaan", value: 6.73, unit: "%", people: "11,27 juta orang" },
  { label: "Perdesaan", value: 11.03, unit: "%", people: "12,58 juta orang" },
  { label: "Kemiskinan ekstrem", value: 0.85, unit: "%", people: "2,38 juta orang" },
  { label: "Garis kemiskinan", value: 609160, unit: "Rp/kapita/bulan", people: "naik 2,34% dari Sep 2024" },
];

// Full source register — every figure on this site traces to one of these.
export const SOURCES = [
  {
    publisher: "Badan Pusat Statistik (BPS)",
    title: "Hasil Survei Penduduk Antar Sensus (SUPAS) 2025",
    ref: "BRS No. 51/05/Th. XXIX, 5 Mei 2026",
    covers: "Penduduk 284,67 juta; laju 1,08%; Jawa ~56%; Gen Z 24,93%; TFR 2,13; rasio ketergantungan 45,05; migrasi neto DKI −5,40%",
  },
  {
    publisher: "Badan Pusat Statistik (BPS)",
    title: "Pertumbuhan Ekonomi Indonesia 2025",
    ref: "Rilis 5 Februari 2026",
    covers: "PDB 2025 Rp23.821,1 triliun; tumbuh 5,11%; PDB per kapita Rp83,7 juta (US$ 5.083,4)",
  },
  {
    publisher: "Badan Pusat Statistik (BPS)",
    title: "Pertumbuhan Ekonomi Indonesia Triwulan IV-2024",
    ref: "Rilis 5 Februari 2025",
    covers: "PDB 2024 Rp22.139,0 triliun; tumbuh 5,03%; PDB per kapita Rp78,6 juta (US$ 4.960,3)",
  },
  {
    publisher: "Badan Pusat Statistik (BPS)",
    title: "Profil Kemiskinan di Indonesia, Maret 2025",
    ref: "Rilis 25 Juli 2025 (Susenas Maret 2025)",
    covers: "Kemiskinan 8,47% (23,85 juta); kota 6,73%, desa 11,03%; garis kemiskinan Rp609.160; ekstrem 0,85%",
  },
  {
    publisher: "Badan Pusat Statistik (BPS)",
    title: "Keadaan Ketenagakerjaan Indonesia, Februari 2025",
    ref: "Rilis 5 Mei 2025 (Sakernas)",
    covers: "TPT 4,76%; pekerja informal 59,40%",
  },
  {
    publisher: "Badan Pusat Statistik (BPS)",
    title: "Indeks Pembangunan Manusia (IPM) Indonesia",
    ref: "BRS 15 Nov 2024 (IPM 2024: 75,02) dan rilis IPM 2025 (75,90)",
    covers: "IPM 2020–2025",
  },
  {
    publisher: "Badan Pusat Statistik (BPS)",
    title: "Berita Resmi Statistik: Inflasi",
    ref: "Desember 2024 dan Mei 2025",
    covers: "Inflasi yoy Des 2024 1,57%; Mei 2025 1,60%",
  },
  {
    publisher: "Badan Pusat Statistik (BPS)",
    title: "PDB dan IPM tahunan 2010–2024",
    ref: "Publikasi BPS (diolah)",
    covers: "Deret pertumbuhan ekonomi, kemiskinan, dan IPM historis",
  },
];

// Latest releases feed on the home page.
export const RELEASES = [
  { date: "5 Feb 2026", title: "Ekonomi 2025 tumbuh 5,11%; PDB Rp23.821,1 triliun", tag: "Ekonomi" },
  { date: "Nov 2026", title: "IPM 2025 mencapai 75,90 — naik 0,88 poin", tag: "Sosial" },
  { date: "5 Mei 2026", title: "SUPAS 2025: penduduk 284,67 juta jiwa", tag: "Penduduk" },
  { date: "25 Jul 2025", title: "Kemiskinan Maret 2025: 8,47%, terendah sepanjang sejarah", tag: "Sosial" },
  { date: "5 Mei 2025", title: "Pengangguran Februari 2025: 4,76%, terendah sejak 1998", tag: "Sosial" },
  { date: "5 Feb 2025", title: "Ekonomi 2024 tumbuh 5,03%; PDB per kapita US$ 4.960,3", tag: "Ekonomi" },
];
