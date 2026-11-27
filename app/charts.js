// ARUNIKA v2 — charts.js
// Grafik SVG buatan sendiri: tanpa pustaka, tanpa jaringan, hasil deterministik.
// Setiap grafik adalah SVG berlabel dengan <title> untuk pembaca layar.

const NS = "http://www.w3.org/2000/svg";

function el(tag, attrs = {}, text = null) {
  const node = document.createElementNS(NS, tag);
  for (const [key, val] of Object.entries(attrs)) node.setAttribute(key, val);
  if (text !== null) node.textContent = text;
  return node;
}

// Angka gaya Indonesia: koma desimal, titik ribuan.
// Tanpa argumen desimal: bilangan bulat → 0 desimal, |v| < 1 → 3 desimal
// (mis. Gini 0,363), sisanya → 2 desimal (gaya BPS).
export function fmtNum(v, decimals = null) {
  const d = decimals ?? (Number.isInteger(v) ? 0 : Math.abs(v) < 1 ? 3 : 2);
  return v.toLocaleString("id-ID", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
}

export function fmtInt(v) {
  return v.toLocaleString("id-ID", { maximumFractionDigits: 0 });
}

function niceTicks(min, max, count = 4) {
  const span = max - min || 1;
  const step = span / count;
  const mag = 10 ** Math.floor(Math.log10(step));
  const norm = step / mag;
  const nice = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  const size = nice * mag;
  const low = Math.floor(min / size) * size;
  const ticks = [];
  for (let t = low; t <= max + size * 0.5; t += size) ticks.push(Math.round(t * 100) / 100);
  return ticks;
}

// Grafik batang vertikal. points: [[tahun, nilai], ...]. Nilai negatif ke bawah nol.
export function barChart(series, opts = {}) {
  const { height = 260, color = "#0b6b5d", negativeColor = "#b3402e", highlightLast = true } = opts;
  const width = 640;
  const padL = 46, padR = 10, padT = 26, padB = 34;
  const values = series.points.map((p) => p[1]);
  let min = Math.min(0, ...values);
  let max = Math.max(0, ...values);
  if (max === min) max = min + 1;
  const pad = (max - min) * 0.08;
  min -= pad; max += pad;
  const iw = width - padL - padR;
  const ih = height - padT - padB;
  const y = (v) => padT + ih - ((v - min) / (max - min)) * ih;
  const zeroY = y(0);

  const svg = el("svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": `${series.title}: grafik batang ${series.points[0][0]}–${series.points.at(-1)[0]}`,
    class: "chart",
  });
  svg.appendChild(el("title", {}, series.title));
  for (const t of niceTicks(min, max).filter((t) => t >= min && t <= max)) {
    const ty = y(t);
    svg.appendChild(el("line", { x1: padL, y1: ty, x2: width - padR, y2: ty, class: "grid" }));
    svg.appendChild(el("text", { x: padL - 8, y: ty + 4, class: "axis", "text-anchor": "end" }, fmtNum(t, 0)));
  }
  svg.appendChild(el("line", { x1: padL, y1: zeroY, x2: width - padR, y2: zeroY, class: "axis-line" }));
  const slot = iw / series.points.length;
  const barW = Math.min(34, slot * 0.62);
  series.points.forEach(([year, v], i) => {
    const cx = padL + slot * i + slot / 2;
    const top = y(Math.max(v, 0));
    const bot = y(Math.min(v, 0));
    const last = i === series.points.length - 1;
    const rect = el("rect", {
      x: cx - barW / 2, y: top, width: barW, height: Math.max(1, bot - top),
      rx: 3, class: "bar",
      fill: v < 0 ? negativeColor : highlightLast && last ? "#d97706" : color,
    });
    rect.appendChild(el("title", {}, `${year}: ${fmtNum(v)}${series.unit === "%" ? "%" : " " + series.unit}`));
    svg.appendChild(rect);
    svg.appendChild(el("text", {
      x: cx, y: v < 0 ? bot + 16 : top - 7, class: "bar-label", "text-anchor": "middle",
    }, fmtNum(v)));
    svg.appendChild(el("text", { x: cx, y: height - 12, class: "axis", "text-anchor": "middle" }, String(year)));
  });
  return svg;
}

