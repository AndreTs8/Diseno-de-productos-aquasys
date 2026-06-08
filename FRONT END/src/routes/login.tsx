import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useState } from "react";
import api from "@/lib/api";
import { AppShell } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { AlertCircle, Loader2 } from "lucide-react";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const [email, setEmail] = useState("");
  const [contrasena, setContrasena] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await api.post("/usuarios/login", { email, contrasena });
      localStorage.setItem("user", JSON.stringify(res.data));
      navigate({ to: "/" });
    } catch (e: any) {
      if (e.response && e.response.status === 401) {
        setError("El correo o la contraseña son incorrectos.");
      } else {
        setError("No se pudo establecer conexión con el servidor de AquaSys.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell>
      <div className="max-w-md mx-auto py-16 px-4">
        <Card className="border border-border bg-card">
          <CardHeader>
            <CardTitle className="text-2xl font-display text-foreground">Iniciar Sesión</CardTitle>
            <CardDescription>Ingresa a tu cuenta para gestionar tus reportes hídricos.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Correo Electrónico</label>
                <Input
                  type="email"
                  required
                  placeholder="ejemplo@correo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-sm font-medium">Contraseña</label>
                <Input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={contrasena}
                  onChange={(e) => setContrasena(e.target.value)}
                />
              </div>

              {error && (
                <div className="rounded-md bg-destructive/15 p-3 text-xs text-destructive flex items-center gap-2 border border-destructive/20">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <Button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary/90 text-primary-foreground">
                {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Ingresar al Sistema
              </Button>
              <div className="flex items-center justify-between mt-4">
  <div className="flex items-center space-x-2">
    <input 
      type="checkbox" 
      id="remember" 
      checked={rememberMe} 
      onChange={(e) => setRememberMe(e.target.checked)}
      className="rounded border-border"
    />
    <label htmlFor="remember" className="text-sm text-muted-foreground">Recordarme</label>
  </div>
  
  <Link to="/reset-password" className="text-sm text-accent hover:underline">
    ¿Olvidaste tu contraseña?
  </Link>
</div>
            </form>
          </CardContent>
          <CardFooter className="flex justify-center border-t border-border pt-4 text-sm text-muted-foreground">
            ¿No tienes una cuenta?{" "}
            <Link to="/registro" className="text-accent font-medium hover:underline ml-1">
              Regístrate aquí
            </Link>
          </CardFooter>
        </Card>
      </div>
    </AppShell>
  );
}