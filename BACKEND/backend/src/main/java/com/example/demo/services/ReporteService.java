package com.example.demo.service;

import com.example.demo.model.Reporte;
import com.example.demo.repository.ReporteRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class ReporteService {

    @Autowired
    private ReporteRepository reporteRepository;

    public List<Reporte> obtenerTodos() {
        return reporteRepository.findAll();
    }

    public List<Reporte> obtenerPorUsuario(Long usuarioId) {
        return reporteRepository.findByUsuarioIdOrderByFechaDesc(usuarioId);
    }

    public Reporte crearReporte(Reporte reporte) {
        // Simulamos la creación del ID tipo "r_12345" que espera tu frontend
        if (reporte.getId() == null) {
            reporte.setId("r_" + System.currentTimeMillis());
        }
        return reporteRepository.save(reporte);
    }

    public Reporte actualizarEstado(String id, String nuevoEstado) {
        Reporte reporte = reporteRepository.findById(id).orElseThrow(() -> new RuntimeException("Reporte no encontrado"));
        reporte.setEstado(nuevoEstado);
        return reporteRepository.save(reporte);
    }
}