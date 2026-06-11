export function money(n, dp = 2) {
  return "$" + Number(n || 0).toLocaleString("en-US", { minimumFractionDigits: dp, maximumFractionDigits: dp });
}

export function lbs(n) {
  return Number(n || 0).toLocaleString("en-US") + " lb";
}

export function shortLbs(n) {
  const v = Number(n || 0);
  if (v >= 1000) return (v / 1000).toLocaleString("en-US", { maximumFractionDigits: 0 }) + "K lb";
  return v.toLocaleString("en-US") + " lb";
}

export function compactMoney(n) {
  const v = Number(n || 0);
  if (Math.abs(v) >= 1_000_000) return "$" + (v / 1_000_000).toFixed(2) + "M";
  if (Math.abs(v) >= 1_000) return "$" + (v / 1_000).toFixed(1) + "K";
  return "$" + v.toFixed(0);
}

export function pct(n, dp = 0) {
  return Number(n || 0).toFixed(dp) + "%";
}

export function dateShort(d) {
  if (!d) return "—";
  return new Date(d).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}