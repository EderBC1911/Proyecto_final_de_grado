-- Estado general del laboratorio: Habilitado, No habilitado, Limpieza y Mantenimiento.
-- Requiere haber ejecutado antes cambios_12_ajustes_pruebas.sql (crea la columna).
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE laboratorios
  MODIFY estado_general ENUM('operativo','con_fallas','fuera_de_servicio','habilitado','no_habilitado','limpieza','mantenimiento') NOT NULL DEFAULT 'habilitado';
UPDATE laboratorios SET estado_general = 'habilitado'    WHERE estado_general = 'operativo';
UPDATE laboratorios SET estado_general = 'mantenimiento' WHERE estado_general = 'con_fallas';
UPDATE laboratorios SET estado_general = 'no_habilitado' WHERE estado_general = 'fuera_de_servicio';
ALTER TABLE laboratorios
  MODIFY estado_general ENUM('habilitado','no_habilitado','limpieza','mantenimiento') NOT NULL DEFAULT 'habilitado';
