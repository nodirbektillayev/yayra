import { env } from "@/config/env";
import { endpoints } from "@/config/endpoints";
import { AuthContext } from "@/features/auth/context/AuthContextDef";
import type {
  AuthUser,
  LoginCredentials,
  LoginPayload,
} from "@/features/auth/types";
import { api, getErrorMessage } from "@/lib/api";
import { clearAccessToken, setAccessToken, setTokenScheme } from "@/lib/token";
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
        const raw = await api.post<unknown>(endpoints.auth.login, credentials);

        // Backend javobi:
        //   { token, tokenType, expiresIn, userId }
        // Ba'zilari esa { user, accessToken, expiresIn } yoki { data: {...} }
        // qaytaradi — hammasini qo'llab-quvvatlaymiz.
        const data = unwrapPayload(raw) as LoginPayload;

        const token = data.accessToken ?? data.token;

        if (token) {
          setTokenScheme(data.tokenType);
          setAccessToken(token, data.expiresIn ?? 3600);
        } else {
          // Token umuman kelmasa — cookie sessiyani yangilab olamiz
          await api.refreshSession();
        }

        // User javobda kelmasa — /auth/me orqali olamiz
        if (data.user) {
          setUser(data.user);
        } else {
          const me = await api.get<AuthUser>(endpoints.auth.me);
          setUser(me);
        }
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

/** Javob { data: {...} } ichida bo'lsa ichki obyektni qaytaradi. */
function unwrapPayload(raw: unknown): unknown {
  if (raw && typeof raw === "object" && "data" in raw) {
    const inner = (raw as { data: unknown }).data;
    if (inner && typeof inner === "object") return inner;
  }
  return raw;
}
