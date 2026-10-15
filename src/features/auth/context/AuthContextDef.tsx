import type { AuthContextType } from "@/features/auth/types";
import { createContext } from "react";

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);
