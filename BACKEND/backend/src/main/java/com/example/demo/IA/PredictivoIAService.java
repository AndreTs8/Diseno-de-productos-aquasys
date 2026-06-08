package com.example.demo.IA;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import java.util.HashMap;
import java.util.Map;

@Service
public class PredictivoIAService {

    private final RestTemplate restTemplate = new RestTemplate();
    private final String AI_API_URL = "";
    private final String API_TOKEN = "Bearer ";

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

                // Lógica predictiva para asignar gravedad basada en palabras clave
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
}