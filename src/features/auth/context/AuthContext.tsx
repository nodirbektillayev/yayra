import { env } from "@/config/env";
import { AuthContext } from "@/features/auth/context/AuthContextDef";
import type { AuthUser, LoginCredentials } from "@/features/auth/types";
import { api } from "@/lib/api";
import { clearAccessToken, setAccessToken } from "@/lib/token";
import { useAuthStore } from "@/store/authStore";
import { useCallback, useEffect, type ReactNode } from "react";

export function AuthProvider({ children }: { children: ReactNode }) {
  const {
    user,
    isAuthenticated,
    isLoading,
    setUser,
    setLoading,
    logout: storeLogout,
  } = useAuthStore();

  const refreshUser = useCallback(async () => {
    const me = await api.get<AuthUser>("/auth/me");
    setUser(me);
  }, [setUser]);

  useEffect(() => {
    if (env.BYPASS_AUTH) {
      setUser({
        id: 1,
        name: "Malika Karimova",
        email: "malika@yayra.uz",
        role: "Asoschi",
      });
      setLoading(false);
      return;
    }

    let cancelled = false;

    (async () => {
      try {
        await api.refreshSession();
        const me = await api.get<AuthUser>("/auth/me");
        if (!cancelled) setUser(me);
      } catch {
        if (!cancelled) storeLogout();
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [setUser, setLoading, storeLogout]);

  useEffect(() => {
    const onForcedLogout = () => storeLogout();
    window.addEventListener("auth:logout", onForcedLogout);
    return () => window.removeEventListener("auth:logout", onForcedLogout);
  }, [storeLogout]);

  const login = async (credentials: LoginCredentials) => {
    const { user, accessToken, expiresIn } = await api.post<{
      user: AuthUser;
      accessToken: string;
      expiresIn: number;
    }>("/auth/login", credentials);

    setAccessToken(accessToken, expiresIn);
    setUser(user);
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } catch {
      // Logout xatosiga e'tibor bermaymiz
    } finally {
      clearAccessToken();
      storeLogout();
    }
  };

  const clearError = () => {};

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        error: null,
        login,
        logout,
        refreshUser,
        clearError,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
