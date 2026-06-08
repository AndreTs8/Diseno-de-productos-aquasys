import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import api from "@/lib/api";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { AlertCircle, Loader2 } from "lucide-react";

export const Route = createFileRoute("/registro")({
  component: RegistroPage,
});

function RegistroPage() {
  const [formData, setFormData] = useState({ nombre: "", email: "", contrasena: "", telefono: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleRegistro(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.post("/usuarios/registrar", {
        ...formData,
        coloniaId: 1 // Asignamos ID de colonia por defecto para el MVP
      });
      alert("¡Registro exitoso! Ya puedes iniciar sesión con tu cuenta.");
      navigate({ to: "/login" });
    } catch (e: any) {
      setError("Error al procesar el registro. Asegúrate de que el correo no esté en uso.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-md mx-auto py-12 px-4">
        <Card className="border border-border bg-card">
          <CardHeader>
            <CardTitle className="text-2xl font-display text-foreground">Crear Cuenta</CardTitle>
            <CardDescription>Regístrate en AquaSys para reportar incidencias hídricas en tiempo real.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleRegistro} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Nombre Completo</label>
                <Input
                  type="text"
                  required
                  placeholder="Juan Pérez"
                  value={formData.nombre}
                  onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Correo Electrónico</label>
                <Input
                  type="email"
                  required
                  placeholder="juan.perez@correo.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Contraseña</label>
                <Input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={formData.contrasena}
                  onChange={(e) => setFormData({ ...formData, contrasena: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Teléfono de Contacto</label>
                <Input
                  type="tel"
                  required
                  placeholder="987654321"
                  value={formData.telefono}
                  onChange={(e) => setFormData({ ...formData, telefono: e.target.value })}
                />
              </div>

              {error && (
                <div className="rounded-md bg-destructive/15 p-3 text-xs text-destructive flex items-center gap-2 border border-destructive/20">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full bg-accent hover:bg-accent/90 text-accent-foreground">
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Registrar Cuenta Nueva
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex justify-center border-t border-border pt-4 text-sm text-muted-foreground">
            ¿Ya tienes una cuenta?{" "}
            <Link to="/login" className="text-primary font-medium hover:underline ml-1">
              Inicia sesión
            </Link>
          </CardFooter>
        </Card>
      </div>
    </AppShell>
  );
}