-- Panel de solicitudes y reportes:
--  * reportes: respuesta del personal (respuesta, quién y cuándo)
--  * prestamos: estado "pendiente" (recién solicitado) y datos del equipo/lugar/asignatura pedidos
-- Ejecutar DESPUÉS de cambios_07_etiqueta_portatiles.sql.
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE reportes
  ADD COLUMN respuesta      VARCHAR(500) NULL AFTER detalle,
  ADD COLUMN respondido_por INT UNSIGNED NULL AFTER respuesta,
  ADD COLUMN respondido_at  TIMESTAMP NULL AFTER respondido_por,
  ADD CONSTRAINT fk_rep_resp FOREIGN KEY (respondido_por) REFERENCES usuarios(id);

ALTER TABLE prestamos
  MODIFY COLUMN estado ENUM('pendiente','no_entregado','entregado') NOT NULL DEFAULT 'pendiente',
  ADD COLUMN tipo_equipo       VARCHAR(80)  NULL AFTER equipo_id,
  ADD COLUMN lugar             VARCHAR(120) NULL AFTER tipo_equipo,
  ADD COLUMN codigo_asignatura VARCHAR(30)  NULL AFTER lugar;

-- Los préstamos que ya existían y nunca se entregaron quedan como pendientes
UPDATE prestamos SET estado = 'pendiente' WHERE estado = 'no_entregado' AND cancelado = 0;
