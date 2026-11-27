// ARUNIKA v2 — main.js
// Hash router + shell wiring. No network, no framework: the whole site is
// static files, and every link below is a real route that renders a page.

import { renderHome, renderEkonomi, renderPenduduk, renderSosial, renderProvinsi, renderBanding, renderData, renderMetodologi } from "./views.js";

const ROUTES = {
  "/": { render: renderHome, title: "Beranda", label: "Beranda" },
  "/ekonomi": { render: renderEkonomi, title: "Ekonomi", label: "Ekonomi" },
  "/penduduk": { render: renderPenduduk, title: "Penduduk", label: "Penduduk" },
  "/sosial": { render: renderSosial, title: "Kesejahteraan sosial", label: "Sosial" },
  "/provinsi": { render: renderProvinsi, title: "Explorer provinsi", label: "Provinsi" },
  "/banding": { render: renderBanding, title: "Bandingkan provinsi", label: "Banding" },
  "/data": { render: renderData, title: "Semua indikator", label: "Data" },
  "/metodologi": { render: renderMetodologi, title: "Metodologi & sumber", label: "Metodologi" },
};

// Bottom tab bar (mobile) maps to five routes; other routes highlight the
// closest tab (Penduduk -> Beranda tab is left alone; Banding -> Provinsi).
const TAB_FOR = {
  "/": "#/",
  "/ekonomi": "#/ekonomi",
  "/sosial": "#/sosial",
  "/provinsi": "#/provinsi",
  "/banding": "#/provinsi",
  "/data": "#/data",
  "/penduduk": "#/",
  "/metodologi": "#/data",
};

const root = document.getElementById("page");
const nav = document.getElementById("main-nav");
const tabs = document.getElementById("tab-bar");

function currentPath() {
  const hash = window.location.hash || "#/";
  const path = hash.slice(1) || "/";
  return ROUTES[path] ? path : "/";
}

function render() {
  const path = currentPath();
  const route = ROUTES[path];
  document.title = `${route.title} · ARUNIKA — Statistik Indonesia`;
  for (const a of nav.querySelectorAll("a")) {
    const on = a.getAttribute("href") === `#${path}`;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  const tabHref = TAB_FOR[path];
  for (const a of tabs.querySelectorAll("a")) {
    const on = a.getAttribute("href") === tabHref;
    a.classList.toggle("active", on);
    if (on) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  route.render(root);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
