import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useEffect, useState } from "react";
import {
  getAllNotifications,
  onNotificationsChange,
  type AppNotification,
} from "@/lib/notifications-store";
import { Bell, AlertTriangle, FileText, Search, Droplets } from "lucide-react";

export const Route = createFileRoute("/admin/notificaciones")({
  head: () => ({
    meta: [
      { title: "Notificaciones — Panel administrador" },
      {
        name: "description",
        content:
          "Historial de notificaciones enviadas a los ciudadanos por cambios de estado y alertas.",
      },
    ],
  }),
  component: AdminNotificaciones,
});

function AdminNotificaciones() {
  const [list, setList] = useState<AppNotification[]>([]);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState<"todas" | AppNotification["kind"]>("todas");

  useEffect(() => {
    setList(getAllNotifications());
    return onNotificationsChange(() => setList(getAllNotifications()));
  }, []);

  const filtered = list.filter((n) => {
    if (kind !== "todas" && n.kind !== kind) return false;
    if (!query) return true;
    const q = query.toLowerCase();
    return (
      (n.folio?.toLowerCase().includes(q) ?? false) ||
      (n.cliente?.toLowerCase().includes(q) ?? false) ||
      (n.colonia?.toLowerCase().includes(q) ?? false) ||
      n.titulo.toLowerCase().includes(q) ||
      n.mensaje.toLowerCase().includes(q)
    );
  });

  const today = new Date().toDateString();
  const enviadasHoy = list.filter((n) => new Date(n.fecha).toDateString() === today).length;
  const estadoCount = list.filter((n) => n.kind === "estado_reporte").length;
  const alertasCount = list.filter(
    (n) => n.kind === "alerta_temprana" || n.kind === "alerta_consumo",
  ).length;

  return (
    <AppShell>
      <div className="px-6 lg:px-12 py-10 max-w-7xl">
        <p className="text-xs uppercase tracking-[0.22em] text-accent font-medium">
          Administrador
        </p>
        <h1 className="mt-3 font-display text-4xl">Notificaciones enviadas</h1>
        <p className="mt-2 text-muted-foreground">
          Historial completo de avisos enviados a los ciudadanos.
        </p>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          <Stat label="Total" value={list.length} />
          <Stat label="Hoy" value={enviadasHoy} />
          <Stat label="Cambios de estado" value={estadoCount} />
          <Stat label="Alertas tempranas / consumo" value={alertasCount} />
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar folio, cliente, colonia…"
              className="w-full rounded-md border border-input bg-card pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div className="flex gap-1.5 rounded-md bg-secondary p-1">
            {(
              [
                ["todas", "Todas"],
                ["estado_reporte", "Estado"],
                ["alerta_temprana", "Alerta temprana"],
                ["alerta_consumo", "Consumo"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                onClick={() => setKind(k)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  kind === k
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 space-y-2">
          {filtered.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
              <Bell className="mx-auto h-8 w-8 mb-3 opacity-60" />
              No hay notificaciones aún. Actualiza un reporte o emite una alerta temprana para
              ver entradas aquí.
            </div>
          )}
          {filtered.map((n) => (
            <article
              key={n.id}
              className="rounded-lg border border-border bg-card p-4 flex items-start gap-4"
            >
              <KindIcon kind={n.kind} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-medium">{n.titulo}</span>
                  {n.folio && (
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {n.folio}
                    </span>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{n.mensaje}</p>
                <div className="mt-2 flex items-center gap-3 text-[11px] text-muted-foreground">
                  {n.cliente && <span>Para: {n.cliente}</span>}
                  {n.colonia && <span>Colonia: {n.colonia}</span>}
                  <span>
                    {new Date(n.fecha).toLocaleString("es-MX", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-3xl">{value}</p>
    </div>
  );
}

function KindIcon({ kind }: { kind: AppNotification["kind"] }) {
  const map = {
    estado_reporte: { Icon: FileText, cls: "bg-accent/15 text-accent" },
    alerta_temprana: { Icon: AlertTriangle, cls: "bg-warning/15 text-warning" },
    alerta_consumo: { Icon: Droplets, cls: "bg-success/15 text-success" },
  } as const;
  const { Icon, cls } = map[kind];
  return (
    <div className={`h-9 w-9 rounded-md flex items-center justify-center shrink-0 ${cls}`}>
      <Icon className="h-4 w-4" />
    </div>
  );
}
