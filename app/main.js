// ARUNIKA — main.js
// Hash router + shell wiring. No network, no framework: the whole site is
// static files, and every link below is a real route that renders a page.

import { renderHome, renderEkonomi, renderPenduduk, renderSosial, renderData, renderMetodologi } from "./views.js";

const ROUTES = {
  "/": { render: renderHome, title: "Beranda", label: "Beranda" },
  "/ekonomi": { render: renderEkonomi, title: "Ekonomi", label: "Ekonomi" },
  "/penduduk": { render: renderPenduduk, title: "Penduduk", label: "Penduduk" },
  "/sosial": { render: renderSosial, title: "Kesejahteraan sosial", label: "Sosial" },
  "/data": { render: renderData, title: "Semua indikator", label: "Data" },
  "/metodologi": { render: renderMetodologi, title: "Metodologi & sumber", label: "Metodologi" },
};

const root = document.getElementById("page");
const nav = document.getElementById("main-nav");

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
  route.render(root);
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
