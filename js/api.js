const BASE_URL = "http://localhost:4000";

async function request(endpoint, options = {}) {
  try {
    const response = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: { "Content-Type": "application/json", ...options.headers },
    });
    if (response.status === 204) return null;
    return await response.json();
  } catch (error) {
    console.error("API Connection Error:", error);
    return [];
  }
}

export const itemsApi = {
  getAll: () => request("/items"),
  create: (data) =>
    request("/items", { method: "POST", body: JSON.stringify(data) }),
  delete: (id) => request(`/items/${id}`, { method: "DELETE" }),
  update: (id, updates) =>
    request(`/items/${id}`, { method: "PATCH", body: JSON.stringify(updates) }),
};

export const adminApi = {
  verify: (password) => password === "admin123",
};
