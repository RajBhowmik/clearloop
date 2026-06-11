// Deterministic cost-delta calculator.
// Compares virgin-resin spot cost against ClearLoop fixed landed price,
// then projects per-SKU margin impact across the supplier's SKU count.

export function computeCostDelta({ annualVolumeLb, skuCount, virginSpotPerLb, clearloopPerLb }) {
  const vol = Number(annualVolumeLb) || 0;
  const skus = Math.max(1, Number(skuCount) || 1);
  const virgin = Number(virginSpotPerLb) || 0;
  const clearloop = Number(clearloopPerLb) || 0;

  const virginAnnualCost = vol * virgin;
  const clearloopAnnualCost = vol * clearloop;
  const annualSavings = virginAnnualCost - clearloopAnnualCost;

  const deltaPerLb = virgin - clearloop;
  const pctBelowSpot = virgin > 0 ? (deltaPerLb / virgin) * 100 : 0;

  // Per-SKU margin impact: savings distributed evenly across SKUs.
  const perSkuMarginImpact = annualSavings / skus;
  const volumePerSku = vol / skus;

  return {
    virginAnnualCost: round2(virginAnnualCost),
    clearloopAnnualCost: round2(clearloopAnnualCost),
    annualSavings: round2(annualSavings),
    deltaPerLb: round4(deltaPerLb),
    pctBelowSpot: round2(pctBelowSpot),
    perSkuMarginImpact: round2(perSkuMarginImpact),
    volumePerSku: round2(volumePerSku),
  };
}

// Assign an MOQ tranche based on annual volume.
export function pickTier(tiers, annualVolumeLb) {
  const vol = Number(annualVolumeLb) || 0;
  const sorted = [...tiers].sort((a, b) => a.minLb - b.minLb);
  for (const t of sorted) {
    if (vol >= t.minLb && vol <= t.maxLb) return t;
  }
  // Below the smallest tranche → smallest; above the largest → largest.
  if (sorted.length === 0) return null;
  if (vol < sorted[0].minLb) return sorted[0];
  return sorted[sorted.length - 1];
}

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}
function round4(n) {
  return Math.round((Number(n) + Number.EPSILON) * 10000) / 10000;
}