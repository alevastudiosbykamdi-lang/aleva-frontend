import { useEffect, useSyncExternalStore } from "react";
import { useNavigate } from "react-router-dom";
import { authStorage, initializeAuth } from "@/lib/auth-storage";
import { AuthContext } from "@/components/auth-context";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const status = useSyncExternalStore(authStorage.subscribe, authStorage.getStatus, authStorage.getStatus);
  const navigate = useNavigate();
  useEffect(() => {
    void initializeAuth();
    const onUnauthorized = () => navigate("/", { replace: true });
    window.addEventListener("aleva:auth-unauthorized", onUnauthorized);
    return () => window.removeEventListener("aleva:auth-unauthorized", onUnauthorized);
  }, [navigate]);
  if (status === "initializing") return <div role="status" className="min-h-screen grid place-items-center">Loading…</div>;
  return <AuthContext.Provider value={status === "ready"}>{children}</AuthContext.Provider>;
}
