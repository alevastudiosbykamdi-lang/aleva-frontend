export type AuthUser = { id: string; email: string; role: string; [key: string]: unknown };
export type AuthSession = { accessToken: string; tokenType?: string; expiresIn?: string | number; user: AuthUser };
export type AuthStatus = "initializing" | "ready";

const SESSION_KEY = "aleva_admin_session";
let accessToken: string | null = null;
let currentUser: AuthUser | null = null;
let status: AuthStatus = "initializing";
const listeners = new Set<() => void>();

function notify() { listeners.forEach((listener) => listener()); }
function clearStoredSession() {
  try { localStorage.removeItem(SESSION_KEY); } catch { /* storage can be unavailable */ }
}

export const authStorage = {
  getToken: () => accessToken,
  getUser: () => currentUser,
  getStatus: () => status,
  setSession: (session: AuthSession) => {
    accessToken = session.accessToken;
    currentUser = session.user;
    status = "ready";
    try { localStorage.setItem(SESSION_KEY, JSON.stringify({ accessToken, user: currentUser })); }
    catch { /* keep the active tab authenticated when storage is blocked */ }
    notify();
  },
  removeToken: () => {
    accessToken = null;
    currentUser = null;
    status = "ready";
    clearStoredSession();
    notify();
  },
  subscribe: (listener: () => void) => { listeners.add(listener); return () => listeners.delete(listener); },
};

export function initializeAuth(): Promise<boolean> {
  try {
    const stored = localStorage.getItem(SESSION_KEY);
    if (stored) {
      const session = JSON.parse(stored) as Partial<AuthSession>;
      if (session.accessToken && session.user) {
        accessToken = session.accessToken;
        currentUser = session.user;
      } else clearStoredSession();
    }
  } catch { clearStoredSession(); }
  status = "ready";
  notify();
  return Promise.resolve(Boolean(accessToken));
}

export async function logout(): Promise<void> {
  authStorage.removeToken();
}
