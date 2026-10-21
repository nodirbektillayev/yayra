import { env } from "@/config/env";
import { endpoints } from "@/config/endpoints";
import { AuthContext } from "@/features/auth/context/AuthContextDef";
import type {
  AuthUser,
  LoginCredentials,
  LoginPayload,
} from "@/features/auth/types";
import { api, getErrorMessage } from "@/lib/api";
import {
  clearAccessToken,
  getAccessToken,
  isTokenExpired,
  parseJwt,
  setAccessToken,
  setTokenScheme,
  type JwtPayload,
} from "@/lib/token";
import { useAuthStore } from "@/store/authStore";
import type { Admin, User } from "@/types/api";
import axios from "axios";
import { useCallback, useEffect, type ReactNode } from "react";

const USER_KEY = "auth:user";

function loadStoredUser(): AuthUser | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  } catch {
    return null;
  }
}

function saveStoredUser(user: AuthUser) {
  try {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  } catch {
    // ignore
  }
}

function clearStoredUser() {
  try {
    localStorage.removeItem(USER_KEY);
  } catch {
    // ignore
  }
}

function buildUser({
  data,
  jwt,
  credentials,
}: {
  data?: LoginPayload;
  jwt?: JwtPayload | null;
  credentials?: LoginCredentials;
}): AuthUser {
  if (data?.user) return data.user;

  const rawUsername =
    jwt?.username ??
    (typeof jwt?.sub === "string" ? jwt.sub : undefined) ??
    credentials?.username ??
    "admin";

  const isEmail =
    credentials?.username?.includes("@") ||
    (typeof jwt?.sub === "string" && jwt.sub.includes("@"));

  const email =
    (data as { email?: string })?.email ??
    jwt?.email ??
    (isEmail
      ? (credentials?.username ?? (jwt?.sub as string))
      : `${rawUsername}@yayra.uz`);

  const rawRole =
    (data as { role?: string })?.role ??
    jwt?.role ??
    (Array.isArray(jwt?.roles) ? jwt.roles[0] : (jwt?.roles as string)) ??
    (Array.isArray(jwt?.authorities)
      ? typeof jwt.authorities[0] === "string"
        ? jwt.authorities[0]
        : jwt.authorities[0]?.authority
      : undefined) ??
    "Asoschi";

  const userId =
    data?.userId ??
    (typeof jwt?.userId === "number" || typeof jwt?.userId === "string"
      ? jwt.userId
      : undefined) ??
    (typeof jwt?.id === "number" || typeof jwt?.id === "string"
      ? jwt.id
      : undefined) ??
    1;

  const displayName =
    (data as { name?: string })?.name ??
    jwt?.name ??
    rawUsername.charAt(0).toUpperCase() + rawUsername.slice(1);

  return {
    id: userId,
    name: displayName,
    username: rawUsername,
    email,
    role: rawRole,
  };
}

