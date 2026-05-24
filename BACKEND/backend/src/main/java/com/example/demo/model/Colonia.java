package com.example.demo.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "colonias")
@Data
@NoArgsConstructor
public class Colonia {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 100)
    private String nombre;

    @Column(nullable = false)
    private Integer hogares = 0;

    @Column(name = "promedio_historico_litros", nullable = false)
    private Integer promedioHistoricoLitros = 0;
}