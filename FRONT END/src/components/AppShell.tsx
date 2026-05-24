import { Link, useRouterState } from "@tanstack/react-router";
import {
  Droplets,
  FileText,
  LayoutDashboard,
  Send,
  BarChart3,
  UserCircle2,
  LogIn,
  LogOut,
  Bell,
  AlertTriangle,
  ChevronDown,
  User,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth-mock";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { mode, user, setMode } = useAuth();
  const isRegistered = mode === "registered";

  const nav = [
    { to: "/", label: "Inicio", icon: Droplets },
    { to: "/reportar", label: "Reportar avería", icon: Send },
    ...(isRegistered
      ? ([
          { to: "/consumo", label: "Mi consumo", icon: BarChart3 },
          { to: "/mis-reportes", label: "Mis reportes", icon: FileText },
        ] as const)
      : ([{ to: "/mis-reportes", label: "Mis reportes", icon: FileText }] as const)),
  ];

  const adminNav = [
    { to: "/admin/reportes", label: "Reportes", icon: LayoutDashboard },
    { to: "/admin/notificaciones", label: "Notificaciones", icon: Bell },
    { to: "/admin/alertas-tempranas", label: "Alertas tempranas", icon: AlertTriangle },
  ] as const;

  return (
    <div className="min-h-screen flex w-full bg-background">
      <aside className="hidden lg:flex w-64 flex-col bg-sidebar text-sidebar-foreground">
        <div className="px-6 py-7 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-3">
            <div className="h-9 w-9 rounded-md bg-sidebar-primary/15 ring-1 ring-sidebar-primary/30 flex items-center justify-center">
              <Droplets className="h-5 w-5 text-sidebar-primary" />
            </div>
            <div>
              <p className="font-display text-lg leading-none">AguaCiudad</p>
              <p className="text-[11px] uppercase tracking-[0.18em] text-sidebar-foreground/60 mt-1">
                Servicio municipal
              </p>
            </div>
          </Link>
        </div>

        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          <p className="px-3 pb-2 text-[10px] uppercase tracking-[0.18em] text-sidebar-foreground/45 font-medium">
            Ciudadano
          </p>
          {nav.map((item) => {
            const Icon = item.icon;
            const active =
              item.to === "/" ? pathname === "/" : pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          <p className="px-3 pt-6 pb-2 text-[10px] uppercase tracking-[0.18em] text-sidebar-foreground/45 font-medium">
            Administrador
          </p>
          {adminNav.map((item) => {
            const Icon = item.icon;
            const active = pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors ${
                  active
                    ? "bg-sidebar-accent text-sidebar-accent-foreground"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-6 py-5 border-t border-sidebar-border text-[11px] text-sidebar-foreground/55">
          Atención 24/7 · 800 123 4567
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b border-border bg-card px-4 lg:px-8 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 lg:hidden">
            <Droplets className="h-5 w-5 text-accent" />
            <span className="font-display text-lg">AguaCiudad</span>
          </div>
          <div className="hidden lg:block" />
          <UserMenu
            mode={mode}
            userName={user.nombre}
            onToggle={() => setMode(isRegistered ? "guest" : "registered")}
          />
        </header>
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}

function UserMenu({
  mode,
  userName,
  onToggle,
}: {
  mode: "guest" | "registered";
  userName: string;
  onToggle: () => void;
}) {
  const registered = mode === "registered";
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  if (!registered) {
    return (
      <div className="flex items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-muted-foreground">
          <UserCircle2 className="h-4 w-4" />
          Invitado
        </div>
        <button
          onClick={onToggle}
          className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs hover:bg-secondary"
          title="Iniciar sesión (demo)"
        >
          <LogIn className="h-3.5 w-3.5" />
          Entrar
        </button>
      </div>
    );
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 rounded-full border border-success/40 bg-success/10 px-3 py-1.5 text-xs font-medium text-foreground hover:bg-success/15"
      >
        <UserCircle2 className="h-4 w-4 text-success" />
        <span>
          {userName} · <span className="text-success">Registrado</span>
        </span>
        <ChevronDown className="h-3.5 w-3.5 text-success" />
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-56 rounded-md border border-border bg-card shadow-lg z-50 py-1">
          <Link
            to="/perfil"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-secondary"
          >
            <User className="h-4 w-4 text-muted-foreground" /> Mi perfil
          </Link>
          <Link
            to="/consumo"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-secondary"
          >
            <BarChart3 className="h-4 w-4 text-muted-foreground" /> Mi consumo
          </Link>
          <Link
            to="/mis-reportes"
            onClick={() => setOpen(false)}
            className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-secondary"
          >
            <FileText className="h-4 w-4 text-muted-foreground" /> Mis reportes
          </Link>
          <div className="my-1 border-t border-border" />
          <button
            onClick={() => {
              setOpen(false);
              onToggle();
            }}
            className="flex w-full items-center gap-2 px-3 py-2 text-sm hover:bg-secondary text-left"
          >
            <LogOut className="h-4 w-4 text-muted-foreground" /> Cerrar sesión (demo)
          </button>
        </div>
      )}
    </div>
  );
}
