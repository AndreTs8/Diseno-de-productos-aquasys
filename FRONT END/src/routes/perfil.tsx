import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAuth } from "@/lib/auth-mock";
import { useEffect, useState } from "react";
import { CheckCircle2, Lock, Save, UserCircle2 } from "lucide-react";

export const Route = createFileRoute("/perfil")({
  head: () => ({
    meta: [
      { title: "Mi perfil — AguaCiudad" },
      { name: "description", content: "Edita tu información personal en AguaCiudad." },
    ],
  }),
  component: PerfilPage,
});

function PerfilPage() {
  const { mode, user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(user);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    setForm(user);
  }, [user]);

  if (mode !== "registered") {
    return (
      <AppShell>
        <div className="max-w-xl mx-auto px-6 py-24 text-center">
          <div className="mx-auto h-14 w-14 rounded-full bg-secondary flex items-center justify-center">
            <Lock className="h-6 w-6 text-muted-foreground" />
          </div>
          <h1 className="mt-6 font-display text-3xl">Inicia sesión para ver tu perfil</h1>
          <p className="mt-3 text-muted-foreground">
            Esta sección solo está disponible para usuarios registrados.
          </p>
          <Link
            to="/"
            className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Volver al inicio
          </Link>
        </div>
      </AppShell>
    );
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateUser(form);
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <AppShell>
      <div className="max-w-2xl mx-auto px-6 lg:px-10 py-10">
        <p className="text-xs uppercase tracking-[0.22em] text-accent font-medium">Cuenta</p>
        <h1 className="mt-3 font-display text-4xl">Mi perfil</h1>
        <p className="mt-3 text-muted-foreground">
          Mantén tus datos actualizados para que podamos contactarte sobre tus reportes.
        </p>

        <div className="mt-8 flex items-center gap-4 rounded-lg border border-border bg-card p-5">
          <div className="h-14 w-14 rounded-full bg-accent/15 flex items-center justify-center">
            <UserCircle2 className="h-8 w-8 text-accent" />
          </div>
          <div>
            <p className="font-display text-lg">{user.nombre}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <form onSubmit={onSubmit} className="mt-8 space-y-5">
          <Field label="Nombre completo">
            <input
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
              className="w-full rounded-md border border-input bg-card px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </Field>
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Correo electrónico">
              <input
                required
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full rounded-md border border-input bg-card px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </Field>
            <Field label="Teléfono">
              <input
                required
                type="tel"
                value={form.telefono}
                onChange={(e) => setForm({ ...form, telefono: e.target.value })}
                className="w-full rounded-md border border-input bg-card px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </Field>
          </div>
          <Field label="Dirección">
            <input
              required
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
              className="w-full rounded-md border border-input bg-card px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </Field>
          <Field label="Colonia">
            <input
              required
              value={form.colonia}
              onChange={(e) => setForm({ ...form, colonia: e.target.value })}
              className="w-full rounded-md border border-input bg-card px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-accent"
            />
          </Field>

          <div className="flex items-center justify-between border-t border-border pt-6">
            {saved ? (
              <p className="inline-flex items-center gap-2 text-sm text-success">
                <CheckCircle2 className="h-4 w-4" /> Cambios guardados
              </p>
            ) : (
              <p className="text-xs text-muted-foreground">
                Tus datos se guardan en este dispositivo (demo).
              </p>
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate({ to: "/" })}
                className="rounded-md border border-border bg-card px-4 py-2.5 text-sm hover:bg-secondary"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                <Save className="h-4 w-4" />
                Guardar cambios
              </button>
            </div>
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
