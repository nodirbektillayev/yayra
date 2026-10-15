import { env } from "@/config/env";
import { endpoints } from "@/config/endpoints";
import { AuthContext } from "@/features/auth/context/AuthContextDef";
import type { AuthUser, LoginCredentials, LoginPayload } from "@/features/auth/types";
import { api, getErrorMessage } from "@/lib/api";
import { clearAccessToken, setAccessToken } from "@/lib/token";
import { useAuthStore } from "@/store/authStore";
import { useCallback, useEffect, type ReactNode } from "react";

export function AuthProvider({ children }: { children: ReactNode }) {
  const {
    user,
    isAuthenticated,
    isLoading,
    error,
    setUser,
    setLoading,
    setError,
    clearError,
    logout: storeLogout,
  } = useAuthStore();

  const refreshUser = useCallback(async () => {
    const me = await api.get<AuthUser>(endpoints.auth.me);
    setUser(me);
  }, [setUser]);

  // Ilgari sessiya (httpOnly refresh cookie) orqali tiklash
  useEffect(() => {
    if (env.BYPASS_AUTH) {
      setUser({
        id: 1,
        name: "Malika Karimova",
        email: "malika@yayra.uz",
        role: "Asoschi",
      });
      return;
    }

    let cancelled = false;
    setLoading(true);

    void (async () => {
      try {
        await api.refreshSession();
        const me = await api.get<AuthUser>(endpoints.auth.me);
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

  // Token yangilashda muvaffaqiyatsiz bo'lsa majburan chiqish
  useEffect(() => {
    const onForcedLogout = () => storeLogout();
    window.addEventListener("auth:logout", onForcedLogout);
    return () => window.removeEventListener("auth:logout", onForcedLogout);
  }, [storeLogout]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      clearError();
      setLoading(true);
      try {
        const data = await api.post<LoginPayload>(
          endpoints.auth.login,
          credentials,
        );
        setAccessToken(data.accessToken, data.expiresIn);
        setUser(data.user);
      } catch (err) {
        const message = getErrorMessage(err);
        setError(message);
        throw new Error(message, { cause: err });
      } finally {
        setLoading(false);
      }
    },
    [clearError, setError, setLoading, setUser],
  );

  const logout = useCallback(async () => {
    try {
      await api.post(endpoints.auth.logout);
    } catch {
      // Serverda chiqish muvaffaqiyatsiz bo'lsa ham lokal holat tozalanadi
    } finally {
      clearAccessToken();
      storeLogout();
    }
  }, [storeLogout]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        error,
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