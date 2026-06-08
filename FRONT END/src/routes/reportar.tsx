import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { TIPO_LABEL, type ReportType } from "@/lib/mock-reports";
import { useAuth } from "@/lib/auth-mock";
import { useState, useRef } from "react";
import api from "@/lib/api"; // LA CONEXIÓN A JAVA
import {
  CheckCircle2,
  MapPin,
  Send,
  Camera,
  Sparkles,
  Loader2,
  Crosshair,
  AlertTriangle,
  X,
} from "lucide-react";

export const Route = createFileRoute("/reportar")({
  head: () => ({
    meta: [
      { title: "Reportar avería — AquaCiudad" },
      {
        name: "description",
        content:
          "Reporta fugas, falta de agua y otras averías con evidencia fotográfica, GPS y evaluación asistida por IA.",
      },
    ],
  }),
  component: ReportarPage,
});

type Nivel = "baja" | "media" | "alta";
type AIResult = {
  tipo: ReportType;
  gravedad: Nivel;
  urgencia: Nivel;
  resumen: string;
  acciones: string[];
};

function ReportarPage() {
  const navigate = useNavigate();
  const { mode, user } = useAuth();
  const isRegistered = mode === "registered" || mode === "admin";

  const [nombre, setNombre] = useState(isRegistered && user ? user.nombre : "");
  const [telefono, setTelefono] = useState(isRegistered && user ? user.telefono : "");

  const [tipo, setTipo] = useState<ReportType>("fuga");
  const [prioridad, setPrioridad] = useState<Nivel>("media");
  const [urgencia, setUrgencia] = useState<Nivel>("media"); // Nuevo estado
  const [descripcion, setDescripcion] = useState("");
  const [direccion, setDireccion] = useState("");
  const [submitted, setSubmitted] = useState<string | null>(null);

  // Foto 
  const fileRef = useRef<HTMLInputElement>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);

  // GPS
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);

  // IA
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [ai, setAi] = useState<AIResult | null>(null);

  function onPickPhoto(file: File | null) {
    if (!file) return;
    setPhotoUrl(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = () => setPhotoDataUrl(typeof reader.result === "string" ? reader.result : null);
    reader.readAsDataURL(file);
  }

  function captureGPS() {
    if (!("geolocation" in navigator)) {
      setGpsError("Tu dispositivo no soporta geolocalización.");
      return;
    }
    setGpsLoading(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsLoading(false);
      },
      (err) => {
        setGpsError(err.message || "No fue posible obtener tu ubicación.");
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }

  // --- CORRECCIÓN 1: LLAMAR A JAVA PARA LA IA ---
  // --- ESTA ES LA FUNCIÓN QUE HACE EL TRABAJO REAL ---
  async function runAI() {
    setAiError(null);
    if (descripcion.trim().length < 10) {
      setAiError("Escribe al menos una descripción breve.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await api.post("/reportes/analizar-ia", { 
        descripcion, 
        direccion,
        fotoBase64: photoDataUrl 
      });
      
      // AUTOCOMPLETADO AUTOMÁTICO
      // Asumiendo que el backend ahora devuelve { tipo: "...", gravedad: "...", urgencia: "...", ... }
      setTipo(res.data.tipo as ReportType);
      setPrioridad(res.data.gravedad as Nivel); 
      setUrgencia(res.data.urgencia as Nivel);
      setDescripcion(res.data.descripcionIa);
      if(res.data.direccionReferencia) setDireccion(res.data.direccionReferencia);
      
      setAi({
        tipo: res.data.tipo, 
        gravedad: res.data.gravedad,
        urgencia: res.data.urgencia,
        resumen: res.data.descripcionIa,
        acciones: res.data.acciones 
      });
      
    } catch (e) {
      console.error(e);
      setAiError("No se pudo conectar con el servidor de IA.");
    } finally {
      setAiLoading(false);
    }
  }
  // --- CORRECCIÓN 2: GUARDAR EN LA BD DE JAVA ---
  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    
    // Armamos el objeto tal como lo espera Spring Boot
    const nuevoReporte = {
      id: "r_" + Date.now(),
      folio: "AG-" + Date.now().toString().slice(-6),
      usuarioId: isRegistered && user ? user.id : 1, // Usuario logueado o 1 por defecto
      coloniaId: 1, // Fijo por ahora (Asegúrate de haber creado la colonia 1 en MySQL)
      tipo: tipo,
      descripcion: descripcion,
      descripcionIa: ai?.resumen || "", 
      gravedadEstimada: ai?.gravedad || prioridad,
      direccion: direccion,
      prioridad: prioridad,
    };

    try {
      await api.post("/reportes/crear", nuevoReporte);
      setSubmitted(nuevoReporte.folio);
    } catch (error) {
      console.error(error);
      alert("Error al guardar en la Base de Datos. ¿Creaste la colonia con ID 1?");
    }
  }

  const canSubmit = descripcion.trim().length > 0 && direccion.trim().length > 0;

  // ========== DE AQUÍ PARA ABAJO TODO ES TU DISEÑO ORIGINAL INTACTO ==========

  if (submitted) {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-6 py-24 text-center">
          <div className="mx-auto h-14 w-14 rounded-full bg-success/15 flex items-center justify-center">
            <CheckCircle2 className="h-7 w-7 text-success" />
          </div>
          <h1 className="mt-6 font-display text-3xl">Reporte enviado</h1>
          <p className="mt-3 text-muted-foreground">Tu folio de seguimiento es:</p>
          <p className="mt-2 font-mono text-2xl text-foreground">{submitted}</p>
          <p className="mt-6 text-sm text-muted-foreground">
            Recibirás una notificación cuando una cuadrilla sea asignada. Tiempo estimado de
            primera respuesta: <span className="text-foreground font-medium">2 horas</span>.
          </p>
          <div className="mt-8 flex justify-center gap-3">
            <button
              onClick={() => navigate({ to: "/mis-reportes" })}
              className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              Ver mis reportes
            </button>
            <button
              onClick={() => {
                setSubmitted(null);
                setAi(null);
                setPhotoUrl(null);
                setPhotoDataUrl(null);
                setCoords(null);
                setDescripcion("");
                setDireccion("");
              }}
              className="rounded-md border border-border bg-card px-5 py-2.5 text-sm font-medium hover:bg-secondary"
            >
              Reportar otra
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-6 lg:px-10 py-10">
        <p className="text-xs uppercase tracking-[0.22em] text-accent font-medium">Cliente</p>
        <h1 className="mt-3 font-display text-4xl">Reportar una avería</h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">
          Adjunta evidencia, comparte tu ubicación y deja que nuestra IA proponga la
          clasificación. Tú confirmas y envías.
        </p>

        <form onSubmit={onSubmit} className="mt-10 grid lg:grid-cols-2 gap-8">
          {/* COLUMNA IZQUIERDA: Evidencia */}
          <section className="space-y-6">
            <h2 className="text-xs uppercase tracking-[0.22em] text-muted-foreground font-medium">
              Evidencia y ubicación
            </h2>

            {/* Foto */}
            <div>
              <span className="block text-sm font-medium mb-2">
                Evidencia fotográfica <span className="text-destructive">*</span>
              </span>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                capture="environment"
                className="hidden"
                onChange={(e) => onPickPhoto(e.target.files?.[0] ?? null)}
              />
              {photoUrl ? (
                <div className="relative rounded-lg overflow-hidden border border-border bg-card">
                  <img src={photoUrl} alt="Evidencia" className="w-full h-64 object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoUrl(null);
                      setPhotoDataUrl(null);
                    }}
                    className="absolute top-2 right-2 rounded-full bg-background/80 backdrop-blur p-1.5 hover:bg-background"
                    aria-label="Quitar foto"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="w-full h-64 rounded-lg border-2 border-dashed border-border bg-card/50 hover:bg-card hover:border-accent/60 transition flex flex-col items-center justify-center text-muted-foreground"
                >
                  <Camera className="h-7 w-7" />
                  <span className="mt-3 text-sm font-medium text-foreground">Haz clic para subir</span>
                  <span className="mt-1 text-xs">JPG o PNG. Toma la foto del problema.</span>
                </button>
              )}
            </div>

            {/* GPS */}
            <div>
              <span className="block text-sm font-medium mb-2">Geolocalización GPS</span>
              <div className="rounded-lg border border-border bg-card overflow-hidden">
                <div className="relative h-44 bg-[linear-gradient(135deg,oklch(0.25_0.04_240/.4),oklch(0.3_0.05_180/.3))]">
                  <div className="absolute inset-0 opacity-30 [background-image:linear-gradient(to_right,oklch(1_0_0/.08)_1px,transparent_1px),linear-gradient(to_bottom,oklch(1_0_0/.08)_1px,transparent_1px)] [background-size:24px_24px]" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    {coords ? (
                      <div className="text-center">
                        <MapPin className="h-7 w-7 text-accent mx-auto drop-shadow" />
                        <p className="mt-2 font-mono text-xs text-foreground">
                          {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs text-muted-foreground px-6 text-center">
                        Mapa base. Captura tus coordenadas para acelerar la atención.
                      </p>
                    )}
                  </div>
                </div>
                <div className="p-3 border-t border-border flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={captureGPS}
                    disabled={gpsLoading}
                    className="inline-flex items-center gap-2 rounded-md bg-secondary px-3 py-2 text-sm hover:bg-secondary/80 disabled:opacity-60"
                  >
                    {gpsLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Crosshair className="h-4 w-4" />
                    )}
                    {coords ? "Recapturar ubicación" : "Capturar mi ubicación"}
                  </button>
                  {gpsError && (
                    <span className="text-xs text-destructive truncate">{gpsError}</span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* COLUMNA DERECHA: Análisis */}
          <section className="space-y-6">
            <h2 className="text-xs uppercase tracking-[0.22em] text-muted-foreground font-medium">
              Análisis y clasificación
            </h2>

            <Field label="Tipo de incidencia">
              <select
                value={tipo}
                onChange={(e) => setTipo(e.target.value as ReportType)}
                className="w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              >
                {(Object.keys(TIPO_LABEL) as ReportType[]).map((t) => (
                  <option key={t} value={t}>
                    {TIPO_LABEL[t]}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Descripción del problema">
              <textarea
                required
                rows={4}
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                placeholder="Ejemplo: hay una fuga visible en la banqueta desde anoche, el agua corre constantemente."
                className="w-full rounded-md border border-input bg-card px-4 py-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </Field>

            {/* Botón IA */}
            <div className="rounded-lg border border-accent/40 bg-accent/5 p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-accent" />
                    Asistente con IA
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Clasifica el tipo de avería, estima gravedad y urgencia, y sugiere acciones
                    para la cuadrilla.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={runAI}
                  disabled={aiLoading}
                  className="inline-flex items-center gap-2 rounded-md bg-accent px-3 py-2 text-sm font-medium text-accent-foreground hover:bg-accent/90 disabled:opacity-60 whitespace-nowrap"
                >
                  {aiLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4" />
                  )}
                  Autocompletar y evaluar
                </button>
              </div>

              {aiError && (
                <p className="mt-3 text-xs text-destructive flex items-center gap-1.5">
                  <AlertTriangle className="h-3.5 w-3.5" /> {aiError}
                </p>
              )}

              {ai && (
                <div className="mt-4 space-y-3 border-t border-accent/30 pt-4">
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <AIPill label="Tipo" value={TIPO_LABEL[ai.tipo]} />
                    <AIPill label="Gravedad" value={ai.gravedad} tone={ai.gravedad} />
                    <AIPill label="Urgencia" value={ai.urgencia} tone={ai.urgencia} />
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      Resumen
                    </p>
                    <p className="text-sm text-foreground mt-1">{ai.resumen}</p>
                  </div>
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">
                      Acciones sugeridas
                    </p>
                    <ul className="mt-1 space-y-1 text-sm">
                      {ai.acciones.map((a, i) => (
                        <li key={i} className="flex gap-2">
                          <span className="text-accent">›</span>
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            <Field label="Dirección">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  required
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  placeholder="Calle, número y colonia"
                  className="w-full rounded-md border border-input bg-card pl-9 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>
            </Field>

            {/* --- NIVEL DE URGENCIA (usa el estado urgencia) --- */}
            <Field label="Nivel de urgencia">
                <div className="flex gap-2">
                  {(["baja", "media", "alta"] as Nivel[]).map((u) => (
                    <button
                      type="button"
                      key={u}
                      onClick={() => setUrgencia(u)} 
                      className={`flex-1 p-2 border rounded ${urgencia === u ? "bg-accent text-white" : "bg-gray-100"}`}
                    >
                      {u}
                    </button>
                  ))}
                </div>
            </Field>
            <Field label="Nivel de Gravedad">
                <div className="flex gap-2">
                  {(["baja", "media", "alta"] as Nivel[]).map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => setPrioridad(g)}
                      className={`flex-1 rounded-md border px-3 py-2 text-sm capitalize ${
                        prioridad === g
                          ? "border-accent bg-accent/10 ring-1 ring-accent"
                          : "border-border bg-card hover:border-accent/40"
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
            </Field>

            {isRegistered && (
              <div className="rounded-md border border-success/30 bg-success/5 px-3 py-2 text-xs text-success">
                Datos de contacto autocompletados desde tu cuenta. Puedes editarlos si lo necesitas.
              </div>
            )}
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Nombre">
                <input
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Tu nombre"
                  className="w-full rounded-md border border-input bg-card px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
              <Field label="Teléfono">
                <input
                  required
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="55 0000 0000"
                  className="w-full rounded-md border border-input bg-card px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </Field>
            </div>
          </section>

          {/* FOOTER */}
          <div className="lg:col-span-2 flex items-center justify-between border-t border-border pt-6">
            <p className="text-xs text-muted-foreground">
              Al enviar aceptas que un técnico te contacte al teléfono proporcionado.
            </p>
            <button
              type="submit"
              disabled={!canSubmit}
              className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Send className="h-4 w-4" />
              Enviar reporte
            </button>
          </div>
        </form>
      </div>
    </AppShell>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-sm font-medium text-foreground mb-2">{label}</span>
      {children}
    </label>
  );
}

function AIPill({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: Nivel;
}) {
  const toneClass =
    tone === "alta"
      ? "bg-destructive/15 text-destructive border-destructive/30"
      : tone === "media"
        ? "bg-warning/15 text-warning border-warning/30"
        : tone === "baja"
          ? "bg-success/15 text-success border-success/30"
          : "bg-secondary text-foreground border-border";
  return (
    <div className={`rounded-md border px-2.5 py-2 ${toneClass}`}>
      <div className="text-[10px] uppercase tracking-wider opacity-80">{label}</div>
      <div className="text-sm font-medium capitalize mt-0.5">{value}</div>
    </div>
  );
}