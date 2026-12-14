-- Laboratorio con portátiles (Arquitectura y Redes): no tienen lugar fijo, así que no usan mesas.
--  * laboratorios.tipo_equipos : 'fijos' (PCs en mesas) o 'portatiles'
--  * mesas.lado 'portatiles'   : "contenedor" interno de los portátiles del laboratorio (sin límite de 4)
-- Ejecutar DESPUÉS de cambios_05_posiciones.sql.
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE laboratorios
  ADD COLUMN tipo_equipos ENUM('fijos','portatiles') NOT NULL DEFAULT 'fijos' AFTER sede;

ALTER TABLE mesas
  MODIFY COLUMN lado ENUM('izquierda','derecha','profesor','portatiles') NOT NULL DEFAULT 'izquierda';

UPDATE laboratorios SET tipo_equipos = 'portatiles' WHERE nombre LIKE 'Arquitectura%';

-- Los portátiles no tienen el tope de 4 por mesa
DROP TRIGGER IF EXISTS trg_equipos_mesa_ins;
DROP TRIGGER IF EXISTS trg_equipos_mesa_upd;
DELIMITER $$
CREATE TRIGGER trg_equipos_mesa_ins BEFORE INSERT ON equipos
FOR EACH ROW
BEGIN
  IF (SELECT lado FROM mesas WHERE id = NEW.mesa_id) <> 'portatiles'
     AND (SELECT COUNT(*) FROM equipos WHERE mesa_id = NEW.mesa_id) >= 4 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una mesa no puede tener más de 4 computadores';
  END IF;
END$$

CREATE TRIGGER trg_equipos_mesa_upd BEFORE UPDATE ON equipos
FOR EACH ROW
BEGIN
  IF @sigelab_sin_tope IS NULL AND NEW.mesa_id <> OLD.mesa_id
     AND (SELECT lado FROM mesas WHERE id = NEW.mesa_id) <> 'portatiles'
     AND (SELECT COUNT(*) FROM equipos WHERE mesa_id = NEW.mesa_id) >= 4 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una mesa no puede tener más de 4 computadores';
  END IF;
END$$
DELIMITER ;
