import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useEffect, useState } from "react";
import api from "@/lib/api";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Loader2, AlertCircle } from "lucide-react";

export const Route = createFileRoute("/mis-reportes")({
  component: MisReportesPage,
});

function MisReportesPage() {
  const [reportes, setReportes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Al cargar la página, traemos los reportes del backend
  useEffect(() => {
    async function cargarReportes() {
      try {
        setLoading(true);
        // Llamada al endpoint listar de tu Java Controller
        const res = await api.get("/reportes/listar");
        setReportes(res.data);
      } catch (err) {
        setError("No se pudieron cargar los reportes.");
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    cargarReportes();
  }, []);

  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-6 py-10">
        <h1 className="text-4xl font-display mb-8">Mis reportes</h1>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin h-10 w-10 text-accent" />
          </div>
        ) : error ? (
          <div className="p-4 bg-red-50 text-red-600 rounded flex gap-2">
            <AlertCircle /> {error}
          </div>
        ) : (
          <Card className="overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Folio</TableHead>
                  <TableHead>Tipo</TableHead>
                  <TableHead>Gravedad</TableHead>
                  <TableHead>Dirección</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reportes.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-10">
                      No tienes reportes enviados aún.
                    </TableCell>
                  </TableRow>
                ) : (
                  reportes.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono font-medium">{r.folio}</TableCell>
                      <TableCell className="capitalize">{r.tipo}</TableCell>
                      <TableCell className="capitalize">{r.gravedadEstimada}</TableCell>
                      <TableCell>{r.direccion}</TableCell>
                      <TableCell>
                        <span className="px-2 py-1 bg-secondary rounded text-xs">Pendiente</span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        )}
      </div>
    </AppShell>
  );
}