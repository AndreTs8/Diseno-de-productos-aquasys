package com.example.demo.repository;
import com.example.demo.model.Reporte;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface ReporteRepository extends JpaRepository<Reporte, String> {
    List<Reporte> findByUsuarioIdOrderByFechaDesc(Long usuarioId);
}