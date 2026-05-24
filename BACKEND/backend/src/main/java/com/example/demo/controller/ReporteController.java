package com.example.demo.controller;

import com.example.demo.model.Reporte;
import com.example.demo.service.ReporteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reportes")
public class ReporteController {

    @Autowired
    private ReporteService reporteService;

    @GetMapping
    public List<Reporte> obtenerTodos() {
        return reporteService.obtenerTodos();
    }

    @GetMapping("/usuario/{usuarioId}")
    public List<Reporte> obtenerPorUsuario(@PathVariable Long usuarioId) {
        return reporteService.obtenerPorUsuario(usuarioId);
    }

    @PostMapping
    public Reporte crearReporte(@RequestBody Reporte reporte) {
        return reporteService.crearReporte(reporte);
    }

    @PutMapping("/{id}/estado")
    public Reporte actualizarEstado(@PathVariable String id, @RequestParam String estado) {
        return reporteService.actualizarEstado(id, estado);
    }
}