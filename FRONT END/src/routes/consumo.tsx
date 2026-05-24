import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/lib/auth-mock";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Sparkles,
  TrendingDown,
  AlertCircle,
  Droplets,
  Lock,
  Bell,
  CheckCircle2,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  createNotification,
  getNotificationsForCliente,
  onNotificationsChange,
  type AppNotification,
} from "@/lib/notifications-store";

export const Route = createFileRoute("/consumo")({
  head: () => ({
    meta: [
      { title: "Mi panel de consumo — AguaCiudad" },
      {
        name: "description",
        content:
          "Visualiza tu historial de consumo de agua, compara con tu colonia y recibe alertas cuando rebases tu límite.",
      },
    ],
  }),
  component: ConsumoPage,
});

const historial = [
  { mes: "Nov", litros: 13800 },
  { mes: "Dic", litros: 14200 },
  { mes: "Ene", litros: 14000 },
  { mes: "Feb", litros: 15000 },
  { mes: "Mar", litros: 16000 },
  { mes: "Abr (Actual)", litros: 14500 },
];

const consumoActual = 14500;
const promedioBarrio = 16200;
const LIMIT_KEY = "ac_consumo_limit";

function ConsumoPage() {
  const { mode, user } = useAuth();
  const [limit, setLimit] = useState(16000);
  const [notifs, setNotifs] = useState<AppNotification[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = localStorage.getItem(LIMIT_KEY);
    if (stored) setLimit(Number(stored));
  }, []);

  useEffect(() => {
    if (mode !== "registered") return;
    const refresh = () =>
      setNotifs(
        getNotificationsForCliente(user.nombre).filter(
          (n) => n.kind === "alerta_consumo",
        ),
      );
    refresh();
    return onNotificationsChange(refresh);
  }, [mode, user.nombre]);

  function saveLimit(v: number) {
    setLimit(v);
    if (typeof window !== "undefined") localStorage.setItem(LIMIT_KEY, String(v));
  }

  const diffBarrio = Math.round(((consumoActual - promedioBarrio) / promedioBarrio) * 100);
  const ratioLimit = consumoActual / limit;
  const estadoLimite: "ok" | "cerca" | "rebasado" =
    ratioLimit >= 1 ? "rebasado" : ratioLimit >= 0.9 ? "cerca" : "ok";

  function emitirAlerta() {
    if (mode !== "registered") return;
    createNotification({
      kind: "alerta_consumo",
      cliente: user.nombre,
      colonia: user.colonia,
      titulo:
        estadoLimite === "rebasado"
          ? "Has rebasado tu límite mensual"
          : "Estás cerca de tu límite mensual",
      mensaje: `Tu consumo actual (${consumoActual.toLocaleString(
        "es-MX",
      )} L) representa el ${(ratioLimit * 100).toFixed(0)}% de tu límite (${limit.toLocaleString(
        "es-MX",
      )} L).`,
    });
  }

  if (mode !== "registered") {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-6 py-24 text-center">
          <div className="mx-auto h-14 w-14 rounded-full bg-secondary flex items-center justify-center">
            <Lock className="h-6 w-6 text-muted-foreground" />
          </div>
          <h1 className="mt-6 font-display text-3xl">Solo para usuarios registrados</h1>
          <p className="mt-3 text-muted-foreground">
            Inicia sesión para acceder a tu historial de consumo, comparativas con tu colonia y
            alertas de límite.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Volver al inicio
          </Link>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-6 lg:px-10 py-10">
        <p className="text-xs uppercase tracking-[0.22em] text-accent font-medium">
          Mi panel de consumo
        </p>
        <h1 className="mt-3 font-display text-4xl">Hola, {user.nombre.split(" ")[0]}</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          Visualiza tu historial de agua y gestiona tus alertas predictivas.
        </p>

        <div className="mt-10 grid md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-medium">
                Consumo actual (este mes)
              </p>
              <Droplets className="h-4 w-4 text-accent" />
            </div>
            <p className="mt-4 font-display text-4xl text-foreground">
              {consumoActual.toLocaleString("es-MX")}{" "}
              <span className="text-xl text-muted-foreground">L</span>
            </p>
            <div className="mt-4 flex items-start gap-2 rounded-md bg-success/10 border border-success/30 p-3">
              <Sparkles className="h-4 w-4 text-success shrink-0 mt-0.5" />
              <p className="text-xs leading-relaxed text-foreground/80">
                <span className="font-medium text-success">IA:</span> Estás un{" "}
                <span className="font-medium">
                  {Math.abs(diffBarrio)}% {diffBarrio < 0 ? "debajo" : "encima"}
                </span>{" "}
                de la media de tu colonia.
              </p>
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-medium">
                Promedio de tu barrio
              </p>
              <TrendingDown className="h-4 w-4 text-muted-foreground" />
            </div>
            <p className="mt-4 font-display text-4xl text-foreground">
              {promedioBarrio.toLocaleString("es-MX")}{" "}
              <span className="text-xl text-muted-foreground">L</span>
            </p>
            <p className="mt-4 text-xs text-muted-foreground leading-relaxed">
              Promedio mensual estimado para hogares similares en {user.colonia}.
            </p>
          </div>
        </div>

        {/* Límite + alerta */}
        <div
          className={`mt-6 rounded-xl border p-6 ${
            estadoLimite === "rebasado"
              ? "border-destructive/40 bg-destructive/5"
              : estadoLimite === "cerca"
                ? "border-warning/40 bg-warning/5"
                : "border-success/40 bg-success/5"
          }`}
        >
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <p className="text-sm font-medium flex items-center gap-2">
                <AlertCircle
                  className={`h-4 w-4 ${
                    estadoLimite === "rebasado"
                      ? "text-destructive"
                      : estadoLimite === "cerca"
                        ? "text-warning"
                        : "text-success"
                  }`}
                />
                {estadoLimite === "rebasado"
                  ? "Has rebasado tu límite mensual"
                  : estadoLimite === "cerca"
                    ? "Estás cerca de tu límite"
                    : "Consumo dentro de tu límite"}
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                Llevas <span className="font-medium text-foreground">
                  {consumoActual.toLocaleString("es-MX")} L
                </span>{" "}
                de un límite de{" "}
                <span className="font-medium text-foreground">
                  {limit.toLocaleString("es-MX")} L
                </span>{" "}
                ({(ratioLimit * 100).toFixed(0)}%).
              </p>
            </div>
            {estadoLimite !== "ok" && (
              <button
                onClick={emitirAlerta}
                className="inline-flex items-center gap-2 rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground hover:bg-primary/90"
              >
                <Bell className="h-3.5 w-3.5" />
                Registrar alerta
              </button>
            )}
          </div>

          <div className="mt-4 h-2 w-full rounded-full bg-secondary overflow-hidden">
            <div
              className={`h-full transition-all ${
                estadoLimite === "rebasado"
                  ? "bg-destructive"
                  : estadoLimite === "cerca"
                    ? "bg-warning"
                    : "bg-success"
              }`}
              style={{ width: `${Math.min(ratioLimit * 100, 100)}%` }}
            />
          </div>

          <div className="mt-5 grid sm:grid-cols-[1fr_auto] gap-3 items-center">
            <div>
              <label className="block text-xs uppercase tracking-wider text-muted-foreground mb-2">
                Mi límite mensual
              </label>
              <input
                type="range"
                min={8000}
                max={25000}
                step={500}
                value={limit}
                onChange={(e) => saveLimit(Number(e.target.value))}
                className="w-full accent-accent"
              />
            </div>
            <p className="font-mono text-sm">{limit.toLocaleString("es-MX")} L</p>
          </div>
        </div>

        {/* Chart */}
        <div className="mt-6 rounded-xl border border-border bg-card p-6">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground font-medium">
                Historial de consumo
              </p>
              <h2 className="mt-1 font-display text-2xl">Últimos 6 meses</h2>
            </div>
            <select className="rounded-md border border-input bg-background px-3 py-2 text-sm">
              <option>Últimos 6 meses</option>
              <option>Último año</option>
              <option>Todo el historial</option>
            </select>
          </div>

          <div className="mt-6 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={historial} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="oklch(1 0 0 / 0.08)"
                  vertical={false}
                />
                <XAxis
                  dataKey="mes"
                  stroke="oklch(0.7 0 0)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="oklch(0.7 0 0)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `${v / 1000}k`}
                />
                <Tooltip
                  contentStyle={{
                    background: "oklch(0.18 0.02 240)",
                    border: "1px solid oklch(1 0 0 / 0.1)",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                  formatter={(v: number) => [`${v.toLocaleString("es-MX")} L`, "Consumo"]}
                />
                <Bar dataKey="litros" fill="oklch(0.65 0.15 200)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Alertas registradas */}
        <div className="mt-6 rounded-xl border border-border bg-card p-6">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-accent" />
            <p className="text-sm font-medium">Mis alertas recientes</p>
          </div>

          {notifs.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              Aún no has registrado alertas de consumo. Cuando rebases tu límite podrás guardarlas
              aquí.
            </p>
          ) : (
            <ul className="mt-4 space-y-2">
              {notifs.slice(0, 6).map((n) => (
                <li
                  key={n.id}
                  className="flex items-start gap-3 rounded-md border border-border bg-background/40 p-3 text-sm"
                >
                  <CheckCircle2 className="h-4 w-4 text-success mt-0.5 shrink-0" />
                  <div>
                    <p className="font-medium">{n.titulo}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{n.mensaje}</p>
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      {new Date(n.fecha).toLocaleString("es-MX")}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </AppShell>
  );
}
