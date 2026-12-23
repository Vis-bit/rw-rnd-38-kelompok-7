const API_BASE = (
  import.meta.env.VITE_API_URL || "http://localhost:3000"
).replace(/\/$/, "");
const TOKEN_KEY = "bncc_feedback_token";
const GUEST_KEY = "bncc_guest_id";

export function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

// A stable anonymous id for this browser, so guest feedback in the DB can be
// grouped and later claimed by the account the guest signs into.
export function getGuestId() {
  let id = localStorage.getItem(GUEST_KEY);
  if (!id) {
    id =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID()
        : `guest-${Date.now()}-${Math.random().toString(16).slice(2)}`;
    localStorage.setItem(GUEST_KEY, id);
  }
  return id;
}

export function clearGuestId() {
  localStorage.removeItem(GUEST_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body !== undefined
      ? { "Content-Type": "application/json" }
      : {}),
    ...(token
      ? { Authorization: `Bearer ${token}` }
      : { "X-Guest-Id": getGuestId() }),
    ...options.headers,
  };

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 204) {
    return null;
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) {
    const message =
      data?.message ||
      data?.errors?.[0]?.message ||
      `Request failed (${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    error.data = data;
    throw error;
  }

  return data;
}

export const api = {
  login: (payload) =>
    request("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  register: (payload) =>
    request("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => request("/api/auth/me"),

  listFeedback: ({ status, q } = {}) => {
    const params = new URLSearchParams();
    if (status && status !== "all") params.set("status", status);
    if (q && q.trim()) params.set("q", q.trim());
    const qs = params.toString();
    return request(`/api/feedback${qs ? `?${qs}` : ""}`);
  },
  createFeedback: (payload) =>
    request("/api/feedback", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateFeedback: (id, payload) =>
    request(`/api/feedback/${id}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  deleteFeedback: (id) =>
    request(`/api/feedback/${id}`, {
      method: "DELETE",
    }),
  claimGuestFeedback: (guestId) =>
    request("/api/feedback/claim", {
      method: "POST",
      body: JSON.stringify({ guestId }),
    }),
};
