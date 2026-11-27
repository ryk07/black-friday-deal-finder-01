// Deal finder app: renders the list, the filters and the deal detail pages.
// Routes are hash routes: #/ is the board, #/deal/<id> is one deal, and
// #/best is the board sorted by biggest discount. Everything is rendered
// from app/data.js; nothing is fetched from the network.

import { deals, CHECKED_LABEL } from "./data.js";
import { discountPct, saveAmount, verdict, isLowest, money } from "./verdict.js";
import { uniqueValues, filterDeals, sortDeals, compareGroups } from "./filters.js";

const app = document.getElementById("app");

const state = {
  query: "",
  category: "All",
  store: "All",
  minPct: 0,
  verdict: "All",
  sort: "best",
};

const CATEGORIES = ["All", ...uniqueValues(deals, "category")];
const STORES = ["All", ...uniqueValues(deals, "store")];
const DISCOUNT_BANDS = [
  { value: 0, label: "Any discount" },
  { value: 25, label: "25% off or more" },
  { value: 40, label: "40% off or more" },
  { value: 50, label: "50% off or more" },
];
const VERDICTS = [
  { value: "All", label: "Any verdict" },
  { value: "huge", label: "Huge deal" },
  { value: "strong", label: "Strong deal" },
  { value: "good", label: "Good price" },
  { value: "fair", label: "Fair deal" },
  { value: "routine", label: "Routine sale" },
];
const SORTS = [
  { value: "best", label: "Best deals first" },
  { value: "discount", label: "Biggest % off" },
  { value: "savings", label: "Biggest $ saved" },
  { value: "price-low", label: "Price: low to high" },
  { value: "price-high", label: "Price: high to low" },
];

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function auditFigures() {
  const pcts = deals.map(discountPct).sort((a, b) => a - b);
  const median = pcts[Math.floor(pcts.length / 2)];
  const strong = deals.filter((d) => discountPct(d) >= 40).length;
  const lowest = deals.filter(isLowest).length;
  const totalSaved = deals.reduce((s, d) => s + saveAmount(d), 0);
  return {
    count: deals.length,
    stores: new Set(deals.map((d) => d.store)).size,
    categories: new Set(deals.map((d) => d.category)).size,
    median,
    strong,
    lowest,
    totalSaved: Math.round(totalSaved),
  };
}

function auditStrip() {
  const f = auditFigures();
  return (
    `<section class="audit" aria-label="Verification summary">` +
    `<div class="audit-item"><b>${f.count}</b><span>deals verified</span></div>` +
    `<div class="audit-item"><b>${f.stores}</b><span>stores</span></div>` +
    `<div class="audit-item"><b>${f.categories}</b><span>categories</span></div>` +
    `<div class="audit-item"><b>${f.median}%</b><span>median discount</span></div>` +
    `<div class="audit-item"><b>${f.strong}</b><span>40% off or more</span></div>` +
    `<div class="audit-item"><b>${f.lowest}</b><span>lowest price yet</span></div>` +
    `<div class="audit-item"><b>$${f.totalSaved.toLocaleString("en-US")}</b><span>total savings</span></div>` +
    `<div class="audit-note">${esc(CHECKED_LABEL)} · every price read at its store or in a deals source naming the store</div>` +
    `</section>`
  );
}

function select(id, label, options, current) {
  const opts = options
    .map((o) => `<option value="${esc(o.value)}"${o.value === current ? " selected" : ""}>${esc(o.label)}</option>`)
    .join("");
  return `<label class="filter">${esc(label)}<select id="${id}" data-filter="${id}">${opts}</select></label>`;
}

function filterBar() {
  return (
    `<section class="filters" aria-label="Search and filters">` +
    `<label class="filter search">Search<input id="q" type="search" placeholder="Search a product, store or category…" value="${esc(state.query)}"></label>` +
    select("category", "Category", CATEGORIES.map((c) => ({ value: c, label: c })), state.category) +
    select("store", "Store", STORES.map((s) => ({ value: s, label: s })), state.store) +
    select("minPct", "Discount", DISCOUNT_BANDS, state.minPct) +
    select("verdict", "Verdict", VERDICTS, state.verdict) +
    select("sort", "Sort", SORTS, state.sort) +
    `</section>`
  );
}

function dealCard(d) {
  const v = verdict(d);
  const pct = discountPct(d);
  const low = isLowest(d) ? `<span class="badge-low">Lowest yet</span>` : "";
  return (
    `<article class="card">` +
    `<div class="card-top"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>` +
    `<h3><a href="#/deal/${esc(d.id)}">${esc(d.title)}</a></h3>` +
    `<div class="prices"><span class="price">${money(d.price)}</span>` +
    `<span class="was">${money(d.was)}</span>` +
    `<span class="pct">−${pct}%</span></div>` +
    `<div class="save">Save ${money(saveAmount(d))}</div>` +
    `<div class="verdict ${v.key}">${esc(v.label)} · ${esc(v.blurb)}</div>` +
    `${low}` +
    `<div class="card-foot"><a class="buy" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>` +
    `<span class="checked">Checked 27 Nov 2026</span></div>` +
    `</article>`
  );
}

