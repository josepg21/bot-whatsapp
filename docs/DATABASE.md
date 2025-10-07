#  Documentación de Base de Datos

## Información General

- **Motor**: MariaDB/MySQL
- **Codificación**: UTF8MB4
- **Collation**: utf8mb4_unicode_ci
- **Nombre de BD**: `bot_whatsapp`

## Esquema de Tablas

### Tabla: `usuarios`

Almacena los usuarios que pueden acceder al panel administrativo.

#### Estructura

```sql
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    correo VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### Campos

| Campo | Tipo | Descripción | Restricciones |
|-------|------|-------------|---------------|
| `id` | INT | Identificador único | PK, Auto Increment |
| `nombre` | VARCHAR(100) | Nombre completo del usuario | NOT NULL |
| `correo` | VARCHAR(100) | Email del usuario | UNIQUE, NOT NULL |
| `password` | VARCHAR(255) | Hash de contraseña | NOT NULL |
| `fecha_registro` | TIMESTAMP | Fecha de creación | DEFAULT CURRENT_TIMESTAMP |

#### Índices

- **PRIMARY KEY**: `id`
- **UNIQUE INDEX**: `correo`

#### Ejemplo de Datos

```sql
INSERT INTO usuarios (nombre, correo, password) VALUES 
('Christopher HCE', 'admin@empresa.com', '$2y$10$ejemplo_hash_contraseña'),
('Soporte Técnico', 'soporte@empresa.com', '$2y$10$otro_hash_contraseña');
```

---

### Tabla: `tickets`

Almacena todos los mensajes recibidos por WhatsApp como tickets de soporte.

#### Estructura

```sql
CREATE TABLE tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(50) NOT NULL,
  mensaje TEXT NOT NULL,
  estado ENUM('pendiente', 'resuelto') DEFAULT 'pendiente',
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resuelto_por VARCHAR(100) DEFAULT NULL,
  fecha_resolucion TIMESTAMP NULL
);
```

#### Campos

| Campo | Tipo | Descripción | Restricciones |
|-------|------|-------------|---------------|
| `id` | INT | Identificador único del ticket | PK, Auto Increment |
| `numero` | VARCHAR(50) | Número de WhatsApp del remitente | NOT NULL |
| `mensaje` | TEXT | Contenido del mensaje | NOT NULL |
| `estado` | ENUM | Estado actual del ticket | 'pendiente' o 'resuelto' |
| `fecha` | TIMESTAMP | Fecha de creación del ticket | DEFAULT CURRENT_TIMESTAMP |
| `resuelto_por` | VARCHAR(100) | Usuario que resolvió el ticket | NULL por defecto |
| `fecha_resolucion` | TIMESTAMP | Fecha de resolución | NULL por defecto |

#### Índices Recomendados

```sql
-- Índice para búsquedas por número
CREATE INDEX idx_numero ON tickets(numero);

-- Índice para búsquedas por estado
CREATE INDEX idx_estado ON tickets(estado);

-- Índice para búsquedas por fecha
CREATE INDEX idx_fecha ON tickets(fecha DESC);

-- Índice compuesto para consultas frecuentes
CREATE INDEX idx_estado_fecha ON tickets(estado, fecha DESC);
```

#### Ejemplo de Datos

```sql
INSERT INTO tickets (numero, mensaje, estado, resuelto_por, fecha_resolucion) VALUES 
('51987654321@s.whatsapp.net', 'Hola, necesito ayuda con mi pedido #12345', 'resuelto', 'Christopher HCE', '2024-01-20 16:30:00'),
('51912345678@s.whatsapp.net', '¿Cuáles son sus horarios de atención?', 'pendiente', NULL, NULL),
('51998765432@s.whatsapp.net', 'Mi producto llegó defectuoso', 'pendiente', NULL, NULL);
```

---

## Script de Instalación Completo

### install.sql

```sql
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
  fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de registro',
  activo BOOLEAN DEFAULT TRUE COMMENT 'Estado del usuario'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- TABLA: tickets
-- =============================================
DROP TABLE IF EXISTS tickets;

