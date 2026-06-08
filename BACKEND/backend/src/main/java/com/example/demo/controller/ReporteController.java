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
@CrossOrigin(origins = "*")
public class ReporteController {

    @Autowired
    private ReporteService reporteService;

    @Autowired
    private ReporteRepository reporteRepository;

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
    public ResponseEntity<Map<String, String>> analizarConIA(@RequestBody Map<String, String> payload) {
        String descripcion = payload.get("descripcion");
        Map<String, String> analisis = predictivoIAService.analizarIncidencia(descripcion);
        return ResponseEntity.ok(analisis);
    }

    @PostMapping("/crear")
    public ResponseEntity<Reporte> crearReporte(@RequestBody Reporte reporte) {
        return ResponseEntity.ok(reporteRepository.save(reporte));
    }

}