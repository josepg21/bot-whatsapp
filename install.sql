-- =============================================
-- Script de Instalación - Bot WhatsApp
-- Versión: 1.0
-- Autor: Christopher HCE
-- =============================================

-- Crear base de datos si no existe
CREATE DATABASE IF NOT EXISTS bot_whatsapp 
CHARACTER SET utf8mb4 
COLLATE utf8mb4_unicode_ci;

USE bot_whatsapp;

-- =============================================
-- TABLA: usuarios
-- =============================================
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL COMMENT 'Nombre completo del usuario',
  correo VARCHAR(100) UNIQUE NOT NULL COMMENT 'Email único de acceso',
  password VARCHAR(255) NOT NULL COMMENT 'Hash de la contraseña',
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de registro'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLA: tickets
-- =============================================
DROP TABLE IF EXISTS tickets;

CREATE TABLE tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(50) NOT NULL COMMENT 'Número de WhatsApp del remitente',
  mensaje TEXT NOT NULL COMMENT 'Contenido del mensaje recibido',
  estado ENUM('pendiente', 'resuelto') DEFAULT 'pendiente' COMMENT 'Estado del ticket',
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación',
  resuelto_por VARCHAR(100) DEFAULT NULL COMMENT 'Usuario que resolvió el ticket',
  fecha_resolucion TIMESTAMP NULL COMMENT 'Fecha de resolución'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- =============================================

-- Índices para tabla usuarios
CREATE INDEX idx_usuarios_correo ON usuarios(correo);

-- Índices para tabla tickets
CREATE INDEX idx_tickets_numero ON tickets(numero);
CREATE INDEX idx_tickets_estado ON tickets(estado);
CREATE INDEX idx_tickets_fecha ON tickets(fecha DESC);

-- Índices compuestos para consultas complejas
CREATE INDEX idx_tickets_estado_fecha ON tickets(estado, fecha DESC);
CREATE INDEX idx_tickets_numero_estado ON tickets(numero, estado);

-- =============================================
-- USUARIO ADMINISTRADOR POR DEFECTO
-- =============================================

-- Contraseña: admin123 (cambiar después de la instalación)
INSERT INTO usuarios (nombre, correo, password) VALUES 
('Administrador', 'admin@bot-whatsapp.local', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- =============================================
-- FINALIZACIÓN
-- =============================================

SELECT 'Base de datos bot_whatsapp configurada correctamente!' as mensaje;
SELECT COUNT(*) as total_tablas FROM information_schema.tables WHERE table_schema = 'bot_whatsapp';
SELECT 'Usuario administrador creado. Email: admin@bot-whatsapp.local | Password: admin123' as credenciales;