CREATE TABLE tickets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  numero VARCHAR(50) NOT NULL COMMENT 'Número de WhatsApp del remitente',
  mensaje TEXT NOT NULL COMMENT 'Contenido del mensaje recibido',
  estado ENUM('pendiente', 'resuelto', 'cancelado') DEFAULT 'pendiente' COMMENT 'Estado del ticket',
  prioridad ENUM('baja', 'media', 'alta') DEFAULT 'media' COMMENT 'Prioridad del ticket',
  categoria VARCHAR(50) DEFAULT 'general' COMMENT 'Categoría del ticket',
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT 'Fecha de creación',
  resuelto_por VARCHAR(100) DEFAULT NULL COMMENT 'Usuario que resolvió el ticket',
  fecha_resolucion TIMESTAMP NULL COMMENT 'Fecha de resolución',
  notas TEXT DEFAULT NULL COMMENT 'Notas internas del ticket'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================
-- ÍNDICES PARA OPTIMIZACIÓN
-- =============================================

-- Índices para tabla usuarios
CREATE INDEX idx_usuarios_correo ON usuarios(correo);
CREATE INDEX idx_usuarios_activo ON usuarios(activo);

-- Índices para tabla tickets
CREATE INDEX idx_tickets_numero ON tickets(numero);
CREATE INDEX idx_tickets_estado ON tickets(estado);
CREATE INDEX idx_tickets_fecha ON tickets(fecha DESC);
CREATE INDEX idx_tickets_prioridad ON tickets(prioridad);
CREATE INDEX idx_tickets_categoria ON tickets(categoria);
CREATE INDEX idx_tickets_resuelto_por ON tickets(resuelto_por);

-- Índices compuestos para consultas complejas
CREATE INDEX idx_tickets_estado_fecha ON tickets(estado, fecha DESC);
CREATE INDEX idx_tickets_numero_estado ON tickets(numero, estado);

-- =============================================
-- DATOS DE EJEMPLO (OPCIONAL)
-- =============================================

-- Usuario administrador por defecto
INSERT INTO usuarios (nombre, correo, password) VALUES 
('Administrador', 'admin@bot-whatsapp.local', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');

-- Tickets de ejemplo
INSERT INTO tickets (numero, mensaje, estado, categoria, prioridad) VALUES 
('51987654321@s.whatsapp.net', 'Hola, necesito información sobre sus servicios', 'pendiente', 'consulta', 'media'),
('51912345678@s.whatsapp.net', 'Mi pedido llegó incompleto', 'pendiente', 'reclamo', 'alta'),
('51998765432@s.whatsapp.net', '¿Cuáles son sus horarios de atención?', 'resuelto', 'consulta', 'baja');

-- =============================================
-- VISTAS ÚTILES
-- =============================================

-- Vista de tickets pendientes con información resumida
CREATE VIEW vista_tickets_pendientes AS
SELECT 
    id,
    SUBSTRING(numero, 1, LOCATE('@', numero) - 1) as telefono,
    LEFT(mensaje, 100) as mensaje_corto,
    estado,
    prioridad,
    categoria,
    DATE_FORMAT(fecha, '%d/%m/%Y %H:%i') as fecha_formateada,
    TIMESTAMPDIFF(HOUR, fecha, NOW()) as horas_transcurridas
FROM tickets 
WHERE estado = 'pendiente'
ORDER BY 
    CASE prioridad 
        WHEN 'alta' THEN 1
        WHEN 'media' THEN 2
        WHEN 'baja' THEN 3
    END,
    fecha ASC;

-- Vista de estadísticas por día
CREATE VIEW vista_estadisticas_diarias AS
SELECT 
    DATE(fecha) as fecha,
    COUNT(*) as total_tickets,
    SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) as pendientes,
    SUM(CASE WHEN estado = 'resuelto' THEN 1 ELSE 0 END) as resueltos,
    SUM(CASE WHEN estado = 'cancelado' THEN 1 ELSE 0 END) as cancelados
FROM tickets 
GROUP BY DATE(fecha)
ORDER BY fecha DESC;

-- =============================================
-- PROCEDIMIENTOS ALMACENADOS
-- =============================================

DELIMITER //

-- Procedimiento para resolver un ticket
CREATE PROCEDURE ResolverTicket(
    IN p_ticket_id INT,
    IN p_resuelto_por VARCHAR(100),
    IN p_notas TEXT
)
BEGIN
    UPDATE tickets 
    SET 
        estado = 'resuelto',
        resuelto_por = p_resuelto_por,
        fecha_resolucion = NOW(),
        notas = p_notas
    WHERE id = p_ticket_id;
    
    SELECT ROW_COUNT() as tickets_actualizados;
END //

