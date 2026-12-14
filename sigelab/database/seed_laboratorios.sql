-- Los 5 laboratorios de los diseños. Se puede ejecutar más de una vez sin duplicar.
SET NAMES utf8mb4;
USE sigelab;

INSERT INTO laboratorios (nombre, piso, sede) VALUES
  ('Desarrollo de software A', 2, 'Sede 3'),
  ('Desarrollo de software B', 2, 'Sede 3'),
  ('Diseño',                   3, 'Sede 3'),
  ('Arquitectura y Redes',     4, 'Sede 3'),
  ('Telemática',               4, 'Sede 3')
ON DUPLICATE KEY UPDATE piso = VALUES(piso), sede = VALUES(sede);
