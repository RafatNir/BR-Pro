// All communication with the Express backend goes through this file.
//
// BASE_URL is empty in development (Vite proxies /api to the backend) and is
// the deployed backend URL in production (set VITE_API_URL at build time).
const BASE_URL = import.meta.env.VITE_API_URL || "";

const TOKEN_KEY = "token";

export const getToken = () => localStorage.getItem(TOKEN_KEY);
export const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => localStorage.removeItem(TOKEN_KEY);

// Sends a request, attaches the JWT when we have one, and turns any error
// response into a thrown Error carrying the backend's message.
async function request(path, { method = "GET", body } = {}) {
  const headers = {};
  const token = getToken();

  if (body !== undefined) headers["Content-Type"] = "application/json";
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await response.json();
  } catch {
    // empty or non-JSON body
  }

  if (!response.ok) {
    const error = new Error(
      (data && data.message) || `Request failed (${response.status})`
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export const api = {
  // users
  register: (body) => request("/api/users/register", { method: "POST", body }),
  login: (body) => request("/api/users/login", { method: "POST", body }),
  getMe: () => request("/api/users/me"),
  updateUser: (id, body) => request(`/api/users/${id}`, { method: "PUT", body }),
  deleteUser: (id) => request(`/api/users/${id}`, { method: "DELETE" }),

  // business registrations
  listRegistrations: () => request("/api/registrations"),
  createRegistration: (body) =>
    request("/api/registrations", { method: "POST", body }),
  updateRegistration: (id, body) =>
    request(`/api/registrations/${id}`, { method: "PUT", body }),
  deleteRegistration: (id) =>
    request(`/api/registrations/${id}`, { method: "DELETE" }),
};