// Grafik garis dengan titik dan label nilai.
export function lineChart(series, opts = {}) {
  const { height = 260, color = "#0b6b5d", area = true } = opts;
  const width = 640;
  const padL = 46, padR = 16, padT = 26, padB = 34;
  const values = series.points.map((p) => p[1]);
  let min = Math.min(...values);
  let max = Math.max(...values);
  if (max === min) max = min + 1;
  const pad = (max - min) * 0.15;
  min -= pad; max += pad;
  const iw = width - padL - padR;
  const ih = height - padT - padB;
  const xs = (i) => padL + (iw * i) / (series.points.length - 1);
  const ys = (v) => padT + ih - ((v - min) / (max - min)) * ih;

  const svg = el("svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": `${series.title}: grafik garis ${series.points[0][0]}–${series.points.at(-1)[0]}`,
    class: "chart",
  });
  svg.appendChild(el("title", {}, series.title));
  for (const t of niceTicks(min, max).filter((t) => t >= min && t <= max)) {
    const ty = ys(t);
    svg.appendChild(el("line", { x1: padL, y1: ty, x2: width - padR, y2: ty, class: "grid" }));
    svg.appendChild(el("text", { x: padL - 8, y: ty + 4, class: "axis", "text-anchor": "end" }, fmtNum(t, 0)));
  }
  const d = series.points.map(([, v], i) => `${i === 0 ? "M" : "L"}${xs(i).toFixed(1)},${ys(v).toFixed(1)}`).join(" ");
  if (area) {
    svg.appendChild(el("path", {
      d: `${d} L${xs(series.points.length - 1).toFixed(1)},${padT + ih} L${xs(0).toFixed(1)},${padT + ih} Z`,
      class: "area", fill: color,
    }));
  }
  svg.appendChild(el("path", { d, class: "line", stroke: color }));
  series.points.forEach(([year, v], i) => {
    const c = el("circle", { cx: xs(i), cy: ys(v), r: 4.5, class: "dot", fill: color });
    c.appendChild(el("title", {}, `${year}: ${fmtNum(v)} ${series.unit}`));
    svg.appendChild(c);
    const first = i === 0;
    const last = i === series.points.length - 1;
    svg.appendChild(el("text", {
      x: first ? xs(i) + 8 : last ? xs(i) - 8 : xs(i),
      y: ys(v) - 10, class: "bar-label",
      "text-anchor": first ? "start" : last ? "end" : "middle",
    }, fmtNum(v)));
    svg.appendChild(el("text", { x: xs(i), y: height - 12, class: "axis", "text-anchor": "middle" }, String(year)));
  });
  return svg;
}

// Batang horizontal untuk peringkat (mis. 10 provinsi terpadat).
// rows: [{ label, value, note }]. value diformat dengan format(value).
export function hbarChart(rows, opts = {}) {
  const { color = "#0b6b5d", format = (v) => fmtNum(v, 1), title = "" } = opts;
  const width = 640;
  const rowH = 34;
  const height = 30 + rows.length * rowH;
  const padL = 150, padR = 64, padT = 10, padB = 8;
  const max = Math.max(...rows.map((r) => r.value), 1);
  const iw = width - padL - padR;
  const svg = el("svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": title || "grafik batang horizontal",
    class: "chart hbar",
  });
  if (title) svg.appendChild(el("title", {}, title));
  rows.forEach((r, i) => {
    const y = padT + i * rowH;
    const w = Math.max(2, (r.value / max) * iw);
    svg.appendChild(el("text", { x: padL - 10, y: y + 15, class: "axis hbar-label", "text-anchor": "end" }, r.label));
    const rect = el("rect", { x: padL, y: y + 4, width: w, height: 16, rx: 3, class: "bar", fill: i === 0 ? "#d97706" : color });
    rect.appendChild(el("title", {}, `${r.label}: ${format(r.value)}${r.note ? ` — ${r.note}` : ""}`));
    svg.appendChild(rect);
    svg.appendChild(el("text", { x: padL + w + 8, y: y + 17, class: "bar-label" }, format(r.value)));
  });
  return svg;
}

