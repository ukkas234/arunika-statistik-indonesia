// ARUNIKA — views.js
// One render function per page. Each page is plain, sourced, and complete:
// a visitor can read the figure, its year, and where it came from.

import { INDICATORS, SERIES, DEMOGRAPHICS, POVERTY_SPLIT, SOURCES, RELEASES, META } from "./data.js";
import { barChart, lineChart, splitBars, sparkline, fmtNum } from "./charts.js";

function kpiCard(ind, sparkSeries) {
  const card = document.createElement("article");
  card.className = "kpi";
  card.innerHTML = `
    <p class="kpi-group"></p>
    <h3 class="kpi-name"></h3>
    <p class="kpi-value"><span class="kpi-num"></span> <span class="kpi-unit"></span></p>
    <p class="kpi-change"></p>
    <p class="kpi-blurb"></p>
    <p class="kpi-source"></p>`;
  card.querySelector(".kpi-group").textContent = ind.group;
  card.querySelector(".kpi-name").textContent = ind.name;
  card.querySelector(".kpi-num").textContent = fmtNum(ind.value);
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
  const h = document.createElement("div");
  h.className = "section-head";
  h.innerHTML = `<h2></h2><p></p>`;
  h.querySelector("h2").textContent = title;
  h.querySelector("p").textContent = intro;
  return h;
}

function chartCard(series, make, note) {
  const card = document.createElement("figure");
  card.className = "chart-card";
  const cap = document.createElement("figcaption");
  cap.innerHTML = `<strong></strong><span></span>`;
  cap.querySelector("strong").textContent = series.title;
  cap.querySelector("span").textContent = `Sumber: ${series.source}. ${note ?? series.note}`;
  card.appendChild(make(series));
  card.appendChild(cap);
  return card;
}

function sourceLine(text) {
  const p = document.createElement("p");
  p.className = "source-line";
  p.textContent = text;
  return p;
}