async function fetchEnrichedProfile(
  id: number | string,
): Promise<Partial<AuthUser> | null> {
  try {
    const admin = await api.get<Admin>(endpoints.admins.detail(id));
    if (admin) {
      const fullName = [admin.firstName, admin.lastName]
        .filter(Boolean)
        .join(" ");
      return {
        id: admin.id,
        name: fullName || "Admin",
        firstName: admin.firstName,
        lastName: admin.lastName,
        middleName: admin.middleName,
        email: admin.email,
        phone: admin.phone,
        role: admin.role ?? "Asoschi",
        avatar: admin.avatar,
      };
    }
  } catch {
    // admin endpoint bo'lmasa user endpointini tekshiramiz
    try {
      const user = await api.get<User>(endpoints.users.detail(id));
      if (user) {
        const fullName = [user.firstName, user.lastName]
          .filter(Boolean)
          .join(" ");
        return {
          id: user.id,
          name: fullName || "Foydalanuvchi",
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phone: user.phone,
          role: user.role ?? "Foydalanuvchi",
          avatar: user.avatar,
        };
      }
    } catch {
      return null;
    }
  }
  return null;
}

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
    // Backendda /auth/me yo'q, shu sababli bu blok ishlatilmaydi

    const current = useAuthStore.getState().user ?? loadStoredUser();
    if (current?.id) {
      const enriched = await fetchEnrichedProfile(current.id);
      if (enriched) {
        const merged: AuthUser = { ...current, ...enriched };
        saveStoredUser(merged);
        setUser(merged);
        return;
      }
    }

    const stored = loadStoredUser();
    if (stored) setUser(stored);
  }, [setUser]);

  // Ilova yuklanganda sessiyani HttpOnly refresh cookie orqali tiklash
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

    const restoreSession = async () => {
      let token = getAccessToken();
      if (!token || isTokenExpired()) {
        clearAccessToken();
        try {
          await api.refreshSession();
          token = getAccessToken();
        } catch (error) {
          clearAccessToken();
          storeLogout();
          if (axios.isAxiosError(error) && error.response?.status === 401) {
            clearStoredUser();
          } else {
            setError(getErrorMessage(error));
          }
          setLoading(false);
          return;
        }
      }

      const stored = loadStoredUser();
      if (!token || isTokenExpired()) {
        clearStoredUser();
        clearAccessToken();
        storeLogout();
        setLoading(false);
        return;
      }

      if (stored) {
        setUser(stored);
        if (stored.id) {
          void fetchEnrichedProfile(stored.id).then((enriched) => {
            if (enriched) {
              const merged: AuthUser = { ...stored, ...enriched };
              saveStoredUser(merged);
              setUser(merged);
            }
          });
        }
      } else {
        const jwt = parseJwt(token);
        const built = buildUser({ jwt });
        saveStoredUser(built);
        setUser(built);
      }

      setLoading(false);
    };

    void restoreSession();
  }, [setUser, setLoading, setError, storeLogout]);

  useEffect(() => {
    const onForcedLogout = () => {
      clearStoredUser();
      storeLogout();
    };
    window.addEventListener("auth:logout", onForcedLogout);
    return () => window.removeEventListener("auth:logout", onForcedLogout);
  }, [storeLogout]);

  const login = useCallback(
    async (credentials: LoginCredentials) => {
      clearError();
      setLoading(true);
      try {
        const raw = await api.post<unknown>(endpoints.auth.login, credentials);
        const data = unwrapPayload(raw) as LoginPayload;

        const token =
          data.accessToken ?? data.token ?? (data as { jwt?: string }).jwt;

        if (!token) {
          throw new Error("Serverdan kirish tokeni olinmadi");
        }

        setTokenScheme(data.tokenType);
        const jwt = parseJwt(token);
        const expiresIn =
          data.expiresIn ??
          (jwt?.exp
            ? Math.max(0, jwt.exp - Math.floor(Date.now() / 1000))
            : 86400);

        setAccessToken(token, expiresIn);

        // /auth/me yo'q bo'lsa ham foydalanuvchi ma'lumotlarini aniq yig'ish
        const nextUser = buildUser({
          data,
          jwt,
          credentials,
        });

        saveStoredUser(nextUser);
        setUser(nextUser);

        // Orqa fonda mavjud bo'lsa admin/user ma'lumotlarini boyitish
        if (nextUser.id) {
          void fetchEnrichedProfile(nextUser.id).then((enriched) => {
            if (enriched) {
              const merged: AuthUser = { ...nextUser, ...enriched };
              saveStoredUser(merged);
              setUser(merged);
            }
          });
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
      // Serverda logout xato bersa ham lokal holat tozalanadi
    } finally {
      clearAccessToken();
      clearStoredUser();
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

function unwrapPayload(raw: unknown): unknown {
  if (raw && typeof raw === "object" && "data" in raw) {
    const inner = (raw as { data: unknown }).data;
    if (inner && typeof inner === "object") return inner;
  }
  return raw;
}
