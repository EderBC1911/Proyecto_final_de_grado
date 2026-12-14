-- Mapa del laboratorio:
--  * mesas: lado (izquierda / derecha / profesor); el número se repite por lado
--  * elementos: zona del laboratorio donde se dibujan (NULL = posición por defecto según su tipo)
--  * reportes: detalle estructurado (componentes con falla, fallo común, etc.)
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE mesas
  ADD COLUMN lado ENUM('izquierda','derecha','profesor') NOT NULL DEFAULT 'izquierda' AFTER laboratorio_id;

-- Primero el índice nuevo y después se quita el viejo (la llave foránea necesita un índice siempre)
ALTER TABLE mesas ADD UNIQUE KEY uq_mesa_lab_lado (laboratorio_id, lado, numero);
ALTER TABLE mesas DROP INDEX uq_mesa_lab;

ALTER TABLE elementos_laboratorio
  ADD COLUMN zona ENUM('arriba_izquierda','arriba_centro','arriba_derecha','centro',
                       'abajo_izquierda','abajo_centro','abajo_derecha') NULL AFTER laboratorio_id;

ALTER TABLE reportes
  ADD COLUMN detalle JSON NULL AFTER descripcion;
