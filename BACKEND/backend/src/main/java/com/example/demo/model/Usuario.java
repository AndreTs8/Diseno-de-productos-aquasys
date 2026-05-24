package com.example.demo.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "usuarios")
@Data
@NoArgsConstructor
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nombre;

    @Column(length = 20)
    private String telefono;

    @Column(unique = true, nullable = false, length = 100)
    private String email;

    @Column(length = 255)
    private String direccion;

    // Relación: Un usuario pertenece a una colonia
    @ManyToOne
    @JoinColumn(name = "colonia_id")
    private Colonia colonia;

    @Column(length = 20)
    private String rol = "registered";

    @Column(name = "limite_consumo_litros")
    private Integer limiteConsumoLitros = 16000;

    @Column(name = "fecha_registro", updatable = false)
    private LocalDateTime fechaRegistro;

    @PrePersist
    protected void onCreate() {
        this.fechaRegistro = LocalDateTime.now();
    }
}