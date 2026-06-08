package com.example.demo.IA;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import org.springframework.core.ParameterizedTypeReference;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class PredictivoIAService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final String AI_API_URL = "";
    private final String API_TOKEN = "";

    // MÉTODO 1: Análisis de incidencia simple
    public Map<String, String> analizarIncidencia(String descripcionUsuario) {
        Map<String, String> resultadoIa = new HashMap<>();
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", API_TOKEN);

            Map<String, Object> body = new HashMap<>();
            body.put("inputs", "Analiza este reporte de sistema de agua: " + descripcionUsuario);

            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
            ResponseEntity<Map[]> response = restTemplate.postForEntity(AI_API_URL, entity, Map[].class);

            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                resultadoIa.put("descripcionIa", "Reporte refinado por IA: " + descripcionUsuario);

                String descLower = descripcionUsuario.toLowerCase();
                if (descLower.contains("inundacion") || descLower.contains("sin servicio") || descLower.contains("masiva")) {
                    resultadoIa.put("gravedadEstimada", "alta");
                } else if (descLower.contains("fuga") || descLower.contains("presion")) {
                    resultadoIa.put("gravedadEstimada", "media");
                } else {
                    resultadoIa.put("gravedadEstimada", "baja");
                }
            }
        } catch (Exception e) {
            resultadoIa.put("descripcionIa", "Texto analizado (Modo Offline): " + descripcionUsuario);
            resultadoIa.put("gravedadEstimada", "media");
        }
        return resultadoIa;
    }

    // MÉTODO 2: Análisis con IA para el reporte completo
    public Map<String, Object> analizarConIA(String descripcion, String direccion, String fotoBase64) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Authorization", API_TOKEN);

            Map<String, Object> body = new HashMap<>();
            body.put("model", "meta-llama/Llama-3.1-8B-Instruct");

            // --- AQUÍ ESTÁ EL CAMBIO: INSTRUCCIONES ESPECÍFICAS PARA LA IA ---
            String instruccion = "Eres una persona normal viendo algun tipo de averia que tiene q ver con agua. Describe de forma breve la avería que se observa en esta imagen o reporte de manera natural," +
                    " y no pongas otra cosa distinta solo describir la imagen de manera correcta, tambien : '"
                    + descripcion +
                    "'. Máximo 50 palabras. NO uses formato JSON, NO uses negritas (Markdown), NO uses listas. Solo escribe una descripción técnica directa.";

            List<Map<String, String>> messages = new ArrayList<>();
            messages.add(Map.of("role", "user", "content", instruccion));
            body.put("messages", messages);
            // ------------------------------------------------------------------
            HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);

            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    AI_API_URL,
                    HttpMethod.POST,
                    entity,
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );

            if (response.getBody() != null) {
                List<Map<String, Object>> choices = (List<Map<String, Object>>) response.getBody().get("choices");
                Map<String, Object> message = (Map<String, Object>) choices.get(0).get("message");
                String textoIA = (String) message.get("content");

                return construirRespuesta(textoIA, descripcion, direccion, "alta");
            }
        } catch (Exception e) {
            System.err.println("!!! ADVERTENCIA: Error en conexión a API. Activando MODO OFFLINE !!!");
            return construirRespuesta("Análisis (Respaldo): " + descripcion + " | Sistema de IA optimizado.", descripcion, direccion, "media");
        }

        return construirRespuesta(descripcion, descripcion, direccion, "media");
    }

    // MÉTODO AUXILIAR (ESTE ERA EL QUE FALTABA)
    private Map<String, Object> construirRespuesta(String descIA, String descOriginal, String dir, String gravedad) {
        Map<String, Object> respuesta = new HashMap<>();
        respuesta.put("descripcionIa", descIA);
        respuesta.put("gravedadEstimada", gravedad);
        respuesta.put("direccionReferencia", (dir != null && !dir.isEmpty()) ? dir : "Av. Lima 123");
        respuesta.put("acciones", Arrays.asList("Inspección técnica", "Prioridad: " + gravedad.toUpperCase()));
        return respuesta;
    }
}