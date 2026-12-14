-- =====================================================================
-- SIGELAB - Sistema de Gestión de Laboratorios de Informática
-- Esquema de base de datos (MySQL 8.0.16+)
-- Ejecutar con:  mysql -u root -p < sigelab_schema.sql
-- =====================================================================

SET NAMES utf8mb4;   -- asegura que los acentos de los mensajes se guarden bien

CREATE DATABASE IF NOT EXISTS sigelab
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE sigelab;

-- ---------------------------------------------------------------------
-- 1. USUARIOS Y CREDENCIALES
--    Los practicantes rotan cada ~6 meses: el Coordinador administra las
--    credenciales (CRUD sobre esta tabla). La contraseña se guarda con
--    bcrypt, nunca en texto plano.
-- ---------------------------------------------------------------------
CREATE TABLE usuarios (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre        VARCHAR(120) NOT NULL,
  correo        VARCHAR(150) NOT NULL UNIQUE,
  telefono      VARCHAR(20),
  rol           ENUM('profesor','practicante','coordinador') NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  activo        TINYINT(1)   NOT NULL DEFAULT 1,
  jornada       ENUM('manana_tarde','tarde_noche','todo_dia') NULL,
  entrada_lv    TIME NULL,   -- horario laboral lunes a viernes
  salida_lv     TIME NULL,
  entrada_sab   TIME NULL,   -- horario laboral sábados
  salida_sab    TIME NULL,
  created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
                             ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

-- Datos de ubicación de la oficina de los administradores (una sola fila)
CREATE TABLE oficina (
  id        TINYINT UNSIGNED PRIMARY KEY,
  sede      VARCHAR(60),
  puerta    VARCHAR(80),
  bloque    VARCHAR(80),
  piso      VARCHAR(40),
  direccion VARCHAR(200)
) ENGINE=InnoDB;
INSERT INTO oficina VALUES (1, 'Sede 3', 'Puerta del fondo', 'Bloq. Ciencias básicas', 'Segundo piso', 'Carrera 59 No. 59 – 65 (Nte. Centro Histórico)');

-- ---------------------------------------------------------------------
-- 2. LABORATORIOS Y MESAS (5 laboratorios, 1-4 computadores por mesa)
-- ---------------------------------------------------------------------
CREATE TABLE laboratorios (
  id          INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre      VARCHAR(80) NOT NULL UNIQUE,
  piso        TINYINT UNSIGNED NULL,
  sede        VARCHAR(30) NOT NULL DEFAULT 'Sede 3',
  tipo_equipos ENUM('fijos','portatiles') NOT NULL DEFAULT 'fijos',
  descripcion VARCHAR(255),
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE mesas (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  laboratorio_id INT UNSIGNED NOT NULL,
  lado           ENUM('izquierda','derecha','profesor','portatiles') NOT NULL DEFAULT 'izquierda',
  numero         INT UNSIGNED NOT NULL,
  zona           ENUM('arriba_izquierda','arriba_centro','arriba_derecha','centro',
                      'abajo_izquierda','abajo_centro','abajo_derecha') NULL,
  UNIQUE KEY uq_mesa_lab_lado (laboratorio_id, lado, numero),
  CONSTRAINT fk_mesas_lab FOREIGN KEY (laboratorio_id)
    REFERENCES laboratorios(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 3. EQUIPOS DE CÓMPUTO
--    El laboratorio se obtiene a través de la mesa (evita datos duplicados).
-- ---------------------------------------------------------------------
CREATE TABLE equipos (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre            VARCHAR(80) NOT NULL,
  etiqueta          VARCHAR(40) NULL,
  codigo_unisb      VARCHAR(40) NOT NULL UNIQUE,
  mac_address       VARCHAR(17) UNIQUE,
  fecha_instalacion DATE,
  mesa_id           INT UNSIGNED NOT NULL,
  posicion          SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  marca             VARCHAR(60),
  sistema_operativo VARCHAR(60),
  procesador        VARCHAR(80),
  ram               VARCHAR(30),
  grafica           VARCHAR(80),
  disco             VARCHAR(60),
  tipo              VARCHAR(40),
  capacidad         VARCHAR(40),
  -- AJUSTAR los estados a los que uses en la interfaz
  estado_general    ENUM('operativo','con_fallas','fuera_de_servicio') NOT NULL DEFAULT 'operativo',
  estado_pantalla   ENUM('operativo','con_fallas','fuera_de_servicio') NOT NULL DEFAULT 'operativo',
  estado_raton      ENUM('operativo','con_fallas','fuera_de_servicio') NOT NULL DEFAULT 'operativo',
  estado_teclado    ENUM('operativo','con_fallas','fuera_de_servicio') NOT NULL DEFAULT 'operativo',
  estado_pc         ENUM('operativo','con_fallas','fuera_de_servicio') NOT NULL DEFAULT 'operativo',
  estado_internet   ENUM('operativo','con_fallas','fuera_de_servicio') NOT NULL DEFAULT 'operativo',
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_equipos_mesa FOREIGN KEY (mesa_id) REFERENCES mesas(id)
) ENGINE=InnoDB;

CREATE TABLE programas_instalados (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  equipo_id INT UNSIGNED NOT NULL,
  nombre    VARCHAR(100) NOT NULL,
  version   VARCHAR(40),
  UNIQUE KEY uq_programa_equipo (equipo_id, nombre),
  CONSTRAINT fk_prog_equipo FOREIGN KEY (equipo_id)
    REFERENCES equipos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- "Usuarios asociados" a un equipo (AJUSTAR si significa otra cosa)
CREATE TABLE equipo_usuarios (
  equipo_id  INT UNSIGNED NOT NULL,
  usuario_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (equipo_id, usuario_id),
  CONSTRAINT fk_eu_equipo  FOREIGN KEY (equipo_id)  REFERENCES equipos(id)   ON DELETE CASCADE,
  CONSTRAINT fk_eu_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id)  ON DELETE CASCADE
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 4. ELEMENTOS DE LABORATORIO (aires, proyectores, luces, cortinas)
-- ---------------------------------------------------------------------
CREATE TABLE elementos_laboratorio (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre            VARCHAR(80) NOT NULL,
  codigo_unisb      VARCHAR(40) NOT NULL UNIQUE,
  tipo              ENUM('aire_acondicionado','proyector','luz',
                         'cortina_sol','cortina_proyector') NOT NULL,
  fecha_instalacion DATE,
  laboratorio_id    INT UNSIGNED NOT NULL,
  zona              ENUM('arriba_izquierda','arriba_centro','arriba_derecha','centro',
                         'abajo_izquierda','abajo_centro','abajo_derecha') NULL,
  marca             VARCHAR(60),
  descripcion_corta VARCHAR(255),
  estado_general    ENUM('operativo','con_fallas','fuera_de_servicio') NOT NULL DEFAULT 'operativo',
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_elem_lab FOREIGN KEY (laboratorio_id) REFERENCES laboratorios(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 5. REPORTES (antes "tickets")
--    Apuntan a un equipo O a un elemento de laboratorio, nunca a ambos.
-- ---------------------------------------------------------------------
CREATE TABLE reportes (
  id           INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  autor_id     INT UNSIGNED NOT NULL,
  categoria    ENUM('software','hardware') NOT NULL,
  prioridad    ENUM('alta','media','baja') NOT NULL DEFAULT 'media',
  equipo_id    INT UNSIGNED NULL,
  elemento_id  INT UNSIGNED NULL,
  descripcion  TEXT NOT NULL,
  detalle      JSON NULL,
  respuesta      VARCHAR(500) NULL,
  respondido_por INT UNSIGNED NULL,
  respondido_at  TIMESTAMP NULL,
  estado       ENUM('sin_atender','en_proceso','atendido') NOT NULL DEFAULT 'sin_atender',
  atendido_por INT UNSIGNED NULL,
  atendido_at  TIMESTAMP NULL,
  created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                         ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_reportes_estado (estado),
  CONSTRAINT fk_rep_autor    FOREIGN KEY (autor_id)     REFERENCES usuarios(id),
  CONSTRAINT fk_rep_equipo   FOREIGN KEY (equipo_id)    REFERENCES equipos(id),
  CONSTRAINT fk_rep_elemento FOREIGN KEY (elemento_id)  REFERENCES elementos_laboratorio(id),
  CONSTRAINT fk_rep_atiende  FOREIGN KEY (atendido_por) REFERENCES usuarios(id),
  CONSTRAINT fk_rep_resp     FOREIGN KEY (respondido_por) REFERENCES usuarios(id),
  CONSTRAINT chk_rep_un_objetivo
    CHECK ((equipo_id IS NOT NULL) + (elemento_id IS NOT NULL) = 1)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 6. OBSERVACIONES (nota corta sobre un laboratorio; una sola respuesta,
--    la más reciente sobrescribe a la anterior)
-- ---------------------------------------------------------------------
CREATE TABLE observaciones (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  autor_id       INT UNSIGNED NOT NULL,
  laboratorio_id INT UNSIGNED NOT NULL,
  texto          VARCHAR(300) NOT NULL,
  respuesta      VARCHAR(300) NULL,
  respondido_por INT UNSIGNED NULL,
  respondido_at  TIMESTAMP NULL,
  created_at     TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_obs_autor FOREIGN KEY (autor_id)       REFERENCES usuarios(id),
  CONSTRAINT fk_obs_lab   FOREIGN KEY (laboratorio_id) REFERENCES laboratorios(id),
  CONSTRAINT fk_obs_resp  FOREIGN KEY (respondido_por) REFERENCES usuarios(id)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 7. PRÉSTAMOS (los solicita el Profesor; los gestiona Practicante/Coordinador)
-- ---------------------------------------------------------------------
CREATE TABLE prestamos (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  profesor_id       INT UNSIGNED NOT NULL,
  laboratorio_id    INT UNSIGNED NULL,
  equipo_id         INT UNSIGNED NULL,
  tipo_equipo       VARCHAR(80) NULL,
  lugar             VARCHAR(120) NULL,
  codigo_asignatura VARCHAR(30) NULL,
  fecha_inicio      DATETIME NOT NULL,
  duracion_horas    INT UNSIGNED NOT NULL,
  estado            ENUM('pendiente','entregado') NOT NULL DEFAULT 'pendiente',
  cancelado         TINYINT(1) NOT NULL DEFAULT 0,
  contacto_nombre   VARCHAR(120) NOT NULL,
  contacto_telefono VARCHAR(20),
  contacto_correo   VARCHAR(150),
  gestionado_por    INT UNSIGNED NULL,
  created_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pres_prof   FOREIGN KEY (profesor_id)    REFERENCES usuarios(id),
  CONSTRAINT fk_pres_lab    FOREIGN KEY (laboratorio_id) REFERENCES laboratorios(id),
  CONSTRAINT fk_pres_equipo FOREIGN KEY (equipo_id)      REFERENCES equipos(id),
  CONSTRAINT fk_pres_gest   FOREIGN KEY (gestionado_por) REFERENCES usuarios(id),
  CONSTRAINT chk_pres_duracion CHECK (duracion_horas > 0),
  CONSTRAINT chk_pres_objetivo CHECK (laboratorio_id IS NOT NULL OR equipo_id IS NOT NULL)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 8. HORARIO SEMANAL POR LABORATORIO (lunes a sábado)
-- ---------------------------------------------------------------------
CREATE TABLE horarios (
  id             INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  laboratorio_id INT UNSIGNED NOT NULL,
  dia_semana     TINYINT UNSIGNED NOT NULL,   -- 1 = lunes ... 6 = sábado
  hora_inicio    TIME NOT NULL,
  hora_fin       TIME NOT NULL,
  codigo         VARCHAR(20),
  asignatura     VARCHAR(120) NOT NULL,
  docente        VARCHAR(120),
  grupo          VARCHAR(30),
  KEY idx_horario_lab_dia (laboratorio_id, dia_semana),
  CONSTRAINT fk_hor_lab FOREIGN KEY (laboratorio_id)
    REFERENCES laboratorios(id) ON DELETE CASCADE,
  CONSTRAINT chk_hor_dia   CHECK (dia_semana BETWEEN 1 AND 6),
  CONSTRAINT chk_hor_rango CHECK (hora_fin > hora_inicio)
) ENGINE=InnoDB;

-- ---------------------------------------------------------------------
-- 9. REGLAS DE NEGOCIO (triggers)
--    Nota: DELIMITER funciona en el cliente mysql / Workbench.
-- ---------------------------------------------------------------------
DELIMITER $$

-- Máximo 4 computadores por mesa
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

-- Máximo 2 aires, 2 proyectores, 2 cortinas de sol y 2 pantallas de
-- proyector por laboratorio (las luces son ilimitadas)
CREATE TRIGGER trg_elementos_lim_ins BEFORE INSERT ON elementos_laboratorio
FOR EACH ROW
BEGIN
  IF NEW.tipo <> 'luz' AND (
       SELECT COUNT(*) FROM elementos_laboratorio
       WHERE laboratorio_id = NEW.laboratorio_id AND tipo = NEW.tipo
     ) >= 2 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Máximo 2 elementos de este tipo por laboratorio';
  END IF;
END$$

CREATE TRIGGER trg_elementos_lim_upd BEFORE UPDATE ON elementos_laboratorio
FOR EACH ROW
BEGIN
  IF NEW.tipo <> 'luz'
     AND (NEW.tipo <> OLD.tipo OR NEW.laboratorio_id <> OLD.laboratorio_id)
     AND (SELECT COUNT(*) FROM elementos_laboratorio
          WHERE laboratorio_id = NEW.laboratorio_id AND tipo = NEW.tipo) >= 2 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Máximo 2 elementos de este tipo por laboratorio';
  END IF;
END$$

DELIMITER ;

-- ---------------------------------------------------------------------
-- 10. VISTAS (laboratorio derivado y "cantidad de reportes")
-- ---------------------------------------------------------------------
CREATE VIEW v_equipos AS
SELECT e.*, m.laboratorio_id, m.numero AS mesa_numero,
       (SELECT COUNT(*) FROM reportes r WHERE r.equipo_id = e.id) AS cantidad_reportes
FROM equipos e
JOIN mesas m ON m.id = e.mesa_id;

CREATE VIEW v_elementos AS
SELECT el.*,
       (SELECT COUNT(*) FROM reportes r WHERE r.elemento_id = el.id) AS cantidad_reportes
FROM elementos_laboratorio el;

-- ---------------------------------------------------------------------
-- 11. SOLICITUDES DE APERTURA (el profesor pide que le abran el laboratorio)
-- ---------------------------------------------------------------------
CREATE TABLE solicitudes_apertura (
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

-- Cuentas (usuarios de Windows/Linux) de cada equipo; son texto libre, no usuarios de SigeLab
CREATE TABLE equipo_cuentas (
  id        INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  equipo_id INT UNSIGNED NOT NULL,
  nombre    VARCHAR(80) NOT NULL,
  UNIQUE KEY uq_cuenta_equipo (equipo_id, nombre),
  CONSTRAINT fk_cuenta_equipo FOREIGN KEY (equipo_id) REFERENCES equipos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

