// ARUNIKA v2 — views.js
// Satu fungsi render per halaman. Setiap halaman lengkap: angka, tahun,
// sumber, dan kontrol yang semuanya bekerja.

import { INDICATORS, SERIES, DEMOGRAPHICS, POVERTY_SPLIT, PROVINCES, SOURCES, RELEASES, META } from "./data.js";
import { barChart, lineChart, hbarChart, groupedBars, splitBars, sparkline, fmtNum, fmtInt } from "./charts.js";

// Provinsi yang sedang dibandingkan (maksimal 3). Hidup selama sesi.
let compareList = ["32", "31", "95"];

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text !== undefined && text !== null) n.textContent = text;
  return n;
}

function kpiCard(ind, sparkSeries) {
  const card = el("article", "kpi");
  card.innerHTML = `
    <p class="kpi-group"></p>
    <h3 class="kpi-name"></h3>
    <p class="kpi-value"><span class="kpi-num"></span> <span class="kpi-unit"></span></p>
    <p class="kpi-change"></p>
    <p class="kpi-blurb"></p>
    <p class="kpi-source"></p>`;
  card.querySelector(".kpi-group").textContent = ind.group;
  card.querySelector(".kpi-name").textContent = ind.name;
  card.querySelector(".kpi-num").textContent = fmtNum(ind.value, ind.decimals);
  card.querySelector(".kpi-unit").textContent = ind.unit;
  card.querySelector(".kpi-change").textContent = `${ind.change} · ${ind.changeNote}`;
  card.querySelector(".kpi-blurb").textContent = ind.blurb;
  card.querySelector(".kpi-source").textContent = `${ind.source} · ${ind.year}`;
  if (sparkSeries) card.appendChild(sparkline(sparkSeries.points));
  const link = document.createElement("a");
  link.className = "kpi-more";
  link.href = ind.group === "Ekonomi" ? "#/ekonomi" : ind.group === "Penduduk" ? "#/penduduk" : "#/sosial";
  link.textContent = "Lihat penjelasannya →";
  card.appendChild(link);
  return card;
}

function sectionHead(title, intro) {
  const h = el("div", "section-head");
  h.innerHTML = `<h2></h2><p></p>`;
  h.querySelector("h2").textContent = title;
  h.querySelector("p").textContent = intro;
  return h;
}

function chartCard(series, make, note) {
  const card = el("figure", "chart-card");
  const cap = document.createElement("figcaption");
  cap.innerHTML = `<strong></strong><span></span>`;
  cap.querySelector("strong").textContent = series.title;
  cap.querySelector("span").textContent = `Sumber: ${series.source}. ${note ?? series.note}`;
  card.appendChild(make(series));
  card.appendChild(cap);
  return card;
}

function sourceLine(text) {
  const p = el("p", "source-line");
  p.textContent = text;
  return p;
}

function findInd(id) {
  return INDICATORS.find((i) => i.id === id);
}

function provinceByCode(code) {
  return PROVINCES.find((p) => p.code === code);
}

function ipmClass(ipm) {
  if (ipm >= 80) return "ipm-vhigh";
  if (ipm >= 70) return "ipm-high";
  if (ipm >= 60) return "ipm-med";
  return "ipm-low";
}

function ipmLabel(ipm) {
  if (ipm >= 80) return "Sangat tinggi";
  if (ipm >= 70) return "Tinggi";
  if (ipm >= 60) return "Sedang";
  return "Rendah";
}

