import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const InputSchema = z.object({
  descripcion: z.string().min(5).max(2000),
  direccion: z.string().max(300).optional().default(""),
});

const TipoEnum = z.enum([
  "fuga",
  "sin_servicio",
  "baja_presion",
  "agua_sucia",
  "alcantarillado",
  "otro",
]);
const NivelEnum = z.enum(["baja", "media", "alta"]);

export const evaluateReport = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => InputSchema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) {
      return {
        ok: false as const,
        error: "AI no configurada",
      };
    }

    const body = {
      model: "google/gemini-3-flash-preview",
      messages: [
        {
          role: "system",
          content:
            "Eres un analista de reportes de un organismo de agua potable. Clasificas y priorizas averías reportadas por ciudadanos. Respondes únicamente llamando a la herramienta provista.",
        },
        {
          role: "user",
          content: `Analiza este reporte y clasifícalo.\n\nDescripción: ${data.descripcion}\nDirección: ${data.direccion || "(no proporcionada)"}`,
        },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: "clasificar_reporte",
            description: "Clasifica y prioriza el reporte de avería de agua",
            parameters: {
              type: "object",
              properties: {
                tipo: {
                  type: "string",
                  enum: [
                    "fuga",
                    "sin_servicio",
                    "baja_presion",
                    "agua_sucia",
                    "alcantarillado",
                    "otro",
                  ],
                  description: "Tipo de incidencia detectada",
                },
                gravedad: {
                  type: "string",
                  enum: ["baja", "media", "alta"],
                  description: "Impacto material/sanitario estimado",
                },
                urgencia: {
                  type: "string",
                  enum: ["baja", "media", "alta"],
                  description: "Qué tan rápido debe atenderse",
                },
                resumen: {
                  type: "string",
                  description:
                    "Resumen ejecutivo del problema, en 1-2 frases claras, para el panel del operador",
                },
                acciones: {
                  type: "array",
                  items: { type: "string" },
                  description:
                    "2-4 acciones recomendadas para la cuadrilla, frases cortas",
                },
              },
              required: ["tipo", "gravedad", "urgencia", "resumen", "acciones"],
              additionalProperties: false,
            },
          },
        },
      ],
      tool_choice: {
        type: "function",
        function: { name: "clasificar_reporte" },
      },
    };

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!res.ok) {
      if (res.status === 429) {
        return { ok: false as const, error: "Demasiadas solicitudes, intenta en un momento." };
      }
      if (res.status === 402) {
        return { ok: false as const, error: "Se agotaron los créditos de IA del espacio." };
      }
      const t = await res.text();
      console.error("AI gateway error:", res.status, t);
      return { ok: false as const, error: "Error al consultar la IA." };
    }

    const json = await res.json();
    const call = json.choices?.[0]?.message?.tool_calls?.[0];
    const args = call?.function?.arguments;
    if (!args) {
      return { ok: false as const, error: "La IA no devolvió clasificación." };
    }
    try {
      const parsed = JSON.parse(args);
      const out = z
        .object({
          tipo: TipoEnum,
          gravedad: NivelEnum,
          urgencia: NivelEnum,
          resumen: z.string().min(1).max(500),
          acciones: z.array(z.string().min(1).max(200)).min(1).max(6),
        })
        .parse(parsed);
      return { ok: true as const, result: out };
    } catch (e) {
      console.error("AI parse error:", e);
      return { ok: false as const, error: "Respuesta de IA inválida." };
    }
  });