-- Procedimiento para obtener estadísticas generales
CREATE PROCEDURE ObtenerEstadisticas()
BEGIN
    SELECT 
        (SELECT COUNT(*) FROM tickets) as total_tickets,
        (SELECT COUNT(*) FROM tickets WHERE estado = 'pendiente') as pendientes,
        (SELECT COUNT(*) FROM tickets WHERE estado = 'resuelto') as resueltos,
        (SELECT COUNT(*) FROM tickets WHERE DATE(fecha) = CURDATE()) as hoy,
        (SELECT COUNT(*) FROM usuarios WHERE activo = 1) as usuarios_activos;
END //

DELIMITER ;

-- =============================================
-- TRIGGERS
-- =============================================

-- Trigger para log de cambios en tickets
CREATE TABLE IF NOT EXISTS tickets_log (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT,
    campo_modificado VARCHAR(50),
    valor_anterior TEXT,
    valor_nuevo TEXT,
    modificado_por VARCHAR(100),
    fecha_modificacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

DELIMITER //

CREATE TRIGGER tickets_after_update
AFTER UPDATE ON tickets
FOR EACH ROW
BEGIN
    IF OLD.estado != NEW.estado THEN
        INSERT INTO tickets_log (ticket_id, campo_modificado, valor_anterior, valor_nuevo)
        VALUES (NEW.id, 'estado', OLD.estado, NEW.estado);
    END IF;
    
    IF OLD.resuelto_por != NEW.resuelto_por OR (OLD.resuelto_por IS NULL AND NEW.resuelto_por IS NOT NULL) THEN
        INSERT INTO tickets_log (ticket_id, campo_modificado, valor_anterior, valor_nuevo)
        VALUES (NEW.id, 'resuelto_por', OLD.resuelto_por, NEW.resuelto_por);
    END IF;
END //

DELIMITER ;

-- =============================================
-- FINALIZACIÓN
-- =============================================

SELECT 'Base de datos bot_whatsapp configurada correctamente!' as mensaje;
SELECT COUNT(*) as total_tablas FROM information_schema.tables WHERE table_schema = 'bot_whatsapp';
SELECT COUNT(*) as total_usuarios FROM usuarios;
SELECT COUNT(*) as total_tickets FROM tickets;
```

## Consultas Útiles

### Estadísticas Básicas

```sql
-- Resumen general de tickets
SELECT 
    estado,
    COUNT(*) as cantidad,
    ROUND(COUNT(*) * 100.0 / (SELECT COUNT(*) FROM tickets), 2) as porcentaje
FROM tickets 
GROUP BY estado;

-- Tickets por día de los últimos 7 días
SELECT 
    DATE(fecha) as fecha,
    COUNT(*) as tickets_creados
FROM tickets 
WHERE fecha >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
GROUP BY DATE(fecha)
ORDER BY fecha DESC;

-- Top 10 números con más tickets
SELECT 
    SUBSTRING(numero, 1, LOCATE('@', numero) - 1) as telefono,
    COUNT(*) as total_tickets,
    SUM(CASE WHEN estado = 'pendiente' THEN 1 ELSE 0 END) as pendientes
FROM tickets 
GROUP BY numero
ORDER BY total_tickets DESC
LIMIT 10;
```

### Mantenimiento

```sql
-- Limpiar tickets antiguos (más de 6 meses y resueltos)
DELETE FROM tickets 
WHERE estado = 'resuelto' 
AND fecha < DATE_SUB(NOW(), INTERVAL 6 MONTH);

-- Optimizar tablas
OPTIMIZE TABLE tickets;
OPTIMIZE TABLE usuarios;

-- Verificar integridad
CHECK TABLE tickets;
CHECK TABLE usuarios;
```

## Backup y Restauración

### Crear Backup

```bash
# Backup completo
mysqldump -u root -p bot_whatsapp > backup_bot_whatsapp_$(date +%Y%m%d_%H%M%S).sql

# Solo estructura
mysqldump -u root -p --no-data bot_whatsapp > estructura_bot_whatsapp.sql

# Solo datos
mysqldump -u root -p --no-create-info bot_whatsapp > datos_bot_whatsapp.sql
```

### Restaurar Backup

```bash
# Restaurar backup completo
mysql -u root -p bot_whatsapp < backup_bot_whatsapp_20240120_143000.sql
```

## Configuraciones de Rendimiento

### Para MySQL/MariaDB

```ini
# Configuraciones recomendadas en my.cnf
[mysqld]
innodb_buffer_pool_size = 256M
innodb_log_file_size = 64M
innodb_flush_log_at_trx_commit = 2
query_cache_size = 32M
query_cache_type = 1
max_connections = 200
```
