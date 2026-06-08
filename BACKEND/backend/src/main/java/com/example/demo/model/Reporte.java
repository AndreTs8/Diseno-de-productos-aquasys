package com.example.demo.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Table(name = "reportes")
@Data
public class Reporte {
    @Id
    private String id; // El frontend envía "r_12345"

    @Column(unique = true, nullable = false)
    private String folio;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(name = "colonia_id", nullable = false)
    private Long coloniaId;

    @Column(nullable = false)
    private String tipo;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String descripcion;

    @Column(name = "descripcion_ia", columnDefinition = "TEXT")
    private String descripcionIa;

    @Column(name = "gravedad_estimada")
    private String gravedadEstimada;

    @Column(nullable = false)
    private String direccion;

    @Column(updatable = false)
    private LocalDateTime fecha = LocalDateTime.now();

    private String estado = "pendiente";
    private String prioridad = "media";
    private String tecnico;
    private Double latitud;
    private Double longitud;

    @Column(name = "foto_url", columnDefinition = "LONGTEXT")
    private String fotoUrl;
}