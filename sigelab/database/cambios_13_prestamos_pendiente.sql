-- Préstamos: el estado "no_entregado" desaparece y se queda "pendiente".
-- Quedan: pendiente, entregado (y cancelado, que es una marca aparte).
-- Sirve tanto si ya ejecutaste la versión anterior de cambios_12 como si no.
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE prestamos
  MODIFY estado ENUM('pendiente','no_entregado','entregado') NOT NULL DEFAULT 'pendiente';
UPDATE prestamos SET estado = 'pendiente' WHERE estado = 'no_entregado';
ALTER TABLE prestamos
  MODIFY estado ENUM('pendiente','entregado') NOT NULL DEFAULT 'pendiente';
