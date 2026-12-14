-- Solicitudes de apertura: el profesor pide que le abran el laboratorio
-- cuando llega a clase y no hay un practicante presente.
SET NAMES utf8mb4;
USE sigelab;

CREATE TABLE IF NOT EXISTS solicitudes_apertura (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  profesor_id    INT UNSIGNED NOT NULL,
  laboratorio_id INT UNSIGNED NOT NULL,
  estado         ENUM('pendiente','atendida','cancelada') NOT NULL DEFAULT 'pendiente',
  atendida_por   INT UNSIGNED NULL,
  atendida_at    TIMESTAMP NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_apertura_estado (estado, created_at),
  CONSTRAINT fk_apertura_prof FOREIGN KEY (profesor_id)    REFERENCES usuarios(id),
  CONSTRAINT fk_apertura_lab  FOREIGN KEY (laboratorio_id) REFERENCES laboratorios(id),
  CONSTRAINT fk_apertura_aten FOREIGN KEY (atendida_por)   REFERENCES usuarios(id)
) ENGINE=InnoDB;
