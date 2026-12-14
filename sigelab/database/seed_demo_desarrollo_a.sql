-- DEMO para ver el mapa: arma "Desarrollo de software A" como en el diseño
-- (6 mesas con 3 equipos, PC del profesor, 2 aires, cortinas, proyector y luces).
-- Ejecutar UNA sola vez y después de cambios_03_mapa.sql. Se puede borrar luego
-- desde "Modificar laboratorio".
SET NAMES utf8mb4;
USE sigelab;

SET @lab := (SELECT id FROM laboratorios WHERE nombre = 'Desarrollo de software A');

INSERT INTO mesas (laboratorio_id, lado, numero) VALUES
  (@lab, 'izquierda', 1), (@lab, 'izquierda', 2), (@lab, 'izquierda', 3),
  (@lab, 'derecha',   1), (@lab, 'derecha',   2), (@lab, 'derecha',   3),
  (@lab, 'profesor',  1);

SET @i1 := (SELECT id FROM mesas WHERE laboratorio_id = @lab AND lado = 'izquierda' AND numero = 1);
SET @i2 := (SELECT id FROM mesas WHERE laboratorio_id = @lab AND lado = 'izquierda' AND numero = 2);
SET @i3 := (SELECT id FROM mesas WHERE laboratorio_id = @lab AND lado = 'izquierda' AND numero = 3);
SET @d1 := (SELECT id FROM mesas WHERE laboratorio_id = @lab AND lado = 'derecha'   AND numero = 1);
SET @d2 := (SELECT id FROM mesas WHERE laboratorio_id = @lab AND lado = 'derecha'   AND numero = 2);
SET @d3 := (SELECT id FROM mesas WHERE laboratorio_id = @lab AND lado = 'derecha'   AND numero = 3);
SET @pr := (SELECT id FROM mesas WHERE laboratorio_id = @lab AND lado = 'profesor'  AND numero = 1);

INSERT INTO equipos (nombre, codigo_unisb, mesa_id) VALUES
  ('PC-01', 'DSA-PC-01', @i1), ('PC-02', 'DSA-PC-02', @i1), ('PC-03', 'DSA-PC-03', @i1),
  ('PC-04', 'DSA-PC-04', @i2), ('PC-05', 'DSA-PC-05', @i2), ('PC-06', 'DSA-PC-06', @i2),
  ('PC-07', 'DSA-PC-07', @i3), ('PC-08', 'DSA-PC-08', @i3), ('PC-09', 'DSA-PC-09', @i3),
  ('PC-10', 'DSA-PC-10', @d1), ('PC-11', 'DSA-PC-11', @d1), ('PC-12', 'DSA-PC-12', @d1),
  ('PC-13', 'DSA-PC-13', @d2), ('PC-14', 'DSA-PC-14', @d2), ('PC-15', 'DSA-PC-15', @d2),
  ('PC-16', 'DSA-PC-16', @d3), ('PC-17', 'DSA-PC-17', @d3), ('PC-18', 'DSA-PC-18', @d3),
  ('PC-Prof', 'DSA-PC-PROF', @pr);

-- Sin zona: cada elemento se dibuja en su posición por defecto según el tipo
INSERT INTO elementos_laboratorio (nombre, codigo_unisb, tipo, laboratorio_id) VALUES
  ('Aire acondicionado 1', 'DSA-AA-1', 'aire_acondicionado', @lab),
  ('Aire acondicionado 2', 'DSA-AA-2', 'aire_acondicionado', @lab),
  ('Cortina de sol',       'DSA-CS-1', 'cortina_sol',         @lab),
  ('Proyector',            'DSA-PR-1', 'proyector',           @lab),
  ('Cortina de proyector', 'DSA-CP-1', 'cortina_proyector',   @lab),
  ('Luces',                'DSA-LZ-1', 'luz',                 @lab);
