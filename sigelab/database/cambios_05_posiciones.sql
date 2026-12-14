-- Posiciones y numeración automática:
--  * equipos.posicion : lugar del PC dentro de su mesa (1, 2, 3...)
--  * mesas.zona       : dónde se dibuja el escritorio del profesor (se puede mover)
--  * etiquetas        : PC-01, PC-02... se asignan por POSICIÓN, no por equipo.
--                       Orden: mesas izquierdas (1,2,3...), luego derechas (1,2,3...);
--                       dentro de cada mesa, por posición. El escritorio del profesor es PC-Prof.
-- Ejecutar DESPUÉS de cambios_04_reportes.sql (necesita la columna etiqueta).
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE equipos
  ADD COLUMN posicion SMALLINT UNSIGNED NOT NULL DEFAULT 1 AFTER mesa_id;

ALTER TABLE mesas
  ADD COLUMN zona ENUM('arriba_izquierda','arriba_centro','arriba_derecha','centro',
                       'abajo_izquierda','abajo_centro','abajo_derecha') NULL AFTER numero;

-- Posición inicial: el orden en que ya estaban dentro de cada mesa
UPDATE equipos e
JOIN (SELECT id, ROW_NUMBER() OVER (PARTITION BY mesa_id ORDER BY id) AS rn FROM equipos) x ON x.id = e.id
SET e.posicion = x.rn;

-- Etiquetas de las mesas normales
UPDATE equipos e
JOIN (
  SELECT q.id, ROW_NUMBER() OVER (
           PARTITION BY m.laboratorio_id
           ORDER BY FIELD(m.lado, 'izquierda', 'derecha'), m.numero, q.posicion, q.id) AS rn
  FROM equipos q JOIN mesas m ON m.id = q.mesa_id
  WHERE m.lado <> 'profesor'
) x ON x.id = e.id
SET e.etiqueta = CONCAT('PC-', LPAD(x.rn, 2, '0'));

-- Escritorio del profesor
UPDATE equipos e JOIN mesas m ON m.id = e.mesa_id
SET e.etiqueta = 'PC-Prof'
WHERE m.lado = 'profesor';

-- Al mover un PC a una mesa llena, los PCs se corren en cadena. Para eso el trigger
-- permite pasar de 4 por un instante cuando la aplicación lo indica (la API comprueba al final).
DROP TRIGGER IF EXISTS trg_equipos_mesa_upd;
DELIMITER $$
CREATE TRIGGER trg_equipos_mesa_upd BEFORE UPDATE ON equipos
FOR EACH ROW
BEGIN
  IF @sigelab_sin_tope IS NULL AND NEW.mesa_id <> OLD.mesa_id
     AND (SELECT COUNT(*) FROM equipos WHERE mesa_id = NEW.mesa_id) >= 4 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una mesa no puede tener más de 4 computadores';
  END IF;
END$$
DELIMITER ;
