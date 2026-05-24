import type { ReportStatus } from "./mock-reports";

const KEY = "ac_notifications";

export type NotifKind = "estado_reporte" | "alerta_temprana" | "alerta_consumo";

export interface AppNotification {
  id: string;
  kind: NotifKind;
  folio?: string;
  cliente?: string; // recipient (or "todos en colonia X")
  colonia?: string;
  estado?: ReportStatus;
  titulo: string;
  mensaje: string;
  fecha: string;
  read?: boolean;
}

function isBrowser() {
  return typeof window !== "undefined";
}

function read(): AppNotification[] {
  if (!isBrowser()) return [];
  const raw = localStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as AppNotification[];
  } catch {
    return [];
  }
}

function write(list: AppNotification[]) {
  if (!isBrowser()) return;
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("ac_notifications_changed"));
}

export function getAllNotifications(): AppNotification[] {
  return read().sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
  );
}

export function getNotificationsForCliente(cliente: string): AppNotification[] {
  return getAllNotifications().filter(
    (n) =>
      n.cliente &&
      n.cliente.trim().toLowerCase() === cliente.trim().toLowerCase(),
  );
}

export function getNotificationsForFolio(folio: string): AppNotification[] {
  return getAllNotifications().filter((n) => n.folio === folio);
}

export function createNotification(
  n: Omit<AppNotification, "id" | "fecha" | "read">,
): AppNotification {
  const list = read();
  const created: AppNotification = {
    ...n,
    id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    fecha: new Date().toISOString(),
    read: false,
  };
  write([created, ...list]);
  return created;
}

export function markAllReadForCliente(cliente: string) {
  const list = read().map((n) =>
    n.cliente && n.cliente.toLowerCase() === cliente.toLowerCase()
      ? { ...n, read: true }
      : n,
  );
  write(list);
}

export function unreadCountForFolio(folio: string): number {
  return read().filter((n) => n.folio === folio && !n.read).length;
}

export function onNotificationsChange(cb: () => void): () => void {
  if (!isBrowser()) return () => {};
  const handler = () => cb();
  window.addEventListener("ac_notifications_changed", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("ac_notifications_changed", handler);
    window.removeEventListener("storage", handler);
  };
}
