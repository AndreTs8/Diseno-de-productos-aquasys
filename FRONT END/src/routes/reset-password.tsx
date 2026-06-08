import { createFileRoute, Link } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useState } from "react";
import { ArrowLeft, Mail } from "lucide-react";

export const Route = createFileRoute("/reset-password")({
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const [enviado, setEnviado] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Demo: Simulamos el envío del correo
    setEnviado(true);
  };

  return (
    <AppShell>
      <div className="max-w-md mx-auto py-20 px-6">
        <Link to="/login" className="flex items-center text-sm text-muted-foreground hover:text-foreground mb-6">
          <ArrowLeft className="h-4 w-4 mr-2" /> Volver al login
        </Link>
        
        <h1 className="text-3xl font-display mb-4">Recuperar contraseña</h1>
        <p className="text-muted-foreground mb-8">
          {enviado 
            ? "Hemos enviado un enlace de recuperación a tu correo electrónico." 
            : "Ingresa tu correo y te enviaremos las instrucciones para restablecer tu contraseña."}
        </p>

        {!enviado && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              className="w-full p-3 border rounded-md"
            />
            <button type="submit" className="w-full bg-primary text-white p-3 rounded-md font-medium hover:bg-primary/90">
              Enviar instrucciones
            </button>
          </form>
        )}
      </div>
    </AppShell>
  );
}