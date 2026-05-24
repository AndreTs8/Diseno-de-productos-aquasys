import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useEffect, useMemo, useState } from "react";
import {
  createNotification,
  getAllNotifications,
  onNotificationsChange,
} from "@/lib/notifications-store";
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Send,
  Sparkles,
  TrendingUp,
} from "lucide-react";

export const Route = createFileRoute("/admin/alertas-tempranas")({
  head: () => ({
    meta: [
      { title: "Alertas tempranas — Panel administrador" },
      {
        name: "description",
        content:
          "Detección de anomalías de consumo por colonia y emisión de alertas preventivas a los ciudadanos.",
      },
    ],
  }),
  component: AdminAlertas,
});

type ZonaAnomalia = {
  colonia: string;
  consumoActual: number; // litros/mes promedio por hogar
  promedioHistorico: number;
  hogares: number;
};

const ZONAS: ZonaAnomalia[] = [
  { colonia: "Centro", consumoActual: 19800, promedioHistorico: 14500, hogares: 320 },
  { colonia: "Reforma", consumoActual: 17600, promedioHistorico: 15200, hogares: 410 },
  { colonia: "Las Arboledas", consumoActual: 15100, promedioHistorico: 14900, hogares: 280 },
  { colonia: "San Miguel", consumoActual: 22400, promedioHistorico: 16000, hogares: 195 },
  { colonia: "Industrial", consumoActual: 13800, promedioHistorico: 15800, hogares: 150 },
  { colonia: "Jardines", consumoActual: 18900, promedioHistorico: 15500, hogares: 360 },
];

const ANOMALIA_PCT = 25;

