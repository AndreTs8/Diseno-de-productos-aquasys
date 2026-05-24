import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useEffect, useMemo, useState } from "react";
import {
  ESTADO_LABEL,
  TIPO_LABEL,
  type ReportStatus,
  type WaterReport,
} from "@/lib/mock-reports";
import {
  getAllReports,
  getReportExtras,
  onReportsChange,
  updateReportStatus,
} from "@/lib/reports-store";
import { createNotification } from "@/lib/notifications-store";
import { PriorityBadge, StatusBadge } from "@/components/StatusBadge";
import { CheckCircle2, MapPin, Search, Send, X } from "lucide-react";

export const Route = createFileRoute("/admin/reportes")({
  head: () => ({
    meta: [
      { title: "Panel administrador — Reportes de agua" },
      {
        name: "description",
        content: "Gestión interna de reportes de averías del servicio de agua.",
      },
    ],
  }),
  component: AdminReportes,
});

function AdminReportes() {
  const [query, setQuery] = useState("");
  const [estado, setEstado] = useState<ReportStatus | "todos">("todos");
  const [selected, setSelected] = useState<WaterReport | null>(null);
  const [reports, setReports] = useState<WaterReport[]>([]);

  // Selected drawer state
  const [draftEstado, setDraftEstado] = useState<ReportStatus | null>(null);
  const [draftMensaje, setDraftMensaje] = useState("");
  const [justSent, setJustSent] = useState(false);

  useEffect(() => {
    setReports(getAllReports());
    return onReportsChange(() => setReports(getAllReports()));
  }, []);

  useEffect(() => {
    if (selected) {
      setDraftEstado(selected.estado);
      setDraftMensaje("");
      setJustSent(false);
    }
  }, [selected?.id]);

  const filtered = useMemo(() => {
    return reports.filter((r) => {
      if (estado !== "todos" && r.estado !== estado) return false;
      if (!query) return true;
      const q = query.toLowerCase();
      return (
        r.folio.toLowerCase().includes(q) ||
        r.cliente.toLowerCase().includes(q) ||
        r.direccion.toLowerCase().includes(q) ||
        r.colonia.toLowerCase().includes(q) ||
        TIPO_LABEL[r.tipo].toLowerCase().includes(q)
      );
    });
  }, [reports, query, estado]);

  const stats = useMemo(() => {
    return {
      total: reports.length,
      pendiente: reports.filter((r) => r.estado === "pendiente").length,
      en_proceso: reports.filter((r) => r.estado === "en_proceso").length,
      resuelto: reports.filter((r) => r.estado === "resuelto").length,
    };
  }, [reports]);

  function actualizarYNotificar() {
    if (!selected || !draftEstado) return;
    updateReportStatus(selected.id, draftEstado);
    createNotification({
      kind: "estado_reporte",
      folio: selected.folio,
      cliente: selected.cliente,
      estado: draftEstado,
      titulo: `Reporte ${selected.folio} actualizado a "${ESTADO_LABEL[draftEstado]}"`,
      mensaje:
        draftMensaje.trim() ||
        `Tu reporte de ${TIPO_LABEL[selected.tipo].toLowerCase()} cambió a "${ESTADO_LABEL[draftEstado]}".`,
    });
    setSelected({ ...selected, estado: draftEstado });
    setJustSent(true);
    setDraftMensaje("");
    setTimeout(() => setJustSent(false), 2500);
  }

  const extras = selected ? getReportExtras(selected.id) : { photoDataUrl: null, coords: null };

  return (
    <AppShell>
      <div className="px-6 lg:px-12 py-10 max-w-7xl">
        <div className="flex items-end justify-between flex-wrap gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-accent font-medium">
              Administrador
            </p>
            <h1 className="mt-3 font-display text-4xl">Reportes de agua</h1>
            <p className="mt-2 text-muted-foreground">
              Gestiona, asigna y da seguimiento a las averías reportadas por los ciudadanos.
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Total" value={stats.total} tone="muted" />
          <StatCard label="Pendientes" value={stats.pendiente} tone="warning" />
          <StatCard label="En proceso" value={stats.en_proceso} tone="accent" />
          <StatCard label="Resueltos" value={stats.resuelto} tone="success" />
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[260px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por folio, cliente, dirección…"
              className="w-full rounded-md border border-input bg-card pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </div>
          <div className="flex gap-1.5 rounded-md bg-secondary p-1">
            {(["todos", "pendiente", "en_proceso", "resuelto"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setEstado(s)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
                  estado === s
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {s === "todos" ? "Todos" : ESTADO_LABEL[s]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-6 rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <Th>Folio</Th>
                  <Th>Tipo</Th>
                  <Th>Cliente</Th>
                  <Th>Ubicación</Th>
                  <Th>Fecha</Th>
                  <Th>Prioridad</Th>
                  <Th>Estado</Th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((r) => (
                  <tr
                    key={r.id}
                    onClick={() => setSelected(r)}
                    className="border-t border-border hover:bg-secondary/40 cursor-pointer transition-colors"
                  >
                    <Td className="font-mono text-xs">{r.folio}</Td>
                    <Td className="font-medium">{TIPO_LABEL[r.tipo]}</Td>
                    <Td>
                      <div>{r.cliente}</div>
                      <div className="text-xs text-muted-foreground">{r.telefono}</div>
                    </Td>
                    <Td>
                      <div>{r.direccion}</div>
                      <div className="text-xs text-muted-foreground">{r.colonia}</div>
                    </Td>
                    <Td className="text-muted-foreground">
                      {new Date(r.fecha).toLocaleDateString("es-MX", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </Td>
                    <Td>
                      <PriorityBadge priority={r.prioridad} />
                    </Td>
                    <Td>
                      <StatusBadge status={r.estado} />
                    </Td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="py-14 text-center text-muted-foreground">
                      No se encontraron reportes con esos filtros.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selected && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="flex-1 bg-primary/40 backdrop-blur-sm"
            onClick={() => setSelected(null)}
          />
          <aside className="w-full max-w-md bg-card border-l border-border overflow-y-auto">
            <div className="p-6 border-b border-border flex items-start justify-between">
              <div>
                <p className="font-mono text-xs text-muted-foreground">{selected.folio}</p>
                <h2 className="mt-1 font-display text-2xl">{TIPO_LABEL[selected.tipo]}</h2>
                <div className="mt-3 flex gap-2">
                  <StatusBadge status={selected.estado} />
                  <PriorityBadge priority={selected.prioridad} />
                </div>
              </div>
              <button
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-md hover:bg-secondary text-muted-foreground"
                aria-label="Cerrar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-sm">
              <Detail label="Descripción">{selected.descripcion}</Detail>

              {extras.photoDataUrl && (
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">
                    Evidencia
                  </p>
                  <img
                    src={extras.photoDataUrl}
                    alt="Evidencia del reporte"
                    className="w-full rounded-md border border-border"
                  />
                </div>
              )}

              {extras.coords && (
                <div className="rounded-md border border-border bg-secondary/40 px-3 py-2 flex items-center gap-2 text-xs">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                  <span className="font-mono">
                    {extras.coords.lat.toFixed(5)}, {extras.coords.lng.toFixed(5)}
                  </span>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <Detail label="Dirección">{selected.direccion}</Detail>
                <Detail label="Colonia">{selected.colonia}</Detail>
                <Detail label="Cliente">{selected.cliente}</Detail>
                <Detail label="Teléfono">{selected.telefono}</Detail>
                <Detail label="Reportado">
                  {new Date(selected.fecha).toLocaleString("es-MX")}
                </Detail>
                <Detail label="Técnico asignado">{selected.tecnico ?? "Sin asignar"}</Detail>
              </div>

              <div className="border-t border-border pt-5">
                <p className="text-xs uppercase tracking-wider text-muted-foreground mb-3">
                  Cambiar estado
                </p>
                <div className="flex flex-wrap gap-2">
                  {(["pendiente", "en_proceso", "resuelto"] as ReportStatus[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setDraftEstado(s)}
                      className={`px-3 py-2 rounded-md text-xs font-medium border transition ${
                        draftEstado === s
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-card hover:bg-secondary"
                      }`}
                    >
                      {ESTADO_LABEL[s]}
                    </button>
                  ))}
                </div>

                <label className="block mt-4">
                  <span className="block text-xs uppercase tracking-wider text-muted-foreground mb-2">
                    Mensaje para el ciudadano (opcional)
                  </span>
                  <textarea
                    rows={3}
                    value={draftMensaje}
                    onChange={(e) => setDraftMensaje(e.target.value)}
                    placeholder="Ej: Cuadrilla 02 llegará en 2 horas a tu domicilio."
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </label>

                <button
                  onClick={actualizarYNotificar}
                  disabled={!draftEstado}
                  className="mt-4 w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                >
                  <Send className="h-4 w-4" />
                  Actualizar y notificar
                </button>

                {justSent && (
                  <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-success">
                    <CheckCircle2 className="h-3.5 w-3.5" /> Notificación enviada al ciudadano.
                  </p>
                )}
              </div>
            </div>
          </aside>
        </div>
      )}
    </AppShell>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "muted" | "warning" | "accent" | "success";
}) {
  const tones = {
    muted: "text-foreground",
    warning: "text-warning",
    accent: "text-accent",
    success: "text-success",
  };
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`mt-2 font-display text-3xl ${tones[tone]}`}>{value}</p>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="text-left font-medium px-4 py-3">{children}</th>;
}
function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-4 py-3 align-top ${className}`}>{children}</td>;
}
function Detail({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1">{label}</p>
      <p className="text-foreground">{children}</p>
    </div>
  );
}
