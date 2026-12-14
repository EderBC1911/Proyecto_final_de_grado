-- Código de la asignatura en los horarios (viene en el PDF: "(5913) REDES Y COMUNICACIONES")
SET NAMES utf8mb4;
USE sigelab;

ALTER TABLE horarios ADD COLUMN codigo VARCHAR(20) NULL AFTER hora_fin;
