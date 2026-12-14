-- Formulario de reporte:
--  * reportes.prioridad (alta / media / baja)
--  * equipos.etiqueta: el nombre corto que se ve en el mapa (PC-06); "nombre" queda como el nombre real del PC
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE reportes
  ADD COLUMN prioridad ENUM('alta','media','baja') NOT NULL DEFAULT 'media' AFTER categoria;

ALTER TABLE equipos
  ADD COLUMN etiqueta VARCHAR(20) NULL AFTER nombre;

-- Los equipos que ya existen conservan lo que se veía en el mapa
UPDATE equipos SET etiqueta = nombre WHERE etiqueta IS NULL;
