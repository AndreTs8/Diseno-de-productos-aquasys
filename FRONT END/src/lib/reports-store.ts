import { mockReports, type WaterReport } from "./mock-reports";

const KEY = "ac_reports";

function isBrowser() {
  return typeof window !== "undefined";
}

function read(): WaterReport[] {
  if (!isBrowser()) return mockReports;
  const raw = localStorage.getItem(KEY);
  if (!raw) {
    localStorage.setItem(KEY, JSON.stringify(mockReports));
    return mockReports;
  }
  try {
    return JSON.parse(raw) as WaterReport[];
  } catch {
    return mockReports;
  }
}

function write(list: WaterReport[]) {
  if (!isBrowser()) return;
  localStorage.setItem(KEY, JSON.stringify(list));
  window.dispatchEvent(new Event("ac_reports_changed"));
}

export function getAllReports(): WaterReport[] {
  return read().sort(
    (a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime(),
  );
}

export function getReportsByCliente(cliente: string): WaterReport[] {
  return getAllReports().filter(
    (r) => r.cliente.trim().toLowerCase() === cliente.trim().toLowerCase(),
  );
}

export function createReport(
  data: Omit<WaterReport, "id" | "folio" | "fecha" | "estado"> & {
    photoDataUrl?: string | null;
    coords?: { lat: number; lng: number } | null;
  },
): WaterReport {
  const list = read();
  const folio = `AG-2026-${Math.floor(10000 + Math.random() * 89999)}`;
  const id = `r_${Date.now()}`;
  const next: WaterReport = {
    id,
    folio,
    fecha: new Date().toISOString(),
    estado: "pendiente",
    tipo: data.tipo,
    descripcion: data.descripcion,
    direccion: data.direccion,
    colonia: data.colonia,
    cliente: data.cliente,
    telefono: data.telefono,
    prioridad: data.prioridad,
    tecnico: data.tecnico,
  };
  // attach photo & coords on the JSON (extra fields, not in WaterReport interface)
  const enriched: WaterReport & {
    photoDataUrl?: string | null;
    coords?: { lat: number; lng: number } | null;
  } = { ...next, photoDataUrl: data.photoDataUrl ?? null, coords: data.coords ?? null };
  write([enriched, ...list]);
  return next;
}

export function updateReportStatus(id: string, estado: WaterReport["estado"]) {
  const list = read().map((r) => (r.id === id ? { ...r, estado } : r));
  write(list);
}

export function onReportsChange(cb: () => void): () => void {
  if (!isBrowser()) return () => {};
  const handler = () => cb();
  window.addEventListener("ac_reports_changed", handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener("ac_reports_changed", handler);
    window.removeEventListener("storage", handler);
  };
}

// Extra getter for photo/coords if needed
export function getReportExtras(id: string): {
  photoDataUrl?: string | null;
  coords?: { lat: number; lng: number } | null;
} {
  const list = read() as Array<
    WaterReport & { photoDataUrl?: string | null; coords?: { lat: number; lng: number } | null }
  >;
  const found = list.find((r) => r.id === id);
  return { photoDataUrl: found?.photoDataUrl ?? null, coords: found?.coords ?? null };
}
