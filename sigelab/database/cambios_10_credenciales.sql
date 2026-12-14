-- Credenciales: jornada y horario laboral de cada persona + datos de la oficina de los administradores
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE usuarios
  ADD COLUMN jornada     ENUM('manana_tarde','tarde_noche','todo_dia') NULL,
  ADD COLUMN entrada_lv  TIME NULL,   -- lunes a viernes
  ADD COLUMN salida_lv   TIME NULL,
  ADD COLUMN entrada_sab TIME NULL,   -- sábados
  ADD COLUMN salida_sab  TIME NULL;

-- Valores iniciales para las cuentas que ya existen (se pueden editar desde Credenciales)
UPDATE usuarios SET jornada = 'todo_dia',     entrada_lv = '08:00', salida_lv = '20:00', entrada_sab = '08:00', salida_sab = '18:00' WHERE rol = 'coordinador';
UPDATE usuarios SET jornada = 'manana_tarde', entrada_lv = '06:45', salida_lv = '14:00', entrada_sab = '06:45', salida_sab = '12:30' WHERE rol = 'practicante';

CREATE TABLE IF NOT EXISTS oficina (
  id        TINYINT UNSIGNED PRIMARY KEY,   -- siempre 1: hay una sola oficina
  sede      VARCHAR(60),
  puerta    VARCHAR(80),
  bloque    VARCHAR(80),
  piso      VARCHAR(40),
  direccion VARCHAR(200)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO oficina (id, sede, puerta, bloque, piso, direccion)
VALUES (1, 'Sede 3', 'Puerta del fondo', 'Bloq. Ciencias básicas', 'Segundo piso', 'Carrera 59 No. 59 – 65 (Nte. Centro Histórico)')
ON DUPLICATE KEY UPDATE id = id;
