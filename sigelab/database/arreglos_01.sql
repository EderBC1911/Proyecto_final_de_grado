-- 1) Corrige los nombres con ñ y tildes que se guardaron mal.
-- 2) Elimina el laboratorio de prueba "Laboratorio 1" con todo lo que tenga asociado
--    (mesas, equipos, elementos, reportes, préstamos, observaciones, horarios y aperturas).
--
-- Ejecutar DESPUÉS de cambios_02_aperturas.sql.
SET NAMES utf8mb4;
USE sigelab;

-- 1) Nombres
UPDATE laboratorios SET nombre = 'Diseño'     WHERE nombre LIKE 'Dise%'  AND BINARY nombre <> BINARY 'Diseño';
UPDATE laboratorios SET nombre = 'Telemática' WHERE nombre LIKE 'Telem%' AND BINARY nombre <> BINARY 'Telemática';

-- 2) Laboratorio de prueba (si ya no existe, no hace nada)
SET @lab := (SELECT id FROM laboratorios WHERE nombre = 'Laboratorio 1');

DELETE r FROM reportes r
  LEFT JOIN equipos e                ON e.id  = r.equipo_id
  LEFT JOIN mesas m                  ON m.id  = e.mesa_id
  LEFT JOIN elementos_laboratorio el ON el.id = r.elemento_id
WHERE m.laboratorio_id = @lab OR el.laboratorio_id = @lab;

DELETE p FROM prestamos p
  LEFT JOIN equipos e ON e.id = p.equipo_id
  LEFT JOIN mesas m   ON m.id = e.mesa_id
WHERE p.laboratorio_id = @lab OR m.laboratorio_id = @lab;

DELETE FROM observaciones        WHERE laboratorio_id = @lab;
DELETE FROM solicitudes_apertura WHERE laboratorio_id = @lab;

DELETE e FROM equipos e
  JOIN mesas m ON m.id = e.mesa_id
WHERE m.laboratorio_id = @lab;

DELETE FROM elementos_laboratorio WHERE laboratorio_id = @lab;
DELETE FROM laboratorios          WHERE id = @lab;   -- mesas y horarios se eliminan en cascada

-- Verificación: deben quedar solo los 5 laboratorios
SELECT id, nombre, piso, sede FROM laboratorios ORDER BY nombre;
