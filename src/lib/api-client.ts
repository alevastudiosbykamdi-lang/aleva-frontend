import { authStorage, initializeAuth } from "@/lib/auth-storage";

const BASE_URL = import.meta.env.VITE_API_BASE_URL;
const isAuthEndpoint = (endpoint: string) => endpoint.startsWith("/api/auth/") || endpoint.startsWith("/user/login") || endpoint.startsWith("/user/request-password-reset");

export async function apiFetch(endpoint: string, options: RequestInit = {}): Promise<Response> {
  if (!isAuthEndpoint(endpoint) && authStorage.getStatus() === "initializing") await initializeAuth();

  const headers = new Headers(options.headers);
  const token = authStorage.getToken();
  if (!isAuthEndpoint(endpoint) && token) headers.set("Authorization", `Bearer ${token}`);
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");

  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (response.status === 401 && !isAuthEndpoint(endpoint)) {
    authStorage.removeToken();
    window.dispatchEvent(new Event("aleva:auth-unauthorized"));
  }
  return response;
}

// Existing API consumers rely on inferred JSON response shapes.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function apiClient<T = any>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const response = await apiFetch(endpoint, options);
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;
  if (!response.ok) throw new Error(data?.message || `Request failed: ${response.status}`);
  return data as T;
}
