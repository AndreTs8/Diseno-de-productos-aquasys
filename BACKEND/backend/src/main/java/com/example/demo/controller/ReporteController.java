package com.example.demo.controller;

import com.example.demo.IA.PredictivoIAService;
import com.example.demo.model.Reporte;
import com.example.demo.repository.ReporteRepository;
import com.example.demo.service.ReporteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/reportes")
public class ReporteController {

    @Autowired
    private ReporteService reporteService;

    @Autowired
    private ReporteRepository reporteRepository;
    // Agrega esto dentro de tu ReporteController.java
    @GetMapping("/listar")
    public ResponseEntity<List<Reporte>> listarReportes() {
        return ResponseEntity.ok(reporteService.obtenerTodos());
        // Asegúrate de que tu ReporteService tenga el método findAll() o similar
    }

    @GetMapping
    public List<Reporte> obtenerTodos() {
        return reporteService.obtenerTodos();
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<Reporte> obtenerPorUsuario(@PathVariable Long usuarioId) {
        return reporteService.obtenerPorUsuario(usuarioId);
    }

    /*@PostMapping
    public Reporte crearReporte(@RequestBody Reporte reporte) {
        return reporteService.crearReporte(reporte);
    }
*/
    @PutMapping("/{id}/estado")
    public Reporte actualizarEstado(@PathVariable String id, @RequestParam String estado) {
        return reporteService.actualizarEstado(id, estado);
    }

    @Autowired
    private PredictivoIAService predictivoIAService;

    @PostMapping("/analizar-ia")
    public ResponseEntity<?> analizarConIA(@RequestBody Map<String, String> payload) {
        String descripcion = payload.get("descripcion");
        String direccion = payload.get("direccion");
        String fotoBase64 = payload.get("fotoBase64");

        try {
            // El servicio procesa todo y devuelve el JSON que el frontend espera
            Map<String, Object> resultado = predictivoIAService.analizarConIA(descripcion, direccion, fotoBase64);
            return ResponseEntity.ok(resultado);
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.internalServerError().body("Error al procesar IA: " + e.getMessage());
        }
    }

    @PostMapping("/crear")
    public ResponseEntity<Reporte> crearReporte(@RequestBody Reporte reporte) {
        return ResponseEntity.ok(reporteRepository.save(reporte));
    }

    @PutMapping("/actualizar-estado/{id}")
    public ResponseEntity<?> actualizarEstado(@PathVariable String id, @RequestBody Map<String, String> body) {
        // Lógica para buscar el reporte y cambiar su estado (pendiente -> atendido)
        return ResponseEntity.ok(reporteService.actualizarEstado(id, body.get("estado")));
    }
}