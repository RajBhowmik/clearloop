// Single network module for the frontend. Components import from here only.

const BASE = "/api";

function token() {
  return localStorage.getItem("cl_token") || "";
}

async function request(path, { method = "GET", body, auth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (auth && token()) headers.Authorization = `Bearer ${token()}`;
  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status})`;
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return data;
}

// Download a binary file (PDF/CSV) from an authenticated endpoint.
async function download(path, filename) {
  const res = await fetch(`${BASE}${path}`, {
    headers: token() ? { Authorization: `Bearer ${token()}` } : {},
  });
  if (!res.ok) {
    let message = `Export failed (${res.status})`;
    try {
      const data = await res.json();
      if (data.error) message = data.error;
    } catch { /* binary or empty */ }
    throw new Error(message);
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

// ── Auth ──
export const register = (body) => request("/auth/register", { method: "POST", body });
export const login = (body) => request("/auth/login", { method: "POST", body });
export const getMe = () => request("/auth/me", { auth: true });

// ── Reference data ──
export const getTiers = () => request("/tiers");
export const getGrades = () => request("/grades");
export const getSpotPrices = () => request("/spot-prices");

// ── Calculator ──
export const computeDelta = (body) => request("/calculator/compute", { method: "POST", body });
export const listScenarios = () => request("/calculator/scenarios", { auth: true });
export const saveScenario = (body) => request("/calculator/scenarios", { method: "POST", body, auth: true });
export const deleteScenario = (id) => request(`/calculator/scenarios/${id}`, { method: "DELETE", auth: true });
export const exportScenario = (id) => download(`/calculator/scenarios/${id}/export`, `business-case-${id.slice(0, 8)}.pdf`);

// ── Contracts ──
export const listContracts = () => request("/contracts", { auth: true });
export const createContract = (body) => request("/contracts", { method: "POST", body, auth: true });
export const getContract = (id) => request(`/contracts/${id}`, { auth: true });
export const updateContract = (id, body) => request(`/contracts/${id}`, { method: "PUT", body, auth: true });
export const deleteContract = (id) => request(`/contracts/${id}`, { method: "DELETE", auth: true });
export const exportContract = (id) => download(`/contracts/${id}/document`, `contract-${id.slice(0, 8)}.pdf`);

// ── Compliance ──
export const listCompliance = () => request("/compliance", { auth: true });
export const createCompliance = (body) => request("/compliance", { method: "POST", body, auth: true });
export const deleteCompliance = (id) => request(`/compliance/${id}`, { method: "DELETE", auth: true });
export const exportCompliance = (id) => download(`/compliance/${id}/export`, `compliance-${id.slice(0, 8)}.pdf`);

// ── Audit ──
export const listAudit = () => request("/audit", { auth: true });
export const createAudit = (body) => request("/audit", { method: "POST", body, auth: true });
export const exportAudit = (id, quarter) => download(`/audit/${id}/export`, `audit-${quarter || id.slice(0, 8)}.csv`);