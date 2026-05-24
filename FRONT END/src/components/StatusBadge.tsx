import { ESTADO_LABEL, PRIORIDAD_LABEL, type ReportPriority, type ReportStatus } from "@/lib/mock-reports";

export function StatusBadge({ status }: { status: ReportStatus }) {
  const map: Record<ReportStatus, string> = {
    pendiente: "bg-warning/15 text-warning-foreground ring-warning/40",
    en_proceso: "bg-accent/15 text-accent ring-accent/40",
    resuelto: "bg-success/15 text-success ring-success/40",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${map[status]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {ESTADO_LABEL[status]}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: ReportPriority }) {
  const map: Record<ReportPriority, string> = {
    alta: "bg-destructive/10 text-destructive ring-destructive/30",
    media: "bg-warning/15 text-warning-foreground ring-warning/40",
    baja: "bg-muted text-muted-foreground ring-border",
  };
  return (
    <span className={`inline-flex rounded-md px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide ring-1 ring-inset ${map[priority]}`}>
      {PRIORIDAD_LABEL[priority]}
    </span>
  );
}
