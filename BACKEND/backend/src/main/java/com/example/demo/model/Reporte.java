package com.example.demo.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.math.BigDecimal;

@Entity
@Table(name = "reportes")
@Data
@NoArgsConstructor
public class Reporte {

    @Id
    private String id; //  IDs como "r_12345"

    @Column(unique = true, nullable = false, length = 30)
    private String folio;

    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @ManyToOne
    @JoinColumn(name = "colonia_id", nullable = false)
    private Colonia colonia;

    @Column(nullable = false, length = 50)
    private String tipo;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String descripcion;

    @Column(nullable = false, length = 255)
    private String direccion;

    private LocalDateTime fecha;

    @Column(length = 30)
    private String estado = "pendiente";

    @Column(length = 20)
    private String prioridad = "media";

    @Column(length = 100)
    private String tecnico;

    @Column(precision = 10, scale = 8)
    private BigDecimal latitud;

    @Column(precision = 11, scale = 8)
    private BigDecimal longitud;

    @Column(name = "foto_url", columnDefinition = "TEXT")
    private String fotoUrl;

    @PrePersist
    protected void onCreate() {
        if (this.fecha == null) this.fecha = LocalDateTime.now();
    }
}