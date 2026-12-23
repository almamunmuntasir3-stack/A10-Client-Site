import { getAccessToken } from "./auth-client.js";

function pickApiBase(...values) {
  for (const v of values) {
    const url = String(v || "").trim().replace(/\/+$/, "");
    if (!url) continue;
    // A localhost base baked into a production build would send every browser
    // request to the visitor's own machine — skip it and use the next candidate.
    if (process.env.NODE_ENV === "production") {
      try {
        const { hostname } = new URL(url);
        if (hostname === "localhost" || hostname === "127.0.0.1") continue;
      } catch {
        continue;
      }
    }
    return url;
  }
  return "http://localhost:8000";
}

export const API_BASE = pickApiBase(process.env.NEXT_PUBLIC_API_BASE_URL, process.env.NEXT_PUBLIC_SERVER_URL);

/** Centralized Express API client. Attaches a fresh Better Auth JWT per protected call. */
export async function apiFetch(path, { auth = true, ...options } = {}) {
  const headers = { ...(options.headers || {}) };
  let body = options.body;
  if (body && !(body instanceof FormData)) {
    headers["Content-Type"] = headers["Content-Type"] || "application/json";
    body = typeof body === "string" ? body : JSON.stringify(body);
  }
  if (auth) {
    const token = await getAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }
  const url = `${API_BASE}${path.startsWith("/") ? path : `/${path}`}`;
  let res;
  try {
    res = await fetch(url, { ...options, body, headers });
  } catch (cause) {
    // TypeError "Failed to fetch" = server unreachable or CORS blocked the
    // browser. Log the exact target so this is diagnosable from the console.
    console.error(`[api] ${options.method || "GET"} ${url} failed — backend unreachable or CORS rejected this origin (API base: ${API_BASE}).`, cause);
    const err = new Error(`Could not reach the API server at ${API_BASE}. Check that the backend is running and allows this origin (CORS).`);
    err.code = "API_UNREACHABLE";
    err.cause = cause;
    throw err;
  }
  let json = null;
  try { json = await res.json(); } catch { json = null; }
  if (!res.ok) {
    const err = new Error(json?.message || `Request failed (${res.status})`);
    err.status = res.status;
    err.data = json?.data;
    err.code = json?.data?.code;
    throw err;
  }
  return json?.data ?? json;
}

export async function publicFetch(path, options = {}) {
  return apiFetch(path, { ...options, auth: false });
}
