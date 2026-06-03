import { apiFetch } from "./api.js";

export async function getMe() {
  return apiFetch("/api/auth/me");
}

export async function login(email, password) {
  return apiFetch("/api/auth/login", { method: "POST", body: { email, password } });
}

export async function signup({ name, email, password, city }) {
  return apiFetch("/api/auth/signup", { method: "POST", body: { name, email, password, city } });
}

export async function logout() {
  return apiFetch("/api/auth/logout", { method: "POST" });
}

