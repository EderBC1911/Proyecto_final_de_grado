-- Cuentas (usuarios de Windows/Linux) de cada equipo, por ejemplo INGSISTEMAS o L4B0R4T0R10S.
-- Son texto libre: no son usuarios del sistema SigeLab.
SET NAMES utf8mb4;
USE sigelab;

CREATE TABLE IF NOT EXISTS equipo_cuentas (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  equipo_id INT UNSIGNED NOT NULL,
  nombre    VARCHAR(80) NOT NULL,
  UNIQUE KEY uq_cuenta_equipo (equipo_id, nombre),
  CONSTRAINT fk_cuenta_equipo FOREIGN KEY (equipo_id) REFERENCES equipos(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
