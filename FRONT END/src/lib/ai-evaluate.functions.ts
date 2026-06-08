import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import axios from "axios";

const InputSchema = z.object({
  descripcion: z.string().min(5).max(2000),
  direccion: z.string().max(300).optional().default(""),
});

// 2. Definimos qué esperamos recibir de tu Backend Java
const ResultSchema = z.object({
  descripcionIa: z.string(),
  gravedadEstimada: z.enum(["baja", "media", "alta"]),
});

const TipoEnum = z.enum([
  "fuga", "sin_servicio", "baja_presion", "agua_sucia", "alcantarillado", "otro",
]);

export const evaluateReport = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }) => {
    try {
      const response = await axios.post("http://localhost:8080/api/reportes/analizar-ia", {
        descripcion: data.descripcion,
        direccion: data.direccion
      });

      const result = ResultSchema.parse(response.data);

      return {
        ok: true as const,
        result: {
          tipo: "fuga", 
          gravedad: result.gravedadEstimada,
          urgencia: result.gravedadEstimada, 
          resumen: result.descripcionIa, 
          acciones: ["Inspeccionar área", "Notificar a cuadrilla técnica"],
        }
      };

    } catch (error) {
      console.error("Error conectando con Java Backend:", error);
      return { 
        ok: false as const, 
        error: "No se pudo conectar con el servidor de análisis (Asegúrate que Java esté corriendo)." 
      };
    }
  });