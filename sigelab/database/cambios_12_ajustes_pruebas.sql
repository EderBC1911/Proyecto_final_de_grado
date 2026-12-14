-- Ajustes tras las pruebas:
--  * laboratorios: estado general del laboratorio (lo actualiza el personal desde la pantalla principal)
-- (Los estados de los préstamos están en cambios_13_prestamos_pendiente.sql)
SET NAMES utf8mb4;
USE sigelab;

-- Agrega la columna solo si todavía no existe (se puede ejecutar dos veces sin error)
SET @existe = (SELECT COUNT(*) FROM information_schema.COLUMNS
               WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'laboratorios' AND COLUMN_NAME = 'estado_general');
SET @sql = IF(@existe = 0,
  "ALTER TABLE laboratorios ADD COLUMN estado_general ENUM('operativo','con_fallas','fuera_de_servicio') NOT NULL DEFAULT 'operativo' AFTER descripcion",
  'SELECT 1');
PREPARE q FROM @sql; EXECUTE q; DEALLOCATE PREPARE q;
