// Filtering and sorting for the deal finder.
// One job: given the deal list and the shopper's choices, return the deals
// to show, in order. Search matches the product title, store and category.
// The "best deals" sort weighs the discount first, then the dollars saved,
// so a 60%-off $30 pan outranks a 10%-off $2,000 laptop.

import { discountPct, saveAmount, verdict } from "./verdict.js";

export function uniqueValues(deals, field) {
  return [...new Set(deals.map((d) => d[field]))].sort();
}

export function filterDeals(deals, opts) {
  const q = (opts.query || "").trim().toLowerCase();
  return deals.filter((d) => {
    if (opts.category && opts.category !== "All" && d.category !== opts.category) return false;
    if (opts.store && opts.store !== "All" && d.store !== opts.store) return false;
    if (opts.minPct && discountPct(d) < opts.minPct) return false;
    if (opts.verdict && opts.verdict !== "All") {
      if (verdict(d).key !== opts.verdict) return false;
    }
    if (q) {
      const hay = (d.title + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, mode) {
  const list = [...deals];
  if (mode === "discount") {
    list.sort((a, b) => discountPct(b) - discountPct(a) || saveAmount(b) - saveAmount(a));
  } else if (mode === "savings") {
    list.sort((a, b) => saveAmount(b) - saveAmount(a) || discountPct(b) - discountPct(a));
  } else if (mode === "price-low") {
    list.sort((a, b) => a.price - b.price);
  } else if (mode === "price-high") {
    list.sort((a, b) => b.price - a.price);
  } else {
    // "best": discount first, then dollars saved — the default shopper view.
    list.sort((a, b) => discountPct(b) - discountPct(a) || saveAmount(b) - saveAmount(a));
  }
  return list;
}

// Cross-store comparison: the same product title sold at more than one store.
export function compareGroups(deals) {
  const byTitle = new Map();
  for (const d of deals) {
    const key = d.title.toLowerCase();
    if (!byTitle.has(key)) byTitle.set(key, []);
    byTitle.get(key).push(d);
  }
  return [...byTitle.values()].filter((g) => g.length > 1);
}