// Batang berkelompok untuk membandingkan provinsi.
// groups: [{ label, values: [v1, v2, ...] }], names: nama tiap provinsi.
// Legenda dirender sebagai HTML flexbox di atas SVG (tidak pernah tumpang-tindih),
// dan tiap grup metrik memakai max-nya sendiri — metrik beda satuan (juta jiwa,
// poin IPM, %) tidak lagi berbagi satu skala global.
export function groupedBars(groups, names, opts = {}) {
  const colors = opts.colors || ["#0b6b5d", "#d97706", "#3b6ea5"];
  const format = opts.format || ((v) => fmtNum(v, 1));
  const width = 640;
  const groupH = 30 + names.length * 24;
  const height = 18 + groups.length * groupH;
  const padL = 150, padR = 70, padT = 8, padB = 10;
  const iw = width - padL - padR;
  const wrap = document.createElement("div");
  wrap.className = "grouped-wrap";
  const legend = document.createElement("div");
  legend.className = "legend-row";
  names.forEach((n, i) => {
    const item = document.createElement("span");
    item.className = "legend-item";
    const sw = document.createElement("span");
    sw.className = "legend-swatch";
    sw.style.background = colors[i % colors.length];
    item.appendChild(sw);
    item.appendChild(document.createTextNode(n));
    legend.appendChild(item);
  });
  wrap.appendChild(legend);
  const svg = el("svg", {
    viewBox: `0 0 ${width} ${height}`,
    role: "img",
    "aria-label": opts.title || "perbandingan antar-provinsi",
    class: "chart grouped",
  });
  if (opts.title) svg.appendChild(el("title", {}, opts.title));
  groups.forEach((g, gi) => {
    const gy = padT + gi * groupH;
    const gmax = Math.max(...g.values, 1);
    svg.appendChild(el("text", { x: padL - 10, y: gy + 14, class: "axis group-label", "text-anchor": "end" }, g.label));
    g.values.forEach((v, vi) => {
      const y = gy + 4 + vi * 24;
      const w = Math.max(2, (v / gmax) * iw);
      const rect = el("rect", { x: padL, y, width: w, height: 15, rx: 3, class: "bar", fill: colors[vi % colors.length] });
      rect.appendChild(el("title", {}, `${names[vi]} — ${g.label}: ${format(v)}`));
      svg.appendChild(rect);
      svg.appendChild(el("text", { x: padL + w + 8, y: y + 12, class: "bar-label" }, format(v)));
    });
  });
  wrap.appendChild(svg);
  return wrap;
}

// Batang horizontal "angka besar" untuk bedah demografi.
export function splitBars(rows, opts = {}) {
  const { max = 100, color = "#0b6b5d" } = opts;
  const wrap = document.createElement("div");
  wrap.className = "split-bars";
  for (const r of rows) {
    const row = document.createElement("div");
    row.className = "split-row";
    const pct = Math.max(2, (r.value / max) * 100);
    row.innerHTML = `
      <div class="split-head"><span class="split-label"></span><strong class="split-value"></strong></div>
      <div class="split-track"><div class="split-fill" style="width:${pct.toFixed(1)}%;background:${color}"></div></div>
      <div class="split-note"></div>`;
    row.querySelector(".split-label").textContent = r.label;
    row.querySelector(".split-value").textContent = `${fmtNum(r.value)} ${r.unit}`;
    row.querySelector(".split-note").textContent = r.note ?? r.people ?? "";
    wrap.appendChild(row);
  }
  return wrap;
}

// Sparkline kecil untuk kartu KPI.
export function sparkline(points, color = "#0b6b5d") {
  const w = 120, h = 36, pad = 3;
  const values = points.map((p) => p[1]);
  const min = Math.min(...values), max = Math.max(...values);
  const span = max - min || 1;
  const xs = (i) => pad + ((w - pad * 2) * i) / (points.length - 1);
  const ys = (v) => pad + (h - pad * 2) * (1 - (v - min) / span);
  const d = points.map(([, v], i) => `${i === 0 ? "M" : "L"}${xs(i).toFixed(1)},${ys(v).toFixed(1)}`).join(" ");
  const svg = el("svg", { viewBox: `0 0 ${w} ${h}`, class: "spark", "aria-hidden": "true" });
  svg.appendChild(el("path", { d, fill: "none", stroke: color, "stroke-width": 2, "stroke-linecap": "round" }));
  svg.appendChild(el("circle", { cx: xs(points.length - 1), cy: ys(values.at(-1)), r: 3, fill: color }));
  return svg;
}
