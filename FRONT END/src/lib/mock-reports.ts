export type ReportStatus = "pendiente" | "en_proceso" | "resuelto";
export type ReportPriority = "baja" | "media" | "alta";
export type ReportType =
  | "fuga"
  | "sin_servicio"
  | "baja_presion"
  | "agua_sucia"
  | "alcantarillado"
  | "otro";

export interface WaterReport {
  id: string;
  folio: string;
  tipo: ReportType;
  descripcion: string;
  direccion: string;
  colonia: string;
  cliente: string;
  telefono: string;
  fecha: string;
  estado: ReportStatus;
  prioridad: ReportPriority;
  tecnico?: string;
}

export const TIPO_LABEL: Record<ReportType, string> = {
  fuga: "Fuga de agua",
  sin_servicio: "Sin servicio",
  baja_presion: "Baja presión",
  agua_sucia: "Agua sucia o turbia",
  alcantarillado: "Alcantarillado",
  otro: "Otro",
};

export const ESTADO_LABEL: Record<ReportStatus, string> = {
  pendiente: "Pendiente",
  en_proceso: "En proceso",
  resuelto: "Resuelto",
};

export const PRIORIDAD_LABEL: Record<ReportPriority, string> = {
  baja: "Baja",
  media: "Media",
  alta: "Alta",
};

export const mockReports: WaterReport[] = [
  {
    id: "1",
    folio: "AG-2026-00184",
    tipo: "fuga",
    descripcion:
      "Fuga visible en la banqueta a media cuadra, el agua corre constantemente desde la madrugada.",
    direccion: "Av. Constitución 1245",
    colonia: "Centro",
    cliente: "María González",
    telefono: "+52 555 123 4567",
    fecha: "2026-05-24T07:12:00",
    estado: "pendiente",
    prioridad: "alta",
  },
  {
    id: "2",
    folio: "AG-2026-00183",
    tipo: "sin_servicio",
    descripcion: "No hay suministro de agua en toda la calle desde anoche.",
    direccion: "Calle Hidalgo 88",
    colonia: "Reforma",
    cliente: "Jorge Ramírez",
    telefono: "+52 555 987 2210",
    fecha: "2026-05-23T22:40:00",
    estado: "en_proceso",
    prioridad: "alta",
    tecnico: "Cuadrilla 03",
  },
  {
    id: "3",
    folio: "AG-2026-00182",
    tipo: "baja_presion",
    descripcion: "La presión es muy baja en horas pico, no alcanza al segundo piso.",
    direccion: "Privada del Roble 14",
    colonia: "Las Arboledas",
    cliente: "Laura Méndez",
    telefono: "+52 555 441 0098",
    fecha: "2026-05-23T15:05:00",
    estado: "en_proceso",
    prioridad: "media",
    tecnico: "Cuadrilla 01",
  },
  {
    id: "4",
    folio: "AG-2026-00181",
    tipo: "agua_sucia",
    descripcion: "El agua sale turbia con sedimentos café desde hace dos días.",
    direccion: "Av. Juárez 502",
    colonia: "San Miguel",
    cliente: "Roberto Salinas",
    telefono: "+52 555 220 7781",
    fecha: "2026-05-22T09:30:00",
    estado: "resuelto",
    prioridad: "media",
    tecnico: "Cuadrilla 02",
  },
  {
    id: "5",
    folio: "AG-2026-00180",
    tipo: "alcantarillado",
    descripcion: "Coladera tapada con derrame en la esquina, mal olor en toda la cuadra.",
    direccion: "Calle Morelos 77",
    colonia: "Industrial",
    cliente: "Patricia Núñez",
    telefono: "+52 555 663 4421",
    fecha: "2026-05-21T11:50:00",
    estado: "resuelto",
    prioridad: "alta",
    tecnico: "Cuadrilla 04",
  },
  {
    id: "6",
    folio: "AG-2026-00179",
    tipo: "fuga",
    descripcion: "Pequeña fuga en medidor domiciliario.",
    direccion: "Cda. del Pino 9",
    colonia: "Jardines",
    cliente: "Andrés López",
    telefono: "+52 555 110 8832",
    fecha: "2026-05-20T08:00:00",
    estado: "pendiente",
    prioridad: "baja",
  },
];
