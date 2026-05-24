create database aquasys
use aquasys

-- 1. TABLA DE COLONIAS (Zonas para Alertas Tempranas y segmentación)

CREATE TABLE colonias (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) UNIQUE NOT NULL,
    hogares INT NOT NULL DEFAULT 0,
    promedio_historico_litros INT NOT NULL DEFAULT 0
);

-- 2. TABLA DE USUARIOS (Catálogo central de clientes y administradores)
CREATE TABLE usuarios (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    email VARCHAR(100) UNIQUE NOT NULL,
    direccion VARCHAR(255),
    colonia_id BIGINT,
    rol VARCHAR(20) DEFAULT 'registered',       -- 'guest', 'registered', 'admin'
    limite_consumo_litros INT DEFAULT 16000,    -- Meta de ahorro que el usuario define en /consumo
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    
    FOREIGN KEY (colonia_id) REFERENCES colonias(id) ON DELETE SET NULL
);

-- 3. TABLA DE HISTORIAL DE CONSUMO (Para la gráfica en /consumo)
CREATE TABLE historial_consumo (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    usuario_id BIGINT NOT NULL,
    mes_abreviado VARCHAR(10) NOT NULL, -- Ej: 'Nov', 'Dic', 'Ene'
    anio INT NOT NULL,                  -- Ej: 2025, 2026
    litros_consumidos INT NOT NULL,
    
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 4. TABLA DE REPORTES (Fugas, sin servicio, baja presión, etc.)

CREATE TABLE reportes (
    id VARCHAR(50) PRIMARY KEY,          -- Se mantiene string si tu frontend genera IDs tipo "r_12345", sino usar BIGINT
    folio VARCHAR(30) UNIQUE NOT NULL,   -- Ej: AG-2026-00184
    usuario_id BIGINT NOT NULL,          -- Quien hizo el reporte
    colonia_id BIGINT NOT NULL,          -- Dónde ocurre el reporte
    tipo VARCHAR(50) NOT NULL,           -- fuga, sin_servicio, baja_presion, agua_sucia, alcantarillado, otro
    descripcion TEXT NOT NULL,
    direccion VARCHAR(255) NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    estado VARCHAR(30) DEFAULT 'pendiente', -- pendiente, en_proceso, resuelto
    prioridad VARCHAR(20) DEFAULT 'media',  -- baja, media, alta
    tecnico VARCHAR(100),                -- Cuadrilla o persona asignada
    latitud DECIMAL(10, 8),              -- Coordenadas enviadas desde el mapa
    longitud DECIMAL(11, 8),
    foto_url TEXT,                       -- URL de la evidencia fotográfica (Guardada en S3 o servidor local)
    
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (colonia_id) REFERENCES colonias(id) ON DELETE RESTRICT
);

-- 5. TABLA DE NOTIFICACIONES (Alertas de consumo, estado de reporte, etc.)
CREATE TABLE notificaciones (
    id VARCHAR(50) PRIMARY KEY,             -- ID generado por frontend "n_12345" o puedes cambiarlo a BIGINT AUTO_INCREMENT
    tipo_notificacion VARCHAR(50) NOT NULL, -- estado_reporte, alerta_temprana, alerta_consumo
    titulo VARCHAR(150) NOT NULL,
    mensaje TEXT NOT NULL,
    fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    leido BOOLEAN DEFAULT FALSE,
    
    -- Llaves Foráneas (pueden ser nulas dependiendo a quién va dirigida)
    usuario_id BIGINT,                      -- Si la alerta es para un usuario específico (ej. alerta de consumo)
    colonia_id BIGINT,                      -- Si la alerta es para toda la colonia (ej. fuga masiva en la zona)
    folio_reporte VARCHAR(30),              -- Si la alerta es una actualización de un reporte
    
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (colonia_id) REFERENCES colonias(id) ON DELETE CASCADE,
    FOREIGN KEY (folio_reporte) REFERENCES reportes(folio) ON DELETE SET NULL
);