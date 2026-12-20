const HISTORY_STORAGE_KEY = "labellens_scan_history_v1";
const PROFILE_STORAGE_KEY = "labellens_user_profile_v1";

/**
 * API base URL.
 * - Local dev (Vite proxy): empty string → "/api/..." proxied to localhost:8000
 * - Production (Vercel + Railway): set VITE_API_BASE in Vercel env vars
 *   to the full Railway backend URL, e.g. https://labellens-backend.up.railway.app
 */
const API_BASE = import.meta.env.VITE_API_BASE
  ? import.meta.env.VITE_API_BASE.replace(/\/$/, "")
  : "";

function apiUrl(path) {
  return `${API_BASE}${path}`;
}

export const DEFAULT_PROFILE = {
  skin_type: "normal",
  allergies: [],
  frequency: "daily",
  quantity: "moderate",
};

export async function fetchHealth() {
  const res = await fetch(apiUrl("/api/health"));
  if (!res.ok) {
    throw new Error(`Health check failed (HTTP ${res.status})`);
  }
  return res.json();
}

export async function scanLabelImage({
  file,
  productName = "Scanned Product",
  categoryHint = "auto",
  profile = DEFAULT_PROFILE,
}) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("product_name", productName || "Scanned Product");
  formData.append("category_hint", categoryHint);
  formData.append("profile_json", JSON.stringify(profile));

  const res = await fetch(apiUrl("/api/scan"), {
    method: "POST",
    body: formData,
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({}));
    const detail = errPayload.detail;
    if (detail && typeof detail === "object") {
      const error = new Error(detail.message || "Could not read label image.");
      error.code = detail.code || "SCAN_ERROR";
      error.suggestion = detail.suggestion || "";
      throw error;
    }
    throw new Error(typeof detail === "string" ? detail : `Scan failed (HTTP ${res.status})`);
  }

  return res.json();
}

export async function analyzePastedText({
  productName = "Manual Label Entry",
  categoryHint = "auto",
  rawText,
  profile = DEFAULT_PROFILE,
}) {
  const res = await fetch(apiUrl("/api/analyze-text"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      product_name: productName || "Manual Label Entry",
      category_hint: categoryHint,
      raw_text: rawText,
      profile,
    }),
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({}));
    throw new Error(errPayload.detail || `Analysis failed (HTTP ${res.status})`);
  }

  return res.json();
}

export async function compareProductsApi(payload) {
  const res = await fetch(apiUrl("/api/compare"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errPayload = await res.json().catch(() => ({}));
    throw new Error(errPayload.detail || `Comparison failed (HTTP ${res.status})`);
  }

  return res.json();
}

export function getSavedHistory() {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveReportToHistory(report, thumbnail = null) {
  if (!report || !report.report_id) return;
  const previous = getSavedHistory().find((item) => item.report_id === report.report_id);
  const enriched = { ...report };
  // Keep an earlier product photo when a re-analysis arrives without one.
  if (!enriched.thumbnail && thumbnail) enriched.thumbnail = thumbnail;
  else if (previous?.thumbnail && !enriched.thumbnail) enriched.thumbnail = previous.thumbnail;
  const existing = getSavedHistory().filter((item) => item.report_id !== report.report_id);
  const updated = [enriched, ...existing].slice(0, 30);
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota errors
  }
}

export function getReportFromHistory(reportId) {
  return getSavedHistory().find((item) => item.report_id === reportId) || null;
}

export function deleteReportFromHistory(reportId) {
  const updated = getSavedHistory().filter((item) => item.report_id !== reportId);
  localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function clearHistory() {
  localStorage.removeItem(HISTORY_STORAGE_KEY);
}

export function getSavedProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    return raw ? { ...DEFAULT_PROFILE, ...JSON.parse(raw) } : { ...DEFAULT_PROFILE };
  } catch {
    return { ...DEFAULT_PROFILE };
  }
}

export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}
