-- En el laboratorio de portátiles la etiqueta es el código del equipo (así se identifica fácil).
-- Ejecutar DESPUÉS de cambios_06_portatiles.sql.
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE equipos MODIFY COLUMN etiqueta VARCHAR(40) NULL;

UPDATE equipos e JOIN mesas m ON m.id = e.mesa_id
SET e.etiqueta = e.codigo_unisb
WHERE m.lado = 'portatiles';
