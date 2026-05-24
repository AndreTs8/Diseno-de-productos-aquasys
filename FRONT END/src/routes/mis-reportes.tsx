import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { TIPO_LABEL, type WaterReport } from "@/lib/mock-reports";
import { getAllReports, getReportsByCliente, onReportsChange } from "@/lib/reports-store";
import {
  getNotificationsForFolio,
  onNotificationsChange,
  markAllReadForCliente,
  type AppNotification,
} from "@/lib/notifications-store";
import { StatusBadge } from "@/components/StatusBadge";
import { Bell, FileText, Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-mock";

export const Route = createFileRoute("/mis-reportes")({
  head: () => ({
    meta: [
      { title: "Mis reportes — AguaCiudad" },
      {
        name: "description",
        content: "Consulta el estado de los reportes de agua que has enviado.",
      },
    ],
  }),
  component: MisReportes,
});

function MisReportes() {
  const { mode, user } = useAuth();
  const [reports, setReports] = useState<WaterReport[]>([]);
  const [notifTick, setNotifTick] = useState(0);

  function refresh() {
    if (mode === "registered") {
      setReports(getReportsByCliente(user.nombre));
    } else {
      // Invitado: mostrar los últimos enviados desde este dispositivo (todos los demo)
      setReports(getAllReports().slice(0, 6));
    }
  }

  useEffect(() => {
    refresh();
    const off1 = onReportsChange(refresh);
    const off2 = onNotificationsChange(() => setNotifTick((t) => t + 1));
    // marcar como leídas al entrar
    if (mode === "registered") markAllReadForCliente(user.nombre);
    return () => {
      off1();
      off2();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, user.nombre]);

  return (
    <AppShell>
      <div className="px-6 lg:px-12 py-12 max-w-5xl">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <p className="text-xs uppercase tracking-[0.22em] text-accent font-medium">Cliente</p>
            <h1 className="mt-3 font-display text-4xl">Mis reportes</h1>
            <p className="mt-2 text-muted-foreground">
              {mode === "registered"
                ? "Historial de averías que has reportado al servicio de agua."
                : "Reportes recientes registrados en este dispositivo."}
            </p>
          </div>
          <Link
            to="/reportar"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Nuevo reporte
          </Link>
        </div>

        <div className="mt-10 space-y-3">
          {reports.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-12 text-center text-muted-foreground">
              <FileText className="mx-auto h-8 w-8 mb-3 opacity-60" />
              Aún no has enviado ningún reporte.
            </div>
          )}
          {reports.map((r) => (
            <ReportCard key={r.id} report={r} _tick={notifTick} />
          ))}
        </div>
      </div>
    </AppShell>
  );
}

function ReportCard({ report: r, _tick }: { report: WaterReport; _tick: number }) {
  const notifs: AppNotification[] = getNotificationsForFolio(r.folio);
  const latest = notifs[0];

  return (
    <article className="rounded-lg border border-border bg-card p-5 hover:border-accent/50 transition-colors">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <span className="font-mono text-xs text-muted-foreground">{r.folio}</span>
            <StatusBadge status={r.estado} />
            {notifs.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-accent/15 text-accent border border-accent/30 px-2 py-0.5 text-[11px] font-medium">
                <Bell className="h-3 w-3" /> {notifs.length} aviso{notifs.length > 1 ? "s" : ""}
              </span>
            )}
          </div>
          <h3 className="mt-2 font-display text-xl">{TIPO_LABEL[r.tipo]}</h3>
          <p className="mt-1.5 text-sm text-muted-foreground max-w-2xl">{r.descripcion}</p>

          {latest && (
            <div className="mt-3 rounded-md bg-accent/5 border border-accent/30 p-3 text-xs">
              <p className="font-medium text-foreground">{latest.titulo}</p>
              <p className="mt-1 text-muted-foreground">{latest.mensaje}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {new Date(latest.fecha).toLocaleString("es-MX")}
              </p>
            </div>
          )}
        </div>
        <div className="text-right text-xs text-muted-foreground">
          <p>
            {new Date(r.fecha).toLocaleDateString("es-MX", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
          </p>
          <p className="mt-1">{r.direccion}</p>
          {r.tecnico && <p className="mt-2 text-accent">Asignado: {r.tecnico}</p>}
        </div>
      </div>
    </article>
  );
}