export function renderHome(root) {
  root.innerHTML = "";
  const hero = el("section", "hero");
  hero.innerHTML = `
    <p class="hero-eyebrow">Situs statistik nasional · Indonesia · 38 provinsi</p>
    <h1>Indonesia dalam angka — <em>data resmi, dijelaskan dengan jernih.</em></h1>
    <p class="hero-intro">Penduduk, ekonomi, dan kesejahteraan Indonesia dari publikasi resmi
    Badan Pusat Statistik. Setiap angka membawa tahun dan sumbernya, supaya Anda bisa
    mengutipnya dengan percaya diri.</p>
    <div class="hero-actions">
      <a class="btn primary" href="#/provinsi">Jelajahi 38 provinsi →</a>
      <a class="btn" href="#/data">Cari semua indikator</a>
    </div>
    <p class="hero-meta"></p>`;
  hero.querySelector(".hero-meta").textContent =
    `Data terakhir diperbarui ${META.updated} · 20 indikator utama · 6 deret waktu · 38 provinsi · 16 publikasi dirujuk`;
  root.appendChild(hero);

  const strip = el("section", "stat-strip");
  strip.setAttribute("aria-label", "Angka utama Indonesia");
  const stripData = [
    ["284,67 jt", "penduduk (SUPAS 2025)"],
    ["Rp23.821,1 T", "PDB 2025 · +5,11%"],
    ["8,25%", "kemiskinan (Sep 2025)"],
    ["75,90", "IPM 2025 · tertinggi DKI 85,05"],
  ];
  for (const [num, label] of stripData) {
    const cell = el("div", "stat-cell");
    cell.innerHTML = `<strong></strong><span></span>`;
    cell.querySelector("strong").textContent = num;
    cell.querySelector("span").textContent = label;
    strip.appendChild(cell);
  }
  root.appendChild(strip);

  root.appendChild(sectionHead("Satu dekade dalam satu grafik",
    "Pertumbuhan ekonomi Indonesia 2015–2025: satu dekade yang nyaris selalu di atas 5%, kecuali kontraksi pandemi 2020."));
  root.appendChild(chartCard(SERIES.growth, (s) => barChart(s)));

  const kpis = el("section", "kpi-grid");
  kpis.setAttribute("aria-label", "Indikator utama");
  const sparks = { penduduk: SERIES.population, kemiskinan: SERIES.poverty, ipm: SERIES.hdi, ekspor: SERIES.exports };
  for (const ind of [findInd("penduduk"), findInd("pdb"), findInd("kemiskinan"), findInd("tpt"), findInd("ipm"), findInd("ekspor")]) {
    kpis.appendChild(kpiCard(ind, sparks[ind.id] ?? null));
  }
  root.appendChild(kpis);

  const two = el("div", "two-col");
  const left = el("section");
  left.appendChild(sectionHead("Rilis terbaru", "Yang baru diumumkan BPS — angka yang mengubah gambaran."));
  const list = el("ol", "releases");
  for (const r of RELEASES) {
    const li = document.createElement("li");
    li.innerHTML = `<span class="rel-date"></span><span class="rel-tag"></span><span class="rel-title"></span>`;
    li.querySelector(".rel-date").textContent = r.date;
    li.querySelector(".rel-tag").textContent = r.tag;
    li.querySelector(".rel-title").textContent = r.title;
    list.appendChild(li);
  }
  left.appendChild(list);
  const right = el("section");
  right.appendChild(sectionHead("Tiga provinsi terpadat",
    "Jawa Barat, Jawa Timur, dan Jawa Tengah menampung 131 juta jiwa — 46% penduduk Indonesia."));
  const top5 = [...PROVINCES].sort((a, b) => b.pop - a.pop).slice(0, 5);
  const rankCard = el("div", "panel rank-mini");
  rankCard.appendChild(hbarChart(
    top5.map((p) => ({ label: p.name, value: p.pop / 1e6, note: `IPM ${fmtNum(p.ipm)}` })),
    { format: (v) => `${fmtNum(v, 1)} jt`, title: "Lima provinsi berpenduduk terbanyak, 2024" },
  ));
  rankCard.appendChild(sourceLine("Sumber: Dukcapil Kemendagri, Desember 2024. Lihat semua provinsi di explorer."));
  const goProv = document.createElement("a");
  goProv.className = "btn primary";
  goProv.href = "#/provinsi";
  goProv.textContent = "Buka explorer provinsi →";
  rankCard.appendChild(goProv);
  right.appendChild(rankCard);
  two.append(left, right);
  root.appendChild(two);

  root.appendChild(sectionHead("Jurang pembangunan manusia",
    "IPM tertinggi (DKI Jakarta 85,05) dan terendah (Papua Pegunungan 54,91) terpaut 30,14 poin — kesenjangan terbesar di antara 38 provinsi."));
  const gap = el("section", "panel");
  gap.appendChild(splitBars([
    { label: "DKI Jakarta — IPM tertinggi", value: 85.05, unit: "poin", note: "Sangat tinggi · naik 0,90 poin dari 2024" },
    { label: "DI Yogyakarta — kedua", value: 82.48, unit: "poin", note: "Sangat tinggi · naik 0,86 poin" },
    { label: "Kepulauan Riau — ketiga", value: 80.53, unit: "poin", note: "Sangat tinggi · naik 0,64 poin" },
    { label: "Papua Tengah — kedua terendah", value: 60.64, unit: "poin", note: "Sedang · naik 0,39 poin dari 2024 — kenaikan paling lambat di Tanah Papua" },
    { label: "Papua Pegunungan — terendah", value: 54.91, unit: "poin", note: "Rendah · satu-satunya provinsi di bawah 60" },
  ], { max: 90, color: "#0b6b5d" }));
  gap.appendChild(sourceLine("Sumber: BPS, IPM 2025 (rilis 5 November 2025). Bandingkan provinsi mana pun di halaman Banding."));
  const goBand = document.createElement("a");
  goBand.className = "btn";
  goBand.href = "#/banding";
  goBand.textContent = "Bandingkan provinsi →";
  gap.appendChild(goBand);
  root.appendChild(gap);

  root.appendChild(sectionHead("Mulai dari pertanyaan Anda",
    "Empat pintu masuk yang paling sering dicari pengunjung."));
  const doors = el("div", "doors");
  const doorData = [
    ["#/provinsi", "Provinsi", "38 provinsi — penduduk, IPM, dan kemiskinan tiap daerah, plus mode banding."],
    ["#/penduduk", "Penduduk", "284,67 juta jiwa — siapa kita, di mana tinggal, dan ke mana bergerak."],
    ["#/sosial", "Kesejahteraan", "Kemiskinan 8,25%, IPM 75,90 — apakah hidup makin baik?"],
    ["#/metodologi", "Metodologi & sumber", "Dari mana setiap angka berasal, dan bagaimana ia dihitung."],
  ];
  for (const [href, title, text] of doorData) {
    const a = document.createElement("a");
    a.className = "door";
    a.href = href;
    a.innerHTML = `<strong></strong><span></span>`;
    a.querySelector("strong").textContent = title;
    a.querySelector("span").textContent = text;
    doors.appendChild(a);
  }
  root.appendChild(doors);
}

