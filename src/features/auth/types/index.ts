import type { AuthUser, LoginCredentials, LoginPayload } from "@/types/api";

export type { AuthUser };

export interface RegisterData {
  username: string;
  password: string;
  name: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn: number;
}

export interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
}

export interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  clearError: () => void;
}

export type AuthAction =
  | { type: "AUTH_START" }
  | { type: "AUTH_SUCCESS"; payload: { user: AuthUser; tokens: AuthTokens } }
  | { type: "AUTH_FAILURE"; payload: string }
  | { type: "AUTH_LOGOUT" }
  | { type: "AUTH_UPDATE_USER"; payload: Partial<AuthUser> }
  | { type: "AUTH_CLEAR_ERROR" };

export type { LoginCredentials, LoginPayload };