function AdminAlertas() {
  const [tick, setTick] = useState(0);
  useEffect(() => {
    return onNotificationsChange(() => setTick((t) => t + 1));
  }, []);

  const filas = useMemo(() => {
    return ZONAS.map((z) => {
      const variacion = ((z.consumoActual - z.promedioHistorico) / z.promedioHistorico) * 100;
      const esAnomalia = Math.abs(variacion) >= ANOMALIA_PCT;
      const severidad: "alta" | "media" | "ok" =
        variacion >= 30 ? "alta" : variacion >= ANOMALIA_PCT ? "media" : "ok";
      return { ...z, variacion, esAnomalia, severidad };
    }).sort((a, b) => b.variacion - a.variacion);
  }, []);

  const today = new Date().toDateString();
  const alertasHoy = useMemo(
    () =>
      getAllNotifications().filter(
        (n) => n.kind === "alerta_temprana" && new Date(n.fecha).toDateString() === today,
      ).length,
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tick],
  );
  const anomalias = filas.filter((f) => f.esAnomalia).length;

  function enviarAlerta(z: (typeof filas)[number]) {
    createNotification({
      kind: "alerta_temprana",
      colonia: z.colonia,
      titulo: `Alerta preventiva en ${z.colonia}`,
      mensaje: `Detectamos un consumo ${z.variacion > 0 ? "superior" : "inferior"} al habitual (${z.variacion.toFixed(
        1,
      )}%) en tu zona. Te recomendamos revisar instalaciones para descartar posibles fugas.`,
    });
  }

  return (
    <AppShell>
      <div className="px-6 lg:px-12 py-10 max-w-7xl">
        <p className="text-xs uppercase tracking-[0.22em] text-accent font-medium">
          Administrador
        </p>
        <h1 className="mt-3 font-display text-4xl">Alertas tempranas de fugas</h1>
        <p className="mt-2 text-muted-foreground max-w-2xl">
          Monitoreo automático de consumo por colonia. El sistema señala zonas con desviaciones
          mayores al {ANOMALIA_PCT}% respecto al promedio histórico.
        </p>

        <div className="mt-8 grid grid-cols-2 md:grid-cols-3 gap-3">
          <Stat label="Zonas monitoreadas" value={filas.length} />
          <Stat label="Anomalías activas" value={anomalias} tone="warning" />
          <Stat label="Alertas enviadas hoy" value={alertasHoy} tone="accent" />
        </div>

        <div className="mt-8 rounded-xl border border-warning/40 bg-warning/5 p-5 flex items-start gap-3">
          <Sparkles className="h-4 w-4 text-accent shrink-0 mt-0.5" />
          <p className="text-sm text-muted-foreground leading-relaxed">
            <span className="font-medium text-foreground">Acción recomendada:</span> prioriza
            inspección en las zonas marcadas en rojo. Una variación sostenida superior al 30%
            suele indicar fugas en red secundaria.
          </p>
        </div>

        <div className="mt-6 rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-secondary/60 text-xs uppercase tracking-wider text-muted-foreground">
                <tr>
                  <Th>Colonia</Th>
                  <Th>Hogares</Th>
                  <Th>Consumo actual</Th>
                  <Th>Promedio histórico</Th>
                  <Th>Variación</Th>
                  <Th>Estado</Th>
                  <Th>Acción</Th>
                </tr>
              </thead>
              <tbody>
                {filas.map((z) => (
                  <tr key={z.colonia} className="border-t border-border">
                    <Td className="font-medium">{z.colonia}</Td>
                    <Td className="text-muted-foreground">{z.hogares}</Td>
                    <Td>{z.consumoActual.toLocaleString("es-MX")} L</Td>
                    <Td className="text-muted-foreground">
                      {z.promedioHistorico.toLocaleString("es-MX")} L
                    </Td>
                    <Td>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          z.variacion > 0 ? "text-destructive" : "text-success"
                        }`}
                      >
                        {z.variacion > 0 ? (
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        ) : (
                          <ArrowDownRight className="h-3.5 w-3.5" />
                        )}
                        {z.variacion.toFixed(1)}%
                      </span>
                    </Td>
                    <Td>
                      <SeverityBadge severity={z.severidad} />
                    </Td>
                    <Td>
                      {z.esAnomalia ? (
                        <button
                          onClick={() => enviarAlerta(z)}
                          className="inline-flex items-center gap-1.5 rounded-md bg-primary px-2.5 py-1.5 text-xs font-medium text-primary-foreground hover:bg-primary/90"
                        >
                          <Send className="h-3.5 w-3.5" />
                          Enviar alerta
                        </button>
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </Td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="mt-8 grid md:grid-cols-2 gap-5">
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-accent" />
              <p className="text-sm font-medium">Cómo se detectan las anomalías</p>
            </div>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Cada zona se compara contra su promedio histórico de los últimos 6 meses. Si la
              variación supera el {ANOMALIA_PCT}% se marca como anomalía y queda disponible para
              emitir alerta preventiva a los hogares afectados.
            </p>
          </div>
          <div className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-success" />
              <p className="text-sm font-medium">Notificaciones</p>
            </div>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Las alertas emitidas se registran en el panel{" "}
              <span className="text-foreground font-medium">Notificaciones</span> y son visibles
              para los ciudadanos en tiempo real.
            </p>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Stat({
  label,
  value,
  tone = "muted",
}: {
  label: string;
  value: number;
  tone?: "muted" | "warning" | "accent";
}) {
  const cls =
    tone === "warning"
      ? "text-warning"
      : tone === "accent"
        ? "text-accent"
        : "text-foreground";
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className={`mt-2 font-display text-3xl ${cls}`}>{value}</p>
    </div>
  );
}

function SeverityBadge({ severity }: { severity: "alta" | "media" | "ok" }) {
  if (severity === "ok") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-success/15 text-success border border-success/30 px-2 py-0.5 text-[11px] font-medium">
        Normal
      </span>
    );
  }
  if (severity === "media") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-warning/15 text-warning border border-warning/30 px-2 py-0.5 text-[11px] font-medium">
        <AlertTriangle className="h-3 w-3" /> Anomalía media
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-destructive/15 text-destructive border border-destructive/30 px-2 py-0.5 text-[11px] font-medium">
      <AlertTriangle className="h-3 w-3" /> Anomalía alta
    </span>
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
  return <td className={`px-4 py-3 align-middle ${className}`}>{children}</td>;
}