export function renderEkonomi(root) {
  root.innerHTML = "";
  const head = el("header", "page-head");
  head.innerHTML = `<p class="crumb">Beranda / Ekonomi</p><h1>Ekonomi</h1>
    <p class="lede">Indonesia adalah ekonomi terbesar di Asia Tenggara. PDB 2025 mencapai
    Rp23.821,1 triliun dan tumbuh 5,11% — lebih cepat dari 2024. Surplus dagang sudah
    berjalan 56 bulan beruntun.</p>`;
  root.appendChild(head);

  root.appendChild(sectionHead("Pertumbuhan 2015–2025",
    "Satu dekade pertumbuhan — stabil di kisaran 5%, dengan satu jurang pada 2020."));
  root.appendChild(chartCard(SERIES.growth, (s) => barChart(s)));
  root.appendChild(sourceLine("Bacaan: pertumbuhan tertinggi pascapandemi terjadi pada 2022 (5,31%), didorong konsumsi dan ekspor. 2023–2025 kembali stabil di 5,03–5,11%. Sumber: BPS."));

  const kpis = el("div", "kpi-grid");
  for (const id of ["pdb", "pdb-kapita", "inflasi"]) {
    kpis.appendChild(kpiCard(findInd(id), null));
  }
  root.appendChild(kpis);

  root.appendChild(sectionHead("Perdagangan luar negeri",
    "Ekspor dan impor 2020–2024 — dari kontraksi pandemi ke rekor 2022."));
  const two = el("div", "two-col");
  const a = el("section");
  a.appendChild(chartCard(SERIES.exports, (s) => barChart(s, { color: "#0b6b5d" })));
  const b = el("section");
  b.appendChild(chartCard(SERIES.tourists, (s) => lineChart(s, { color: "#d97706" })));
  two.append(a, b);
  root.appendChild(two);

  const trade = el("section", "panel");
  trade.innerHTML = `
    <h2>Neraca perdagangan 2024: surplus US$ 31,04 miliar</h2>
    <p>Ekspor <strong>US$ 264,70 miliar</strong> dikurangi impor <strong>US$ 233,66 miliar</strong>.
    Nonmigas menyumbang surplus US$ 51,45 miliar, sementara migas defisit US$ 20,39 miliar.
    Negara penyumbang surplus terbesar: Amerika Serikat (US$ 14,67 miliar) dan India.</p>
    <p class="source-line">Sumber: BPS / Kemendag; Bank Indonesia, 15 Januari 2025.</p>`;
  const tkpis = el("div", "kpi-grid");
  for (const id of ["ekspor", "impor", "surplus"]) tkpis.appendChild(kpiCard(findInd(id), null));
  trade.appendChild(tkpis);
  root.appendChild(trade);

  const toggleCard = el("section", "panel");
  toggleCard.innerHTML = `
    <h2>PDB per kapita: rupiah atau dolar?</h2>
    <p>Dalam rupiah, PDB per kapita 2025 adalah <strong>Rp83,7 juta</strong> — naik dari Rp78,6 juta
    pada 2024. Dalam dolar AS, angkanya <strong>US$ 5.083,4</strong>, naik dari US$ 4.960,3.</p>
    <div class="toggle" role="group" aria-label="Mata uang PDB per kapita">
      <button type="button" data-cur="idr" class="active" aria-pressed="true">Rupiah (Rp)</button>
      <button type="button" data-cur="usd" aria-pressed="false">Dolar AS (US$)</button>
    </div>
    <p class="toggle-out" aria-live="polite"></p>
    <p class="source-line">Sumber: BPS, rilis PDB 5 Februari 2026 dan 5 Februari 2025.</p>`;
  const out = toggleCard.querySelector(".toggle-out");
  const setCur = (cur) => {
    out.textContent = cur === "idr"
      ? "2025: Rp83,7 juta per orang · 2024: Rp78,6 juta · naik Rp5,1 juta (+6,5%) dalam setahun."
      : "2025: US$ 5.083,4 per orang · 2024: US$ 4.960,3 · naik US$ 123,1 (+2,5%) dalam setahun.";
    for (const b of toggleCard.querySelectorAll("button")) {
      const on = b.dataset.cur === cur;
      b.classList.toggle("active", on);
      b.setAttribute("aria-pressed", String(on));
    }
  };
  toggleCard.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => setCur(b.dataset.cur)));
  setCur("idr");
  root.appendChild(toggleCard);

  const food = el("section", "panel");
  food.innerHTML = `
    <h2>Pangan: panen padi tertinggi sepanjang sejarah</h2>
    <p>Produksi padi 2025 mencapai <strong>60,21 juta ton GKG</strong> — naik 13,3% dari 53,14 juta ton
    pada 2024, dengan luas panen 11,32 juta hektare. Sektor pertanian juga menyerap tenaga kerja
    terbanyak kedua setelah perdagangan.</p>
    <p class="source-line">Sumber: BPS, 2025.</p>`;
  food.appendChild(kpiCard(findInd("padi"), null));
  root.appendChild(food);
}

export function renderPenduduk(root) {
  root.innerHTML = "";
  const head = el("header", "page-head");
  head.innerHTML = `<p class="crumb">Beranda / Penduduk</p><h1>Penduduk</h1>
    <p class="lede">284,67 juta jiwa pada 2025 — negara berpenduduk terbesar keempat di dunia.
    Pertumbuhannya melambat, penduduknya makin muda, dan makin menumpuk di Jawa.</p>`;
  root.appendChild(head);

  const kpis = el("div", "kpi-grid");
  for (const id of ["penduduk", "tfr", "kepadatan"]) {
    kpis.appendChild(kpiCard(
      findInd(id),
      id === "penduduk" ? SERIES.population : null,
    ));
  }
  root.appendChild(kpis);

  root.appendChild(sectionHead("Dari 237 juta ke 284 juta",
    "Sensus dan survei antar-sensus BPS: 2010, 2015, 2020, 2025."));
  root.appendChild(chartCard(SERIES.population, (s) => lineChart(s)));

  root.appendChild(sectionHead("Siapa kita, dalam enam angka",
    "Hasil Survei Penduduk Antar Sensus (SUPAS) 2025 — potret demografi terbaru Indonesia."));
  const panel = el("section", "panel");
  panel.appendChild(splitBars(DEMOGRAPHICS, { max: 60 }));
  panel.appendChild(sourceLine("Sumber: BPS, Hasil SUPAS 2025 (BRS No. 51/05/Th. XXIX, 5 Mei 2026). Persentase Jawa dan lansia dibulatkan dari rilis BPS; Jawa Barat 50,8 juta jiwa (2025)."));
  root.appendChild(panel);

  root.appendChild(sectionHead("Di mana 284 juta orang itu tinggal",
    "Sepuluh provinsi terpadat menampung 197 juta jiwa — 69% penduduk Indonesia. Jawa Barat sendiri 51,32 juta jiwa (Dukcapil, Des 2024)."));
  const prov = el("section", "panel");
  const top10 = [...PROVINCES].sort((a, b) => b.pop - a.pop).slice(0, 10);
  prov.appendChild(hbarChart(
    top10.map((p) => ({ label: p.name, value: p.pop / 1e6, note: p.capital })),
    { format: (v) => `${fmtNum(v, 1)} jt`, title: "Sepuluh provinsi berpenduduk terbanyak" },
  ));
  prov.appendChild(sourceLine("Sumber: Ditjen Dukcapil Kemendagri, data Desember 2024 (Kepmendagri 300.2.2-2430/2025). Angka nasional BPS (SUPAS 2025) 284,67 juta jiwa — selisih 0,30 juta karena perbedaan metode: Dukcapil menghitung penduduk terdaftar, BPS menghitung hasil survei. Lihat Metodologi."));
  const go = document.createElement("a");
  go.className = "btn primary";
  go.href = "#/provinsi";
  go.textContent = "Lihat semua 38 provinsi →";
  prov.appendChild(go);
  root.appendChild(prov);
}