export function renderHome(root) {
  root.innerHTML = "";
  const hero = document.createElement("section");
  hero.className = "hero";
  hero.innerHTML = `
    <p class="hero-eyebrow">Situs statistik nasional · Indonesia</p>
    <h1>Indonesia dalam angka — <em>data resmi, dijelaskan dengan jernih.</em></h1>
    <p class="hero-intro">Penduduk, ekonomi, dan kesejahteraan Indonesia dari publikasi resmi
    Badan Pusat Statistik. Setiap angka membawa tahun dan sumbernya, supaya Anda bisa
    mengutipnya dengan percaya diri.</p>
    <div class="hero-actions">
      <a class="btn primary" href="#/ekonomi">Jelajahi ekonomi →</a>
      <a class="btn" href="#/data">Cari semua indikator</a>
    </div>
    <p class="hero-meta"></p>`;
  hero.querySelector(".hero-meta").textContent =
    `Data terakhir diperbarui ${META.updated} · 8 indikator utama · 4 deret waktu · 8 publikasi dirujuk`;
  root.appendChild(hero);

  root.appendChild(sectionHead("Satu dekade dalam satu grafik",
    "Pertumbuhan ekonomi Indonesia 2015–2025: satu dekade yang nyaris selalu di atas 5%, kecuali kontraksi pandemi 2020."));
  root.appendChild(chartCard(SERIES.growth, (s) => barChart(s)));

  const kpis = document.createElement("section");
  kpis.className = "kpi-grid";
  kpis.setAttribute("aria-label", "Indikator utama");
  const sparks = { penduduk: SERIES.population, kemiskinan: SERIES.poverty, ipm: SERIES.hdi };
  for (const ind of INDICATORS.slice(0, 6)) {
    kpis.appendChild(kpiCard(ind, sparks[ind.id] ?? null));
  }
  root.appendChild(kpis);

  const two = document.createElement("div");
  two.className = "two-col";
  const left = document.createElement("section");
  left.appendChild(sectionHead("Rilis terbaru", "Yang baru diumumkan BPS — angka yang mengubah gambaran."));
  const list = document.createElement("ol");
  list.className = "releases";
  for (const r of RELEASES) {
    const li = document.createElement("li");
    li.innerHTML = `<span class="rel-date"></span><span class="rel-tag"></span><span class="rel-title"></span>`;
    li.querySelector(".rel-date").textContent = r.date;
    li.querySelector(".rel-tag").textContent = r.tag;
    li.querySelector(".rel-title").textContent = r.title;
    list.appendChild(li);
  }
  left.appendChild(list);
  const right = document.createElement("section");
  right.appendChild(sectionHead("Mulai dari pertanyaan Anda",
    "Tiga pintu masuk yang paling sering dicari pengunjung."));
  const doors = document.createElement("div");
  doors.className = "doors";
  const doorData = [
    ["#/penduduk", "Penduduk", "284,67 juta jiwa — siapa kita, di mana tinggal, dan ke mana bergerak."],
    ["#/sosial", "Kesejahteraan", "Kemiskinan 8,47%, IPM 75,90 — apakah hidup makin baik?"],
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
  right.appendChild(doors);
  two.append(left, right);
  root.appendChild(two);
}

export function renderEkonomi(root) {
  root.innerHTML = "";
  const head = document.createElement("header");
  head.className = "page-head";
  head.innerHTML = `<p class="crumb">Beranda / Ekonomi</p><h1>Ekonomi</h1>
    <p class="lede">Indonesia adalah ekonomi terbesar di Asia Tenggara. PDB 2025 mencapai
    Rp23.821,1 triliun dan tumbuh 5,11% — lebih cepat dari 2024.</p>`;
  root.appendChild(head);

  root.appendChild(sectionHead("Pertumbuhan 2015–2025",
    "Satu dekade pertumbuhan — stabil di kisaran 5%, dengan satu jurang pada 2020."));
  root.appendChild(chartCard(SERIES.growth, (s) => barChart(s)));
  root.appendChild(sourceLine("Bacaan: pertumbuhan tertinggi pascapandemi terjadi pada 2022 (5,31%), didorong konsumsi dan ekspor. 2023–2025 kembali stabil di 5,03–5,11%. Sumber: BPS."));

  const kpis = document.createElement("div");
  kpis.className = "kpi-grid";
  for (const id of ["pdb", "pdb-kapita", "inflasi"]) {
    kpis.appendChild(kpiCard(INDICATORS.find((i) => i.id === id), null));
  }
  root.appendChild(kpis);

  // Rupiah / dolar toggle for GDP per capita.
  const toggleCard = document.createElement("section");
  toggleCard.className = "panel";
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
}

export function renderPenduduk(root) {
  root.innerHTML = "";
  const head = document.createElement("header");
  head.className = "page-head";
  head.innerHTML = `<p class="crumb">Beranda / Penduduk</p><h1>Penduduk</h1>
    <p class="lede">284,67 juta jiwa pada 2025 — negara berpenduduk terbesar keempat di dunia.
    Pertumbuhannya melambat, penduduknya makin muda, dan makin menumpuk di Jawa.</p>`;
  root.appendChild(head);

  const kpis = document.createElement("div");
  kpis.className = "kpi-grid";
  for (const id of ["penduduk", "tfr"]) {
    kpis.appendChild(kpiCard(
      INDICATORS.find((i) => i.id === id),
      id === "penduduk" ? SERIES.population : null,
    ));
  }
  root.appendChild(kpis);

  root.appendChild(sectionHead("Dari 237 juta ke 284 juta",
    "Sensus dan survei antar-sensus BPS: 2010, 2015, 2020, 2025."));
  root.appendChild(chartCard(SERIES.population, (s) => lineChart(s)));

  root.appendChild(sectionHead("Siapa kita, dalam enam angka",
    "Hasil Survei Penduduk Antar Sensus (SUPAS) 2025 — potret demografi terbaru Indonesia."));
  const panel = document.createElement("section");
  panel.className = "panel";
  panel.appendChild(splitBars(DEMOGRAPHICS, { max: 60 }));
  panel.appendChild(sourceLine("Sumber: BPS, Hasil SUPAS 2025 (BRS No. 51/05/Th. XXIX, 5 Mei 2026). Persentase Jawa dan lansia dibulatkan dari rilis BPS; Jawa Barat 50,8 juta jiwa (2025)."));
  root.appendChild(panel);
}

export function renderSosial(root) {
  root.innerHTML = "";
  const head = document.createElement("header");
  head.className = "page-head";
  head.innerHTML = `<p class="crumb">Beranda / Sosial</p><h1>Kesejahteraan sosial</h1>
    <p class="lede">Kemiskinan di titik terendah sepanjang sejarah, pengangguran di titik terendah
    sejak 1998, dan kualitas hidup yang naik setiap tahun. Tapi kesenjangan kota–desa tetap lebar.</p>`;
  root.appendChild(head);

  const two = document.createElement("div");
  two.className = "two-col";
  const a = document.createElement("section");
  a.appendChild(sectionHead("Kemiskinan: 13,33% → 8,47%",
    "Penurunan hampir tanpa jeda sejak 2010, kecuali naik saat pandemi 2020–2021."));
  a.appendChild(chartCard(SERIES.poverty, (s) => lineChart(s, { color: "#b3402e" })));
  const b = document.createElement("section");
  b.appendChild(sectionHead("IPM: 72,81 → 75,90",
    "Indeks Pembangunan Manusia naik setiap tahun 2020–2025."));
  b.appendChild(chartCard(SERIES.hdi, (s) => lineChart(s, { color: "#d97706" })));
  two.append(a, b);
  root.appendChild(two);

  const kpis = document.createElement("div");
  kpis.className = "kpi-grid";
  for (const id of ["kemiskinan", "tpt", "ipm"]) {
    kpis.appendChild(kpiCard(INDICATORS.find((i) => i.id === id), id === "kemiskinan" ? SERIES.poverty : id === "ipm" ? SERIES.hdi : null));
  }
  root.appendChild(kpis);

  root.appendChild(sectionHead("Kemiskinan Maret 2025, dibedah",
    "Angka nasional 8,47% menyembunyikan jurang: desa hampir dua kali kota."));
  const panel = document.createElement("section");
  panel.className = "panel";
  panel.appendChild(splitBars(POVERTY_SPLIT, { max: 700000 }));
  panel.appendChild(sourceLine("Sumber: BPS, Profil Kemiskinan di Indonesia Maret 2025 (Susenas, rilis 25 Juli 2025). Garis kemiskinan dalam rupiah per kapita per bulan — skala batang memakai nilai maksimumnya."));
  root.appendChild(panel);
}

export function renderData(root) {
  root.innerHTML = "";
  const head = document.createElement("header");
  head.className = "page-head";
  head.innerHTML = `<p class="crumb">Beranda / Data</p><h1>Semua indikator</h1>
    <p class="lede">Delapan indikator utama beserta tahun, nilai, dan sumbernya. Cari, urutkan,
    dan unduh sebagai CSV — semua bekerja tanpa internet.</p>`;
  root.appendChild(head);

  const controls = document.createElement("div");
  controls.className = "data-controls";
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
    <button type="button" id="csv" class="btn primary">Unduh CSV</button>`;
  root.appendChild(controls);
  const count = document.createElement("p");
  count.className = "result-count";
  count.setAttribute("aria-live", "polite");
  root.appendChild(count);

  const tableWrap = document.createElement("div");
  tableWrap.className = "table-wrap";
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
      cells[2].textContent = `${fmtNum(i.value)} ${i.unit}`;
      cells[3].textContent = String(i.year);
      cells[4].textContent = i.source;
      tbody.appendChild(tr);
    }
    if (rows.length === 0) {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td colspan="5" class="empty">Tidak ada indikator yang cocok dengan “${q}”. Coba kata lain, atau kosongkan pencarian.</td>`;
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
  draw();
  root.appendChild(sourceLine("Semua angka di tabel ini sama dengan yang tampil di kartu indikator — satu sumber data, satu kebenaran."));
}

export function renderMetodologi(root) {
  root.innerHTML = "";
  const head = document.createElement("header");
  head.className = "page-head";
  head.innerHTML = `<p class="crumb">Beranda / Metodologi</p><h1>Metodologi &amp; sumber</h1>
    <p class="lede">ARUNIKA bukan lembaga statistik — situs ini menyajikan ulang angka resmi
    supaya mudah dibaca. Setiap angka di sini bisa dilacak ke publikasi di bawah ini.</p>`;
  root.appendChild(head);

  const how = document.createElement("section");
  how.className = "panel";
  how.innerHTML = `<h2>Bagaimana angka dipilih</h2>
    <ol class="how-list">
      <li><strong>Hanya angka resmi.</strong> Semua angka berasal dari publikasi Badan Pusat Statistik (BPS) — sensus, survei antar-sensus, Susenas, Sakernas, dan rilis PDB.</li>
      <li><strong>Angka terbaru yang sudah dirilis.</strong> Bila rilis 2025 sudah ada, kami memakainya; bila belum, kami memakai tahun terakhir yang tersedia dan menulis tahunnya.</li>
      <li><strong>Tahun dan sumber menempel pada angka.</strong> Tidak ada angka tanpa tahun dan tanpa sumber di situs ini.</li>
      <li><strong>Tidak ada estimasi.</strong> Angka yang tidak ditemukan di publikasi resmi tidak ditampilkan — tidak ditebak, tidak diinterpolasi.</li>
      <li><strong>Perubahan metodologi dicatat.</strong> Deret kemiskinan memakai pembacaan September tiap tahun, kecuali Maret 2025 yang memakai Susenas Maret.</li>
    </ol>`;
  root.appendChild(how);

  root.appendChild(sectionHead("Daftar sumber",
    "Delapan publikasi BPS yang menjadi dasar seluruh situs ini."));
  const list = document.createElement("ol");
  list.className = "sources";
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
  root.appendChild(sourceLine("Situs ini independen dan tidak berafiliasi dengan BPS. Nama dan lambang BPS tidak dipakai di sini; ‘BPS’ disebut hanya sebagai atribusi sumber data."));
}
