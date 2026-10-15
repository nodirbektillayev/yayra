import { AuthContext } from "@/features/auth/context/AuthContextDef";
import type { AuthContextType } from "@/features/auth/types";
import { useContext } from "react";

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