export function renderSosial(root) {
  root.innerHTML = "";
  const head = el("header", "page-head");
  head.innerHTML = `<p class="crumb">Beranda / Sosial</p><h1>Kesejahteraan sosial</h1>
    <p class="lede">Kemiskinan di titik terendah sepanjang sejarah, pengangguran di titik terendah
    sejak 1998, dan kualitas hidup yang naik setiap tahun. Tapi kesenjangan kota–desa tetap lebar.</p>`;
  root.appendChild(head);

  const two = el("div", "two-col");
  const a = el("section");
  a.appendChild(sectionHead("Kemiskinan: 13,33% → 8,25%",
    "Penurunan hampir tanpa jeda sejak 2010, kecuali naik saat pandemi 2020–2021."));
  a.appendChild(chartCard(SERIES.poverty, (s) => lineChart(s, { color: "#b3402e" })));
  const b = el("section");
  b.appendChild(sectionHead("IPM: 72,81 → 75,90",
    "Indeks Pembangunan Manusia naik setiap tahun 2020–2025."));
  b.appendChild(chartCard(SERIES.hdi, (s) => lineChart(s, { color: "#d97706" })));
  two.append(a, b);
  root.appendChild(two);

  const kpis = el("div", "kpi-grid");
  for (const id of ["kemiskinan", "tpt", "ipm", "gini", "angkatan-kerja", "ahh"]) {
    kpis.appendChild(kpiCard(findInd(id), id === "kemiskinan" ? SERIES.poverty : id === "ipm" ? SERIES.hdi : null));
  }
  root.appendChild(kpis);

  root.appendChild(sectionHead("Kemiskinan Maret 2025, dibedah",
    "Angka nasional 8,47% menyembunyikan jurang: desa hampir dua kali kota."));
  const panel = el("section", "panel");
  const povertyPct = POVERTY_SPLIT.filter((r) => r.unit === "%");
  const garis = POVERTY_SPLIT.find((r) => r.unit !== "%");
  panel.appendChild(splitBars(povertyPct, { max: 15 }));
  if (garis) {
    const gl = el("p", "split-garis");
    const strong = document.createElement("strong");
    strong.textContent = `Garis kemiskinan: ${fmtNum(garis.value, 0)} ${garis.unit}`;
    gl.appendChild(strong);
    gl.appendChild(document.createTextNode(` — ${garis.people}`));
    panel.appendChild(gl);
  }
  panel.appendChild(sourceLine("Sumber: BPS, Profil Kemiskinan di Indonesia Maret 2025 (Susenas, rilis 25 Juli 2025). Garis kemiskinan ditampilkan terpisah karena satuannya rupiah per kapita per bulan, bukan persen. September 2025: kemiskinan turun lagi ke 8,25%."));
  root.appendChild(panel);

  root.appendChild(sectionHead("Kemiskinan tertinggi dan terendah antar-provinsi",
    "Papua Pegunungan 30,03% — delapan kali Bali yang 3,72%. Lima provinsi termiskin semuanya di timur Indonesia."));
  const prov = el("section", "panel");
  const sorted = [...PROVINCES].sort((x, y) => y.poor - x.poor);
  prov.appendChild(splitBars([
    ...sorted.slice(0, 3).map((p) => ({ label: `${p.name} — tertinggi`, value: p.poor, unit: "%", note: `IPM ${fmtNum(p.ipm)} · penduduk ${fmtNum(p.pop / 1e6, 2)} jt` })),
    { label: "Indonesia (nasional, Maret 2025)", value: 8.47, unit: "%", note: "September 2025: 8,25%" },
    ...[...PROVINCES].sort((x, y) => x.poor - y.poor).slice(0, 2).map((p) => ({ label: `${p.name} — terendah`, value: p.poor, unit: "%", note: `IPM ${fmtNum(p.ipm)} · penduduk ${fmtNum(p.pop / 1e6, 2)} jt` })),
  ], { max: 32, color: "#b3402e" }));
  prov.appendChild(sourceLine("Sumber: BPS, Susenas Maret 2025 (BRS 25 Juli 2025). Tabel lengkap 38 provinsi ada di explorer provinsi."));
  const go = document.createElement("a");
  go.className = "btn primary";
  go.href = "#/provinsi";
  go.textContent = "Buka explorer provinsi →";
  prov.appendChild(go);
  root.appendChild(prov);
}

