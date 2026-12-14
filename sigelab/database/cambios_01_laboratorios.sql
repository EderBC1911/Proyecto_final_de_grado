-- Para bases de datos YA creadas: agrega piso y sede a los laboratorios.
-- (El esquema completo sigelab_schema.sql ya incluye estas columnas para instalaciones nuevas.)
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE laboratorios
  ADD COLUMN piso TINYINT UNSIGNED NULL AFTER nombre,
  ADD COLUMN sede VARCHAR(30) NOT NULL DEFAULT 'Sede 3' AFTER piso;
