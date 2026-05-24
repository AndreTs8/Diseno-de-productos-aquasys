import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export type AuthMode = "guest" | "registered";
export type MockUser = {
  nombre: string;
  telefono: string;
  email: string;
  colonia: string;
  direccion: string;
};

const DEFAULT_USER: MockUser = {
  nombre: "María González",
  telefono: "55 1234 5678",
  email: "maria.g@correo.mx",
  colonia: "Centro",
  direccion: "Av. Constitución 1245",
};

type Ctx = {
  mode: AuthMode;
  user: MockUser;
  setMode: (m: AuthMode) => void;
  updateUser: (patch: Partial<MockUser>) => void;
};

const AuthCtx = createContext<Ctx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<AuthMode>("guest");
  const [user, setUser] = useState<MockUser>(DEFAULT_USER);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const storedMode = localStorage.getItem("ac_mode");
    if (storedMode === "registered" || storedMode === "guest") setModeState(storedMode);
    const storedProfile = localStorage.getItem("ac_profile");
    if (storedProfile) {
      try {
        setUser({ ...DEFAULT_USER, ...JSON.parse(storedProfile) });
      } catch {
        /* ignore */
      }
    }
  }, []);

  const setMode = (m: AuthMode) => {
    setModeState(m);
    if (typeof window !== "undefined") localStorage.setItem("ac_mode", m);
  };

  const updateUser = (patch: Partial<MockUser>) => {
    setUser((prev) => {
      const next = { ...prev, ...patch };
      if (typeof window !== "undefined") {
        localStorage.setItem("ac_profile", JSON.stringify(next));
      }
      return next;
    });
  };

  return (
    <AuthCtx.Provider value={{ mode, user, setMode, updateUser }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx)
    return {
      mode: "guest" as AuthMode,
      user: DEFAULT_USER,
      setMode: () => {},
      updateUser: () => {},
    };
  return ctx;
}