export function renderProvinsi(root) {
  root.innerHTML = "";
  const head = el("header", "page-head");
  head.innerHTML = `<p class="crumb">Beranda / Provinsi</p><h1>Explorer provinsi</h1>
    <p class="lede">38 provinsi, tiga angka tiap daerah: penduduk, IPM, dan kemiskinan.
    Cari, urutkan, dan bandingkan — klik baris mana pun untuk melihat detailnya.</p>`;
  root.appendChild(head);

  const summary = el("section", "stat-strip");
  summary.setAttribute("aria-label", "Ringkasan provinsi");
  const mostPop = [...PROVINCES].sort((a, b) => b.pop - a.pop)[0];
  const leastPop = [...PROVINCES].sort((a, b) => a.pop - b.pop)[0];
  const topIpm = [...PROVINCES].sort((a, b) => b.ipm - a.ipm)[0];
  const lowIpm = [...PROVINCES].sort((a, b) => a.ipm - b.ipm)[0];
  for (const [num, label] of [
    ["38", "provinsi · 6 gugus pulau"],
    [`${fmtNum(mostPop.pop / 1e6, 1)} jt`, `${mostPop.name} — terpadat`],
    [`${fmtNum(leastPop.pop / 1e6, 2)} jt`, `${leastPop.name} — paling sedikit`],
    [`${fmtNum(topIpm.ipm)} vs ${fmtNum(lowIpm.ipm)}`, `IPM ${topIpm.name} vs ${lowIpm.name}`],
  ]) {
    const cell = el("div", "stat-cell");
    cell.innerHTML = `<strong></strong><span></span>`;
    cell.querySelector("strong").textContent = num;
    cell.querySelector("span").textContent = label;
    summary.appendChild(cell);
  }
  root.appendChild(summary);

  const controls = el("div", "data-controls");
  controls.innerHTML = `
    <label class="search-box">Cari provinsi
      <input type="search" id="q" placeholder="mis. Jawa, Papua, Bali…" autocomplete="off">
    </label>
    <label>Gugus pulau
      <select id="island">
        <option value="">Semua gugus</option>
        <option>Sumatera</option>
        <option>Jawa</option>
        <option>Bali–Nusa Tenggara</option>
        <option>Kalimantan</option>
        <option>Sulawesi</option>
        <option>Maluku–Papua</option>
      </select>
    </label>
    <label>Urutkan
      <select id="sort">
        <option value="pop-desc">Penduduk terbanyak</option>
        <option value="ipm-desc">IPM tertinggi</option>
        <option value="poor-desc">Kemiskinan tertinggi</option>
        <option value="name">Nama (A–Z)</option>
      </select>
    </label>
    <button type="button" id="csv-prov" class="btn primary">Unduh CSV provinsi</button>`;
  root.appendChild(controls);
  const count = el("p", "result-count");
  count.setAttribute("aria-live", "polite");
  root.appendChild(count);

  const detail = el("section", "panel prov-detail");
  detail.hidden = true;
  root.appendChild(detail);

  const tableWrap = el("div", "table-wrap");
  tableWrap.innerHTML = `<table>
    <thead><tr><th>#</th><th>Provinsi</th><th>Gugus</th><th>Ibu kota</th><th>Penduduk</th><th>IPM 2025</th><th>Kemiskinan</th><th></th></tr></thead>
    <tbody></tbody></table>`;
  root.appendChild(tableWrap);
  const tbody = tableWrap.querySelector("tbody");

  const showDetail = (p) => {
    const rankPop = [...PROVINCES].sort((a, b) => b.pop - a.pop).findIndex((x) => x.code === p.code) + 1;
    const rankIpm = [...PROVINCES].sort((a, b) => b.ipm - a.ipm).findIndex((x) => x.code === p.code) + 1;
    const rankPoor = [...PROVINCES].sort((a, b) => b.poor - a.poor).findIndex((x) => x.code === p.code) + 1;
    const density = p.pop / p.area;
    const inCompare = compareList.includes(p.code);
    detail.hidden = false;
    detail.innerHTML = `
      <h2></h2>
      <p class="detail-sub"></p>
      <div class="detail-grid"></div>
      <div class="detail-actions"></div>
      <p class="source-line">Penduduk: Dukcapil Kemendagri, Des 2024. Luas: BIG, 2024. IPM: BPS 2025. Kemiskinan: BPS, Susenas Maret 2025.</p>`;
    detail.querySelector("h2").textContent = p.name;
    detail.querySelector(".detail-sub").textContent =
      `Ibu kota ${p.capital} · Gugus ${p.island} · Peringkat penduduk #${rankPop} dari 38 · IPM #${rankIpm} · Kemiskinan #${rankPoor} (dari tertinggi)`;
    const grid = detail.querySelector(".detail-grid");
    const cells = [
      ["Penduduk", `${fmtNum(p.pop / 1e6, 2)} juta jiwa`, `${fmtInt(p.pop)} jiwa`],
      ["Luas wilayah", `${fmtNum(p.area, 0)} km²`, `Kepadatan ${fmtNum(density, 0)} jiwa/km²`],
      ["IPM 2025", fmtNum(p.ipm), ipmLabel(p.ipm)],
      ["Kemiskinan Mar 2025", `${fmtNum(p.poor)}%`, p.poor > 8.47 ? "Di atas nasional (8,47%)" : "Di bawah nasional (8,47%)"],
    ];
    for (const [k, v, n] of cells) {
      const c = el("div", "detail-cell");
      c.innerHTML = `<span></span><strong></strong><span></span>`;
      const spans = c.querySelectorAll("span");
      spans[0].textContent = k;
      c.querySelector("strong").textContent = v;
      spans[1].textContent = n;
      grid.appendChild(c);
    }
    const actions = detail.querySelector(".detail-actions");
    const cmp = document.createElement("button");
    cmp.type = "button";
    cmp.className = "btn primary";
    cmp.textContent = inCompare ? "✓ Sudah di daftar banding — buka Banding" : "+ Tambah ke banding";
    cmp.addEventListener("click", () => {
      if (compareList.includes(p.code)) {
        window.location.hash = "#/banding";
        return;
      }
      if (compareList.length >= 3) compareList.shift();
      compareList.push(p.code);
      window.location.hash = "#/banding";
    });
    actions.appendChild(cmp);
    const close = document.createElement("button");
    close.type = "button";
    close.className = "btn";
    close.textContent = "Tutup detail";
    close.addEventListener("click", () => { detail.hidden = true; });
    actions.appendChild(close);
    detail.scrollIntoView({ block: "nearest" });
  };

  const draw = () => {
    const q = controls.querySelector("#q").value.trim().toLowerCase();
    const island = controls.querySelector("#island").value;
    const sort = controls.querySelector("#sort").value;
    let rows = PROVINCES.filter((p) =>
      (!island || p.island === island) &&
      (!q || `${p.name} ${p.capital} ${p.island}`.toLowerCase().includes(q)));
    if (sort === "pop-desc") rows = [...rows].sort((a, b) => b.pop - a.pop);
    if (sort === "ipm-desc") rows = [...rows].sort((a, b) => b.ipm - a.ipm);
    if (sort === "poor-desc") rows = [...rows].sort((a, b) => b.poor - a.poor);
    if (sort === "name") rows = [...rows].sort((a, b) => a.name.localeCompare(b.name, "id"));
    tbody.innerHTML = "";
    rows.forEach((p, i) => {
      const tr = document.createElement("tr");
      tr.className = "prov-row";
      tr.tabIndex = 0;
      tr.innerHTML = `<td class="num"></td><td><strong></strong></td><td></td><td></td>
        <td class="num"></td><td><span class="ipm-badge"></span></td><td class="num"></td>
        <td><button type="button" class="row-btn">Detail →</button></td>`;
      const cells = tr.querySelectorAll("td");
      cells[0].textContent = String(i + 1);
      cells[1].querySelector("strong").textContent = p.name;
      cells[2].textContent = p.island;
      cells[3].textContent = p.capital;
      cells[4].textContent = `${fmtNum(p.pop / 1e6, 2)} jt`;
      const badge = cells[5].querySelector(".ipm-badge");
      badge.textContent = fmtNum(p.ipm);
      badge.classList.add(ipmClass(p.ipm));
      cells[6].textContent = `${fmtNum(p.poor)}%`;
      const open = () => showDetail(p);
      tr.querySelector(".row-btn").addEventListener("click", (e) => { e.stopPropagation(); open(); });
      tr.addEventListener("click", open);
      tr.addEventListener("keydown", (e) => { if (e.key === "Enter") open(); });
      tbody.appendChild(tr);
    });
    if (rows.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="8" class="empty"></td>`;
      tr.querySelector("td").textContent = `Tidak ada provinsi yang cocok dengan “${q}”.`;
      tbody.appendChild(tr);
    }
    count.textContent = `Menampilkan ${rows.length} dari ${PROVINCES.length} provinsi. Klik baris untuk detail; tambah hingga 3 provinsi ke Banding.`;
  };
  controls.querySelector("#q").addEventListener("input", draw);
  controls.querySelector("#island").addEventListener("change", draw);
  controls.querySelector("#sort").addEventListener("change", draw);
  controls.querySelector("#csv-prov").addEventListener("click", () => {
    const headRow = "provinsi;ibu kota;gugus;penduduk_jiwa;luas_km2;ipm_2025;kemiskinan_maret_2025_persen";
    const lines = PROVINCES.map((p) =>
      [p.name, p.capital, p.island, p.pop, String(p.area).replace(".", ","), String(p.ipm).replace(".", ","), String(p.poor).replace(".", ",")].join(";"));
    const blob = new Blob([[headRow, ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "arunika-provinsi-indonesia.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  draw();
  root.appendChild(sourceLine("Penduduk per provinsi: Ditjen Dukcapil Kemendagri, data Desember 2024 (Kepmendagri 300.2.2-2430/2025). Luas: BIG 2024. IPM: BPS 2025 (rilis 5 November 2025). Kemiskinan: BPS, Susenas Maret 2025."));
}

export function renderBanding(root) {
  root.innerHTML = "";
  const head = el("header", "page-head");
  head.innerHTML = `<p class="crumb">Beranda / Banding</p><h1>Bandingkan provinsi</h1>
    <p class="lede">Pilih hingga tiga provinsi dan lihat ketiganya bersebelahan — penduduk,
    IPM, dan kemiskinan. Jurang antar-daerah langsung terlihat.</p>`;
  root.appendChild(head);

  const presets = el("div", "preset-row");
  presets.innerHTML = `<span>Preset cepat:</span>`;
  const presetData = [
    ["Tiga provinsi terpadat", ["32", "35", "33"]],
    ["IPM tertinggi vs terendah", ["31", "34", "95"]],
    ["Jawa vs Papua", ["31", "32", "95"]],
    ["Kalimantan vs Sulawesi", ["64", "63", "73"]],
  ];
  const picks = [el("select", "pick"), el("select", "pick"), el("select", "pick")];
  const drawChart = () => {
    const chosen = picks.map((s) => provinceByCode(s.value)).filter(Boolean);
    const seen = new Set();
    const unique = chosen.filter((p) => !seen.has(p.code) && seen.add(p.code));
    const names = unique.map((p) => p.name);
    const wrap = root.querySelector(".compare-wrap");
    wrap.innerHTML = "";
    if (unique.length < 2) {
      wrap.appendChild(el("p", "empty", "Pilih minimal dua provinsi yang berbeda untuk membandingkan."));
      return;
    }
    const card = el("figure", "chart-card");
    card.appendChild(groupedBars(
      [
        { label: "Penduduk (juta)", values: unique.map((p) => p.pop / 1e6) },
        { label: "IPM 2025 (poin)", values: unique.map((p) => p.ipm) },
        { label: "Kemiskinan (%)", values: unique.map((p) => p.poor) },
      ],
      names,
      { title: `Perbandingan: ${names.join(" vs ")}`, format: (v) => fmtNum(v, v >= 100 ? 0 : 1) },
    ));
    const cap = document.createElement("figcaption");
    cap.innerHTML = `<strong></strong><span></span>`;
    cap.querySelector("strong").textContent = `Perbandingan: ${names.join(" · ")}`;
    cap.querySelector("span").textContent = "Sumber: Dukcapil Kemendagri Des 2024 (penduduk); BPS IPM 2025; BPS Susenas Maret 2025 (kemiskinan).";
    card.appendChild(cap);
    wrap.appendChild(card);

    const verdict = el("section", "panel");
    const sortedIpm = [...unique].sort((a, b) => b.ipm - a.ipm);
    const sortedPoor = [...unique].sort((a, b) => b.poor - a.poor);
    const sortedPop = [...unique].sort((a, b) => b.pop - a.pop);
    verdict.innerHTML = `<h2>Apa yang terlihat</h2><ul class="verdict-list"></ul>`;
    const ul = verdict.querySelector(".verdict-list");
    const lines = [
      `${sortedIpm[0].name} memimpin IPM (${fmtNum(sortedIpm[0].ipm)}) — ${fmtNum(sortedIpm[0].ipm - sortedIpm.at(-1).ipm, 1)} poin di atas ${sortedIpm.at(-1).name} (${fmtNum(sortedIpm.at(-1).ipm)}).`,
      `${sortedPoor[0].name} paling miskin (${fmtNum(sortedPoor[0].poor)}%), ${sortedPoor.at(-1).name} paling sejahtera dari ketiganya (${fmtNum(sortedPoor.at(-1).poor)}%).`,
      `${sortedPop[0].name} berpenduduk ${fmtNum(sortedPop[0].pop / sortedPop.at(-1).pop, 1)} kali ${sortedPop.at(-1).name}.`,
    ];
    for (const t of lines) {
      const li = document.createElement("li");
      li.textContent = t;
      ul.appendChild(li);
    }
    wrap.appendChild(verdict);
  };
  for (const [label, codes] of presetData) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn preset";
    b.textContent = label;
    b.addEventListener("click", () => {
      compareList = [...codes];
      picks.forEach((s, i) => { s.value = codes[i]; });
      drawChart();
    });
    presets.appendChild(b);
  }
  root.appendChild(presets);

  const controls = el("div", "data-controls compare-controls");
  picks.forEach((s, i) => {
    const label = document.createElement("label");
    label.textContent = `Provinsi ${i + 1}`;
    for (const p of [...PROVINCES].sort((a, b) => a.name.localeCompare(b.name, "id"))) {
      const o = document.createElement("option");
      o.value = p.code;
      o.textContent = p.name;
      s.appendChild(o);
    }
    s.value = compareList[i] ?? PROVINCES[i].code;
    s.addEventListener("change", drawChart);
    label.appendChild(s);
    controls.appendChild(label);
  });
  root.appendChild(controls);
  root.appendChild(el("div", "compare-wrap"));
  drawChart();
  root.appendChild(sourceLine("Bandingkan juga dari explorer provinsi: klik Detail pada provinsi mana pun, lalu “Tambah ke banding”. Maksimal tiga provinsi sekaligus."));
}

export function renderData(root) {
  root.innerHTML = "";
  const head = el("header", "page-head");
  head.innerHTML = `<p class="crumb">Beranda / Data</p><h1>Semua indikator</h1>
    <p class="lede">Dua puluh indikator utama beserta tahun, nilai, dan sumbernya. Cari, urutkan,
    dan unduh sebagai CSV — semua bekerja tanpa internet.</p>`;
  root.appendChild(head);

  const controls = el("div", "data-controls");
  controls.innerHTML = `
    <label class="search-box">Cari indikator
      <input type="search" id="q" placeholder="mis. kemiskinan, PDB, penduduk…" autocomplete="off">
    </label>
    <label>Kelompok
      <select id="group">
        <option value="">Semua kelompok</option>
        <option>Ekonomi</option>
        <option>Penduduk</option>
        <option>Sosial</option>
      </select>
    </label>
    <label>Urutkan
      <select id="sort">
        <option value="name">Nama (A–Z)</option>
        <option value="year-desc">Tahun terbaru</option>
        <option value="value-desc">Nilai terbesar</option>
      </select>
    </label>
    <button type="button" id="csv" class="btn primary">Unduh CSV indikator</button>
    <button type="button" id="csv-prov" class="btn">Unduh CSV provinsi</button>`;
  root.appendChild(controls);
  const count = el("p", "result-count");
  count.setAttribute("aria-live", "polite");
  root.appendChild(count);

  const tableWrap = el("div", "table-wrap");
  tableWrap.innerHTML = `<table>
    <thead><tr><th>Indikator</th><th>Kelompok</th><th>Nilai</th><th>Tahun</th><th>Sumber</th></tr></thead>
    <tbody></tbody></table>`;
  root.appendChild(tableWrap);
  const tbody = tableWrap.querySelector("tbody");

  const draw = () => {
    const q = controls.querySelector("#q").value.trim().toLowerCase();
    const g = controls.querySelector("#group").value;
    const sort = controls.querySelector("#sort").value;
    let rows = INDICATORS.filter((i) =>
      (!g || i.group === g) &&
      (!q || `${i.name} ${i.group} ${i.source}`.toLowerCase().includes(q)));
    if (sort === "name") rows = [...rows].sort((a, b) => a.name.localeCompare(b.name, "id"));
    if (sort === "year-desc") rows = [...rows].sort((a, b) => b.year - a.year || a.name.localeCompare(b.name, "id"));
    if (sort === "value-desc") rows = [...rows].sort((a, b) => b.value - a.value);
    tbody.innerHTML = "";
    for (const i of rows) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td></td><td></td><td class="num"></td><td class="num"></td><td></td>`;
      const cells = tr.querySelectorAll("td");
      cells[0].textContent = i.name;
      cells[1].textContent = i.group;
      cells[2].textContent = `${fmtNum(i.value, i.decimals)} ${i.unit}`;
      cells[3].textContent = String(i.year);
      cells[4].textContent = i.source;
      tbody.appendChild(tr);
    }
    if (rows.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="5" class="empty"></td>`;
      tr.querySelector("td").textContent = `Tidak ada indikator yang cocok dengan “${q}”. Coba kata lain, atau kosongkan pencarian.`;
      tbody.appendChild(tr);
    }
    count.textContent = `Menampilkan ${rows.length} dari ${INDICATORS.length} indikator.`;
  };
  controls.querySelector("#q").addEventListener("input", draw);
  controls.querySelector("#group").addEventListener("change", draw);
  controls.querySelector("#sort").addEventListener("change", draw);
  controls.querySelector("#csv").addEventListener("click", () => {
    const headRow = "indikator;kelompok;nilai;satuan;tahun;sumber";
    const lines = INDICATORS.map((i) =>
      [i.name, i.group, String(i.value).replace(".", ","), i.unit, i.year, i.source].join(";"));
    const blob = new Blob([[headRow, ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "arunika-indikator-indonesia.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  controls.querySelector("#csv-prov").addEventListener("click", () => {
    const headRow = "provinsi;ibu kota;gugus;penduduk_jiwa;luas_km2;ipm_2025;kemiskinan_maret_2025_persen";
    const lines = PROVINCES.map((p) =>
      [p.name, p.capital, p.island, p.pop, String(p.area).replace(".", ","), String(p.ipm).replace(".", ","), String(p.poor).replace(".", ",")].join(";"));
    const blob = new Blob([[headRow, ...lines].join("\n")], { type: "text/csv;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "arunika-provinsi-indonesia.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  draw();
  root.appendChild(sourceLine("Semua angka di tabel ini sama dengan yang tampil di kartu indikator — satu sumber data, satu kebenaran. Data provinsi ada di halaman Explorer provinsi."));
}

export function renderMetodologi(root) {
  root.innerHTML = "";
  const head = el("header", "page-head");
  head.innerHTML = `<p class="crumb">Beranda / Metodologi</p><h1>Metodologi &amp; sumber</h1>
    <p class="lede">ARUNIKA bukan lembaga statistik — situs ini menyajikan ulang angka resmi
    supaya mudah dibaca. Setiap angka di sini bisa dilacak ke publikasi di bawah ini.</p>`;
  root.appendChild(head);

  const how = el("section", "panel");
  how.innerHTML = `<h2>Bagaimana angka dipilih</h2>
    <ol class="how-list">
      <li><strong>Hanya angka resmi.</strong> Semua angka berasal dari publikasi Badan Pusat Statistik (BPS), Ditjen Dukcapil Kemendagri, dan Badan Informasi Geospasial (BIG) — sensus, survei antar-sensus, Susenas, Sakernas, dan rilis PDB.</li>
      <li><strong>Angka terbaru yang sudah dirilis.</strong> Bila rilis 2025 sudah ada, kami memakainya; bila belum, kami memakai tahun terakhir yang tersedia dan menulis tahunnya.</li>
      <li><strong>Tahun dan sumber menempel pada angka.</strong> Tidak ada angka tanpa tahun dan tanpa sumber di situs ini.</li>
      <li><strong>Tidak ada estimasi.</strong> Angka yang tidak ditemukan di publikasi resmi tidak ditampilkan — tidak ditebak, tidak diinterpolasi. Satu-satunya angka turunan adalah kepadatan penduduk (penduduk dibagi luas) dan surplus dagang (ekspor dikurangi impor), keduanya diberi label “dihitung”.</li>
      <li><strong>Dua deret penduduk, dibedakan.</strong> Angka nasional memakai BPS (SUPAS 2025: 284,67 juta). Angka per provinsi memakai Dukcapil Kemendagri (data Desember 2024: total 284,97 juta). Selisih 0,30 juta jiwa berasal dari metode: Dukcapil menghitung penduduk terdaftar, BPS menghitung hasil survei. Keduanya dicantumkan apa adanya.</li>
      <li><strong>Perubahan metodologi dicatat.</strong> Deret kemiskinan memakai pembacaan September tiap tahun, kecuali Maret 2025 dan September 2025 yang keduanya ditampilkan.</li>
    </ol>`;
  root.appendChild(how);

  root.appendChild(sectionHead("Daftar sumber",
    "Enam belas publikasi yang menjadi dasar seluruh situs ini."));
  const list = el("ol", "sources");
  for (const s of SOURCES) {
    const li = document.createElement("li");
    li.innerHTML = `<strong></strong><span class="src-title"></span><span class="src-ref"></span><span class="src-covers"></span>`;
    li.querySelector("strong").textContent = s.publisher;
    li.querySelector(".src-title").textContent = s.title;
    li.querySelector(".src-ref").textContent = s.ref;
    li.querySelector(".src-covers").textContent = `Mencakup: ${s.covers}`;
    list.appendChild(li);
  }
  root.appendChild(list);
  root.appendChild(sourceLine("Situs ini independen dan tidak berafiliasi dengan BPS, Dukcapil, atau BIG. Nama dan lambang lembaga tidak dipakai di sini; nama lembaga disebut hanya sebagai atribusi sumber data."));
}