function renderList() {
  const shown = sortDeals(filterDeals(deals, state), state.sort);
  const f = auditFigures();
  const top = sortDeals(deals, "best").slice(0, 3);
  const topHtml = top
    .map(
      (d, i) =>
        `<li><span class="rank">${i + 1}</span> <a href="#/deal/${esc(d.id)}">${esc(d.title)}</a> — <b>${money(d.price)}</b> at ${esc(d.store)} (−${discountPct(d)}%)</li>`,
    )
    .join("");
  app.innerHTML =
    auditStrip() +
    `<section class="top3"><h2>Top 3 deals right now</h2><ol>${topHtml}</ol></section>` +
    filterBar() +
    `<p class="count">Showing <b>${shown.length}</b> of ${f.count} verified deals</p>` +
    (shown.length
      ? `<div class="grid">${shown.map(dealCard).join("")}</div>`
      : `<p class="empty">No deals match those filters. Loosen the discount band or clear the search.</p>`) +
    `<p class="method">How we check: every price was read on Black Friday, 27 Nov 2026, at the store or in a deals roundup that names the store. The discount is computed from the two prices, so it always adds up. “Lowest yet” means the source called it the lowest price on record. Prices move all day — confirm at checkout.</p>`;
  bindFilters();
}

function renderDetail(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    app.innerHTML = auditStrip() + `<p class="empty">That deal is not in this finder. <a href="#/">Back to all deals</a></p>`;
    return;
  }
  const v = verdict(d);
  const pct = discountPct(d);
  const group = compareGroups(deals).find((g) => g.some((x) => x.id === id));
  let compareHtml = "";
  if (group && group.length > 1) {
    const rows = sortDeals(group, "price-low")
      .map(
        (g) =>
          `<tr${g.id === id ? ' class="here"' : ""}><td>${esc(g.store)}</td><td>${money(g.price)}</td><td>${money(g.was)}</td><td>−${discountPct(g)}%</td><td>${g.id === id ? "This deal" : `<a href="#/deal/${esc(g.id)}">View</a>`}</td></tr>`,
      )
      .join("");
    compareHtml =
      `<section class="compare"><h2>Same product, compared across stores</h2>` +
      `<table><thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th><th></th></tr></thead><tbody>${rows}</tbody></table></section>`;
  }
  app.innerHTML =
    auditStrip() +
    `<p class="back"><a href="#/">← All deals</a></p>` +
    `<article class="detail">` +
    `<div class="card-top"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>` +
    `<h2>${esc(d.title)}</h2>` +
    `<div class="prices big"><span class="price">${money(d.price)}</span>` +
    `<span class="was">${money(d.was)}</span><span class="pct">−${pct}%</span></div>` +
    `<div class="save big">You save ${money(saveAmount(d))}</div>` +
    `<div class="verdict ${v.key} big">${esc(v.label)} — ${esc(v.blurb)}</div>` +
    (isLowest(d) ? `<p class="badge-low big">Lowest yet — the source calls this the lowest price on record.</p>` : "") +
    `<p class="evidence"><b>Why we believe it:</b> ${esc(d.note)}</p>` +
    `<p class="source"><b>Source:</b> ${esc(d.source)}<br><b>${esc(CHECKED_LABEL)}</b></p>` +
    `<a class="buy big" href="${esc(d.url)}" target="_blank" rel="noopener">View this product at ${esc(d.store)} ↗</a>` +
    `<p class="warn">Prices move all day on Black Friday — confirm the price at checkout before you pay.</p>` +
    `</article>` +
    compareHtml;
}

function bindFilters() {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => {
      state.query = q.value;
      renderListKeepFocus();
    });
  }
  for (const id of ["category", "store", "minPct", "verdict", "sort"]) {
    const el = document.getElementById(id);
    if (!el) continue;
    el.addEventListener("change", () => {
      if (id === "minPct") state.minPct = Number(el.value);
      else state[id] = el.value;
      renderList();
    });
  }
}

function renderListKeepFocus() {
  const pos = document.getElementById("q").selectionStart;
  renderList();
  const q = document.getElementById("q");
  q.focus();
  q.setSelectionRange(pos, pos);
}

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) renderDetail(m[1]);
  else renderList();
}

window.addEventListener("hashchange", route);
route();
