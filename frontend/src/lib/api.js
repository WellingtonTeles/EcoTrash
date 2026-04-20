const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "";

async function request(path, options = {}) {
  const token = options.token || localStorage.getItem("ecotrash_token");
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
    ...options,
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok) {
    const message =
      payload?.error || "Falha de conexao com servico remoto. Tente novamente.";
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }

  return payload;
}

export async function fetchCategories() {
  return request("/api/categories");
}

export async function fetchPointsByCategory(slug) {
  return request(`/api/points?category=${encodeURIComponent(slug)}&status=approved`);
}

export async function fetchPublicPoints({ category, limit = 80 } = {}) {
  const params = new URLSearchParams();
  params.set("status", "approved");
  params.set("limit", String(limit));
  if (category) params.set("category", category);
  return request(`/api/points?${params.toString()}`);
}

export async function register(payload) {
  return request("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function login(payload) {
  return request("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function authWithGoogle(payloadOrCredential) {
  const payload =
    typeof payloadOrCredential === "string"
      ? { credential: payloadOrCredential }
      : payloadOrCredential;
  return request("/api/auth/google", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchMe(token) {
  return request("/api/auth/me", { token });
}

export async function createCollectionPoint(payload) {
  return request("/api/points", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function fetchMyPoints() {
  return request("/api/points/me/list");
}

export async function fetchPendingPoints() {
  return request("/api/admin/pending-points");
}

export async function approvePoint(pointId) {
  return request(`/api/points/${pointId}/approve`, { method: "PATCH" });
}

export async function rejectPoint(pointId) {
  return request(`/api/points/${pointId}/reject`, { method: "PATCH" });
}

export async function fetchAuditLogs(limit = 100) {
  return request(`/api/admin/audit-logs?limit=${limit}`);
}
