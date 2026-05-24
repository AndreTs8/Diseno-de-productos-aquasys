import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { ArrowRight, Clock, Droplets, ShieldCheck, Wrench } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "AguaCiudad — Reporte de averías de agua" },
      {
        name: "description",
        content:
          "Reporta fugas, falta de suministro y problemas de agua. Atención y seguimiento 24/7 para clientes del servicio municipal.",
      },
      { property: "og:title", content: "AguaCiudad — Reporte de averías" },
      {
        property: "og:description",
        content: "Sistema de reporte y seguimiento de incidencias de agua potable.",
      },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <AppShell>
      <section className="px-6 lg:px-12 pt-14 pb-20 max-w-6xl">
        <p className="text-xs uppercase tracking-[0.22em] text-accent font-medium">
          Servicio ciudadano
        </p>
        <h1 className="mt-4 font-display text-5xl md:text-6xl text-foreground leading-[1.05]">
          Reporta una avería de agua y dale seguimiento en un solo lugar.
        </h1>
        <p className="mt-6 max-w-2xl text-base md:text-lg text-muted-foreground leading-relaxed">
          Atendemos fugas, falta de suministro, baja presión y problemas de alcantarillado.
          Cada reporte recibe un folio y queda visible para ti y para nuestras cuadrillas.
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            to="/reportar"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 transition-colors"
          >
            Reportar una avería
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/mis-reportes"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-card px-5 py-3 text-sm font-medium text-foreground hover:bg-secondary transition-colors"
          >
            Ver mis reportes
          </Link>
        </div>

        <div className="mt-16 grid gap-5 sm:grid-cols-3">
          {[
            {
              icon: Clock,
              title: "Atención 24/7",
              desc: "Cuadrillas de guardia para emergencias en horario nocturno y fines de semana.",
            },
            {
              icon: Wrench,
              title: "Seguimiento por folio",
              desc: "Consulta el estado de tu reporte en tiempo real desde tu panel.",
            },
            {
              icon: ShieldCheck,
              title: "Servicio municipal",
              desc: "Operado por el organismo oficial del agua potable de la ciudad.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-lg border border-border bg-card p-5"
            >
              <div className="h-9 w-9 rounded-md bg-accent/10 flex items-center justify-center">
                <Icon className="h-4.5 w-4.5 text-accent" />
              </div>
              <p className="mt-4 font-medium text-foreground">{title}</p>
              <p className="mt-1.5 text-sm text-muted-foreground leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-14 flex items-center gap-3 text-sm text-muted-foreground">
          <Droplets className="h-4 w-4 text-accent" />
          ¿Eres personal operativo?{" "}
          <Link to="/admin/reportes" className="text-accent hover:underline">
            Ir al panel administrador
          </Link>
        </div>
      </section>
    </AppShell>
  );
}
