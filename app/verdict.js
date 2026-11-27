// Deal verdicts: the honest "is it really a deal" signal.
// The discount is computed from the two prices, never typed in by hand, so
// the percentage on screen always matches the prices shown. The bands follow
// Adobe's 2026 forecast peaks (about 30% off electronics, 23% off TVs) and
// the guide's own benchmarks: a cut far above the forecast peak is strong,
// a cut near it is good, a small cut is fair, and a token cut is routine.
// A deal is only called a "lowest" when its evidence note says so.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function saveAmount(deal) {
  return Math.max(0, deal.was - deal.price);
}

// Returns { key, label, blurb } — key is a CSS class suffix.
export function verdict(deal) {
  const pct = discountPct(deal);
  const note = (deal.note || "").toLowerCase();
  if (pct >= 50) {
    return {
      key: "huge",
      label: "Huge deal",
      blurb: pct + "% off — far above the Black Friday peak.",
    };
  }
  if (pct >= 40) {
    return {
      key: "strong",
      label: "Strong deal",
      blurb: pct + "% off — well above the seasonal peak.",
    };
  }
  if (pct >= 25) {
    return {
      key: "good",
      label: "Good price",
      blurb: pct + "% off — around the forecast peak for its category.",
    };
  }
  if (pct >= 15) {
    return {
      key: "fair",
      label: "Fair deal",
      blurb: pct + "% off — a real cut, but not a record.",
    };
  }
  return {
    key: "routine",
    label: "Routine sale",
    blurb: pct + "% off — barely a cut. Only buy if you need it now.",
  };
}

export function isLowest(deal) {
  const note = (deal.note || "").toLowerCase();
  return note.includes("lowest") || note.includes("all-time low");
}

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}
