import React, { createContext, useContext, useState, useEffect } from "react";

type UserType = {
  id: number;
  nombre: string;
  email: string;
  telefono?: string;
  rol: string;
};

type AuthContextType = {
  user: UserType | null;
  mode: "guest" | "registered" | "admin";
  login: (userData: UserType) => void;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserType | null>(null);

  // Al cargar la app, verificamos si hay una sesión real activa en la BD
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (e) {
        localStorage.removeItem("user");
      }
    }
  }, []);

  const login = (userData: UserType) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  // Determinamos el rol dinámicamente según la base de datos
  const mode = user 
    ? (user.rol === "admin" ? "admin" : "registered") 
    : "guest";

  return (
    <AuthContext.Provider value={{ user, mode, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth debe usarse dentro de un AuthProvider");
  }
  return context;
}