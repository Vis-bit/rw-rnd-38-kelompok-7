const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:3000").replace(/\/$/, "");
const TOKEN_KEY = "bncc_feedback_token";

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

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    ...(options.body !== undefined ? { "Content-Type": "application/json" } : {}),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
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
};
