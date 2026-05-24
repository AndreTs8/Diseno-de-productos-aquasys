package com.example.demo.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "historial_consumo")
@Data
@NoArgsConstructor
public class HistorialConsumo {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(name = "mes_abreviado", nullable = false, length = 10)
    private String mesAbreviado;

    @Column(nullable = false)
    private Integer anio;

    @Column(name = "litros_consumidos", nullable = false)
    private Integer litrosConsumidos;
}