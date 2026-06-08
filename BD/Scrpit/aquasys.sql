create database aquasys
use aquasys
drop database aquasys
-- 1. TABLA DE COLONIAS (Zonas para Alertas Tempranas y segmentación)
CREATE DATABASE IF NOT EXISTS aquasys;
USE aquasys;

-- 1. TABLA DE COLONIAS (Zonas para Alertas Tempranas y segmentación)
CREATE TABLE colonias (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) UNIQUE NOT NULL,
    hogares INT NOT NULL DEFAULT 0,
    promedio_historico_litros INT NOT NULL DEFAULT 0
);

-- 2. TABLA DE USUARIOS (Catálogo central. Integrado con 'contrasena' para el Login)
CREATE TABLE usuarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(100) UNIQUE NOT NULL,
    contrasena VARCHAR(255) NOT NULL,           
    direccion VARCHAR(255),
    colonia_id BIGINT,
    rol VARCHAR(20) DEFAULT 'registered',       
    limite_consumo_litros INT DEFAULT 16000,    
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (colonia_id) REFERENCES colonias(id) ON DELETE SET NULL
);

-- 3. TABLA DE HISTORIAL DE CONSUMO (Para la gráfica en /consumo)
CREATE TABLE historial_consumo (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    mes_abreviado VARCHAR(10) NOT NULL, 
    anio INT NOT NULL,                  
    litros_consumidos INT NOT NULL,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 4. TABLA DE REPORTES (Fugas, sin servicio, etc. Integrado con IA)
CREATE TABLE reportes (
    id VARCHAR(50) PRIMARY KEY,          
    folio VARCHAR(30) UNIQUE NOT NULL,   
    usuario_id BIGINT NOT NULL,          
    colonia_id BIGINT NOT NULL,          
    tipo VARCHAR(50) NOT NULL,           
    descripcion TEXT NOT NULL,
    descripcion_ia TEXT,                 
    gravedad_estimada VARCHAR(50),       
    direccion VARCHAR(255) NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(30) DEFAULT 'pendiente', 
    prioridad VARCHAR(20) DEFAULT 'media',  
    tecnico VARCHAR(100),                
    latitud DECIMAL(10, 8),             
    longitud DECIMAL(11, 8),
    foto_url TEXT,                       
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (colonia_id) REFERENCES colonias(id) ON DELETE RESTRICT
);

-- 5. TABLA DE NOTIFICACIONES (Alertas de consumo, estado de reporte, etc.)
CREATE TABLE notificaciones (
    id VARCHAR(50) PRIMARY KEY,             
    tipo_notificacion VARCHAR(50) NOT NULL, 
    titulo VARCHAR(150) NOT NULL,
    mensaje TEXT NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    leido BOOLEAN DEFAULT FALSE,
    
    -- Llaves Foráneas (pueden ser nulas dependiendo a quién va dirigida)
    usuario_id BIGINT,                      
    colonia_id BIGINT,                      
    folio_reporte VARCHAR(30),              
    
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (colonia_id) REFERENCES colonias(id) ON DELETE CASCADE,
    FOREIGN KEY (folio_reporte) REFERENCES reportes(folio) ON DELETE SET NULL
);