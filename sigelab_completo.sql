-- MySQL dump 10.13  Distrib 8.0.46, for Win64 (x86_64)
--
-- Host: localhost    Database: sigelab
-- ------------------------------------------------------
-- Server version	8.0.46

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Current Database: `sigelab`
--

CREATE DATABASE /*!32312 IF NOT EXISTS*/ `sigelab` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;

USE `sigelab`;

--
-- Table structure for table `elementos_laboratorio`
--

DROP TABLE IF EXISTS `elementos_laboratorio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `elementos_laboratorio` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `codigo_unisb` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tipo` enum('aire_acondicionado','proyector','luz','cortina_sol','cortina_proyector') COLLATE utf8mb4_unicode_ci NOT NULL,
  `fecha_instalacion` date DEFAULT NULL,
  `laboratorio_id` int unsigned NOT NULL,
  `zona` enum('arriba_izquierda','arriba_centro','arriba_derecha','centro','abajo_izquierda','abajo_centro','abajo_derecha') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `marca` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `descripcion_corta` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_general` enum('operativo','con_fallas','fuera_de_servicio') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'operativo',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `codigo_unisb` (`codigo_unisb`),
  KEY `fk_elem_lab` (`laboratorio_id`),
  CONSTRAINT `fk_elem_lab` FOREIGN KEY (`laboratorio_id`) REFERENCES `laboratorios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=32 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `elementos_laboratorio`
--

LOCK TABLES `elementos_laboratorio` WRITE;
/*!40000 ALTER TABLE `elementos_laboratorio` DISABLE KEYS */;
INSERT INTO `elementos_laboratorio` VALUES (2,'Aire acondicionado 1','DSA-AA-1','aire_acondicionado',NULL,2,'arriba_derecha',NULL,NULL,'operativo','2026-10-01 20:36:48','2026-10-13 21:05:36'),(3,'Aire acondicionado 2','DSA-AA-2','aire_acondicionado',NULL,2,'arriba_izquierda',NULL,NULL,'operativo','2026-10-01 20:36:48','2026-10-13 21:05:36'),(4,'Cortina de sol','DSA-CS-1','cortina_sol',NULL,2,'arriba_centro',NULL,NULL,'operativo','2026-10-01 20:36:48','2026-10-13 20:54:40'),(5,'Proyector','DSA-PR-1','proyector',NULL,2,NULL,NULL,NULL,'operativo','2026-10-01 20:36:48','2026-10-01 20:36:48'),(6,'Cortina de proyector','DSA-CP-1','cortina_proyector',NULL,2,NULL,NULL,NULL,'operativo','2026-10-01 20:36:48','2026-10-01 20:36:48'),(7,'Luces','DSA-LZ-1','luz',NULL,2,'abajo_izquierda',NULL,NULL,'operativo','2026-10-01 20:36:48','2026-10-13 21:21:09'),(8,'Aire acondicionado 1','AIREAC00716','aire_acondicionado','2026-10-20',5,NULL,'Mirage',NULL,'operativo','2026-10-13 21:52:32','2026-10-20 20:22:30'),(9,'Aire acondicionado 2','AIREAC00756','aire_acondicionado','2026-10-20',5,NULL,'Mirage',NULL,'operativo','2026-10-13 21:52:32','2026-10-20 20:23:33'),(10,'Proyector 1','VDBEAM00198','proyector','2026-10-20',5,'centro','CASIO',NULL,'operativo','2026-10-13 21:52:32','2026-10-20 20:33:20'),(11,'Cortina de sol 1','AR-CS-1','cortina_sol','2026-10-20',5,NULL,NULL,NULL,'operativo','2026-10-13 21:52:32','2026-10-20 20:23:13'),(12,'Cortina de proyector 1','20081854','cortina_proyector','2026-10-20',5,NULL,'iG',NULL,'operativo','2026-10-13 21:52:32','2026-10-20 20:30:33'),(13,'Luces','AR-LZ-1','luz','2026-10-20',5,'abajo_derecha',NULL,NULL,'operativo','2026-10-13 21:52:32','2026-10-20 20:30:43'),(14,'Aire acondicionado 1','T-AA-1','aire_acondicionado',NULL,6,'abajo_centro',NULL,NULL,'operativo','2026-10-14 18:21:22','2026-11-14 17:13:56'),(15,'Proyector 1','T-PY-1','proyector',NULL,6,'centro',NULL,NULL,'operativo','2026-10-14 18:21:22','2026-11-14 17:13:56'),(16,'Cortina de proyector 1','T-CP-1','cortina_proyector',NULL,6,'abajo_centro',NULL,NULL,'operativo','2026-10-14 18:21:22','2026-10-20 18:25:12'),(17,'Luces','T-LZ-1','luz',NULL,6,'arriba_centro',NULL,NULL,'operativo','2026-10-14 18:21:22','2026-11-14 17:13:56'),(19,'Aire acondicionado 1','DSB-AA-1','aire_acondicionado',NULL,3,NULL,NULL,NULL,'operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(20,'Aire acondicionado 2','DSB-AA-2','aire_acondicionado',NULL,3,NULL,NULL,NULL,'operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(21,'Proyector 1','DSB-PY-1','proyector',NULL,3,NULL,NULL,NULL,'operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(22,'Cortina de sol 1','DSB-CS-1','cortina_sol',NULL,3,NULL,NULL,NULL,'operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(23,'Cortina de proyector 1','DSB-CP-1','cortina_proyector',NULL,3,NULL,NULL,NULL,'operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(24,'Luces','DSB-LZ-1','luz',NULL,3,'abajo_izquierda',NULL,NULL,'operativo','2026-10-20 20:20:23','2026-10-20 20:20:48'),(26,'Aire acondicionado 1','D-AA-1','aire_acondicionado',NULL,4,NULL,NULL,NULL,'operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(27,'Aire acondicionado 2','D-AA-2','aire_acondicionado',NULL,4,NULL,NULL,NULL,'operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(28,'Proyector 1','D-PY-1','proyector',NULL,4,NULL,NULL,NULL,'operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(29,'Cortina de sol 1','D-CS-1','cortina_sol',NULL,4,NULL,NULL,NULL,'operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(30,'Cortina de proyector 1','D-CP-1','cortina_proyector',NULL,4,NULL,NULL,NULL,'operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(31,'Luces','D-LZ-1','luz',NULL,4,NULL,NULL,NULL,'operativo','2026-11-11 19:33:11','2026-11-11 19:33:11');
/*!40000 ALTER TABLE `elementos_laboratorio` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = cp850 */ ;
/*!50003 SET character_set_results = cp850 */ ;
/*!50003 SET collation_connection  = cp850_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_elementos_lim_ins` BEFORE INSERT ON `elementos_laboratorio` FOR EACH ROW BEGIN
  IF NEW.tipo <> 'luz' AND (
       SELECT COUNT(*) FROM elementos_laboratorio
       WHERE laboratorio_id = NEW.laboratorio_id AND tipo = NEW.tipo
     ) >= 2 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Máximo 2 elementos de este tipo por laboratorio';
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = cp850 */ ;
/*!50003 SET character_set_results = cp850 */ ;
/*!50003 SET collation_connection  = cp850_general_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_elementos_lim_upd` BEFORE UPDATE ON `elementos_laboratorio` FOR EACH ROW BEGIN
  IF NEW.tipo <> 'luz'
     AND (NEW.tipo <> OLD.tipo OR NEW.laboratorio_id <> OLD.laboratorio_id)
     AND (SELECT COUNT(*) FROM elementos_laboratorio
          WHERE laboratorio_id = NEW.laboratorio_id AND tipo = NEW.tipo) >= 2 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Máximo 2 elementos de este tipo por laboratorio';
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `equipo_cuentas`
--

DROP TABLE IF EXISTS `equipo_cuentas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipo_cuentas` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `equipo_id` int unsigned NOT NULL,
  `nombre` varchar(80) NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_cuenta_equipo` (`equipo_id`,`nombre`),
  CONSTRAINT `fk_cuenta_equipo` FOREIGN KEY (`equipo_id`) REFERENCES `equipos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=71 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipo_cuentas`
--

LOCK TABLES `equipo_cuentas` WRITE;
/*!40000 ALTER TABLE `equipo_cuentas` DISABLE KEYS */;
INSERT INTO `equipo_cuentas` VALUES (15,21,'INGSISTEMAS'),(16,21,'S3-ARQ-EQ16'),(19,22,'INGSISTEMAS'),(20,22,'S3-ARQ-EQ22'),(21,23,'INGSISTEMAS'),(22,23,'S3-ARQ-EQ09'),(23,24,'INGSISTEMAS'),(24,24,'S3-ARQ-EQ05'),(25,25,'INGSISTEMAS'),(26,25,'S3-ARQ-EQ01'),(27,26,'INGSISTEMAS'),(28,26,'S3-ARQ-EQ06'),(29,27,'INGSISTEMAS'),(30,27,'S3-ARQ-EQ04'),(31,28,'INGSISTEMAS'),(32,28,'S3-ARQ-EQ02'),(63,29,'Administrador'),(64,29,'INGSISTEMAS'),(65,29,'LABORATORIO MULTIPROPOSITO DISEÑO INDUSTRIAL'),(66,30,'Administrador'),(67,30,'INGSISTEMAS'),(38,31,'INGSISTEMAS'),(39,31,'S3-ARQ-EQ10'),(40,32,'INGSISTEMAS'),(41,32,'S3-ARQ-EQ13'),(42,33,'INGSISTEMAS'),(43,33,'S3-ARQ-EQ07'),(44,34,'INGSISTEMAS'),(45,34,'S3-ARQ-EQ08'),(46,35,'INGSISTEMAS'),(47,35,'S3-ARQ-EQDOC'),(48,36,'INGSISTEMAS'),(49,36,'S3-ARQ-EQ14'),(50,37,'INGSISTEMAS'),(51,37,'S3-ARQ-EQ12'),(68,38,'Administrador'),(69,38,'INGSISTEMAS'),(70,38,'LABORATORIO MULTIPROPOSITO DISEÑO INDUSTRIAL'),(55,39,'INGSISTEMAS'),(56,39,'S3-ARQ-EQ15'),(61,40,'INGSISTEMAS'),(62,40,'S3-LABARQ-EQ18'),(59,41,'INGSISTEMAS'),(60,41,'S3-ARQ-EQ20'),(17,42,'INGSISTEMAS'),(18,42,'S3-ARQ-DOC'),(5,129,'INGSISTEMAS'),(6,129,'S3-LABDI-EQ01');
/*!40000 ALTER TABLE `equipo_cuentas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipo_usuarios`
--

DROP TABLE IF EXISTS `equipo_usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipo_usuarios` (
  `equipo_id` int unsigned NOT NULL,
  `usuario_id` int unsigned NOT NULL,
  PRIMARY KEY (`equipo_id`,`usuario_id`),
  KEY `fk_eu_usuario` (`usuario_id`),
  CONSTRAINT `fk_eu_equipo` FOREIGN KEY (`equipo_id`) REFERENCES `equipos` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_eu_usuario` FOREIGN KEY (`usuario_id`) REFERENCES `usuarios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipo_usuarios`
--

LOCK TABLES `equipo_usuarios` WRITE;
/*!40000 ALTER TABLE `equipo_usuarios` DISABLE KEYS */;
/*!40000 ALTER TABLE `equipo_usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `equipos`
--

DROP TABLE IF EXISTS `equipos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `equipos` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `etiqueta` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `codigo_unisb` varchar(40) COLLATE utf8mb4_unicode_ci NOT NULL,
  `mac_address` varchar(17) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_instalacion` date DEFAULT NULL,
  `mesa_id` int unsigned NOT NULL,
  `posicion` smallint unsigned NOT NULL DEFAULT '1',
  `marca` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `sistema_operativo` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `procesador` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ram` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `grafica` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `disco` varchar(60) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tipo` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `capacidad` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_general` enum('operativo','con_fallas','fuera_de_servicio') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'operativo',
  `estado_pantalla` enum('operativo','con_fallas','fuera_de_servicio') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'operativo',
  `estado_raton` enum('operativo','con_fallas','fuera_de_servicio') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'operativo',
  `estado_teclado` enum('operativo','con_fallas','fuera_de_servicio') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'operativo',
  `estado_pc` enum('operativo','con_fallas','fuera_de_servicio') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'operativo',
  `estado_internet` enum('operativo','con_fallas','fuera_de_servicio') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'operativo',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `codigo_unisb` (`codigo_unisb`),
  UNIQUE KEY `mac_address` (`mac_address`),
  KEY `fk_equipos_mesa` (`mesa_id`),
  CONSTRAINT `fk_equipos_mesa` FOREIGN KEY (`mesa_id`) REFERENCES `mesas` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=130 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `equipos`
--

LOCK TABLES `equipos` WRITE;
/*!40000 ALTER TABLE `equipos` DISABLE KEYS */;
INSERT INTO `equipos` VALUES (2,'PC-01','PC-01','DSA-PC-01',NULL,NULL,2,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-02 20:13:32'),(3,'PC-02','PC-05','DSA-PC-02',NULL,NULL,3,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 21:21:04'),(4,'PC-03','PC-02','DSA-PC-03',NULL,NULL,2,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 21:00:40'),(5,'PC-04','PC-04','DSA-PC-04',NULL,NULL,3,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 21:21:04'),(6,'PC-05','PC-06','DSA-PC-05',NULL,NULL,3,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 21:00:40'),(7,'PC-06','PC-03','DSA-PC-06',NULL,NULL,2,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 21:00:40'),(8,'PC-07','PC-07','DSA-PC-07',NULL,NULL,4,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-02 20:13:32'),(9,'PC-08','PC-08','DSA-PC-08',NULL,NULL,4,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 20:54:19'),(10,'PC-09','PC-09','DSA-PC-09',NULL,NULL,4,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 20:57:45'),(14,'PC-13','PC-10','DSA-PC-13',NULL,NULL,5,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 21:10:52'),(15,'PC-14','PC-11','DSA-PC-14',NULL,NULL,5,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 21:00:40'),(16,'PC-15','PC-12','DSA-PC-15',NULL,NULL,5,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 21:00:40'),(17,'PC-16','PC-13','DSA-PC-16',NULL,NULL,7,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-20 18:22:24'),(18,'PC-17','PC-14','DSA-PC-17',NULL,NULL,7,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-20 18:22:24'),(19,'PC-18','PC-15','DSA-PC-18',NULL,NULL,7,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-20 18:22:24'),(20,'PC-Prof','PC-Prof','DSA-PC-PROF',NULL,NULL,8,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-01 20:36:48','2026-10-13 20:54:19'),(21,'S3-ARQ-EQ16','S3-ARQ-EQ16','S3-ARQ-EQ16','C8-CB-9E-2C-A1-82','2026-11-11',10,1,'HP ZBook','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T600 Laptop GPU','954 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-11 19:55:35'),(22,'S3-ARQ-EQ22','S3-ARQ-EQ22','S3-ARQ-EQ22','24-6A-0E-1D-4E-DF','2026-11-11',10,2,'HP ZBook','Windows 11','AMD Ryzen 7 PRO 7840HS','16 GB DDR5','NVIDIA RTX A1000 6GB Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-11 20:08:28'),(23,'S3-ARQ-EQ09','S3-ARQ-EQ09','S3-ARQ-EQ09','F4-7B-09-F1-D3-BC','2026-11-11',10,3,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-11 20:14:58'),(24,'S3-ARQ-EQ05','S3-ARQ-EQ05','S3-ARQ-EQ05','F4-7B-09-F2-EA-90','2026-11-13',10,4,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 19:32:17'),(25,'S3-ARQ-EQ01','S3-ARQ-EQ01','S3-ARQ-EQ01','8A-B8-C8-E8-B5-2E','2026-11-13',10,5,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 19:36:08'),(26,'S3-ARQ-EQ06','S3-ARQ-EQ06','S3-ARQ-EQ06','F4-7B-09-F1-D3-DF','2026-11-13',10,6,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 19:41:13'),(27,'S3-ARQ-EQ04','S3-ARQ-EQ04','S3-ARQ-EQ04','F4-7B-09-F2-ED-A6','2026-11-13',10,7,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 19:44:25'),(28,'S3-ARQ-EQ02','S3-ARQ-EQ02','S3-ARQ-EQ02','F4-7B-09-F2-E9-CD','2026-11-13',10,8,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 19:47:45'),(29,'S3-ARQ-EQ03','S3-ARQ-EQ03','S3-ARQ-EQ03','D5-85-CC-07-70-1B','2026-11-13',10,9,'LENOVO','Windows 10','Intel Core i7-11800H','16 GB DDR4','NVIDIA RTX A3000 Laptop','954 GB SSD Micron','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 21:42:07'),(30,'S3-ARQ-EQ11','S3-ARQ-EQ11','S3-ARQ-EQ11','E0-D0-45-41-CF-12','2026-11-13',10,10,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA RTX A3000 Laptop','954 GB SSD Micron','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 21:42:40'),(31,'S3-ARQ-EQ10','S3-ARQ-EQ10','S3-ARQ-EQ10','F4-7B-09-F1-D4-43','2026-11-13',10,11,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 20:17:03'),(32,'S3-ARQ-EQ13','S3-ARQ-EQ13','S3-ARQ-EQ13','F4-7B-09-F2-EA-C7','2026-11-13',10,12,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 20:18:55'),(33,'S3-ARQ-EQ07','S3-ARQ-EQ07','S3-ARQ-EQ07','F4-7B-09-F2-8C-0D','2026-11-13',10,13,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 20:21:58'),(34,'S3-ARQ-EQ08','S3-ARQ-EQ08','S3-ARQ-EQ08','F4-7B-09-F2-96-76','2026-11-13',10,14,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 20:24:29'),(35,'S3-ARQ-EQDOC','S3-ARQ-EQDOC','S3-ARQ-EQDOC','F4-7B-09-F1-7E-71','2026-11-13',10,15,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 20:33:16'),(36,'S3-ARQ-EQ14','S3-ARQ-EQ14','S3-ARQ-EQ14','F4-26-79-82-7C-6A','2026-11-13',10,16,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 20:35:50'),(37,'S3-ARQ-EQ12','S3-ARQ-EQ12','S3-ARQ-EQ12','CA-86-6F-8F-4A-86','2026-11-13',10,17,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T1200 Laptop','477 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 20:39:21'),(38,'S3-ARQ-EQ17','S3-ARQ-EQ17','S3-ARQ-EQ17','E0-D0-45-41-85-93','2026-11-13',10,18,'LENOVO','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA RTX A3000 Laptop','954 GB SSD Micron','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 21:43:12'),(39,'S3-ARQ-EQ15','S3-ARQ-EQ15','S3-ARQ-EQ15','C8-CB-9E-2C-A1-A0','2026-11-13',10,19,'HP ZBook','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T600 Laptop GPU','954 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 20:57:38'),(40,'S3-ARQ-EQ18','S3-ARQ-EQ18','S3-ARQ-EQ18','C8-CB-9E-2C-A1-78','2026-11-13',10,20,'HP ZBook','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T600 Laptop GPU','954 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 21:41:48'),(41,'S3-ARQ-EQ20','S3-ARQ-EQ20','S3-ARQ-EQ20','C8-CB-9E-2C-A1-69','2026-11-13',10,21,'HP ZBook','Windows 11','Intel Core i7-11800H','16 GB DDR4','NVIDIA T600 Laptop GPU','954 GB SSD SAMSUNG','Portátil','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-13 21:41:30'),(42,'S3-ARQ-DOC','PC-Prof','S3-ARQ-DOC','04-7C-16-F1-CC-A6','2026-10-20',11,1,'LENOVO','Windows 11','Intel Core i7-12700','16 GB DDR5','AMD Radeon RX 6400','SAMSUNG 477 GB SSD','Escritorio','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-10-13 21:52:32','2026-11-11 19:55:44'),(43,'T-PC-01','PC-02','T-PC-01',NULL,NULL,12,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:21','2026-10-14 18:25:21'),(44,'T-PC-02','PC-03','T-PC-02',NULL,NULL,12,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:21','2026-10-14 18:25:21'),(45,'T-PC-03','PC-21','T-PC-03',NULL,NULL,19,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:21','2026-10-14 18:25:21'),(46,'T-PC-04','PC-04','T-PC-04',NULL,NULL,13,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:21','2026-10-14 18:21:22'),(47,'T-PC-05','PC-05','T-PC-05',NULL,NULL,13,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:21','2026-10-14 18:21:22'),(48,'T-PC-06','PC-06','T-PC-06',NULL,NULL,13,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:21','2026-10-14 18:21:22'),(49,'T-PC-07','PC-07','T-PC-07',NULL,NULL,14,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:21','2026-10-14 18:21:22'),(50,'T-PC-08','PC-08','T-PC-08',NULL,NULL,14,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(51,'T-PC-09','PC-09','T-PC-09',NULL,NULL,14,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(52,'T-PC-10','PC-10','T-PC-10',NULL,NULL,15,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(53,'T-PC-11','PC-11','T-PC-11',NULL,NULL,15,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(54,'T-PC-12','PC-12','T-PC-12',NULL,NULL,15,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(55,'T-PC-13','PC-13','T-PC-13',NULL,NULL,16,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(56,'T-PC-14','PC-14','T-PC-14',NULL,NULL,16,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(57,'T-PC-15','PC-15','T-PC-15',NULL,NULL,16,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(58,'T-PC-16','PC-16','T-PC-16',NULL,NULL,17,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(59,'T-PC-17','PC-17','T-PC-17',NULL,NULL,17,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(60,'T-PC-18','PC-18','T-PC-18',NULL,NULL,17,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(61,'T-PC-19','PC-19','T-PC-19',NULL,NULL,18,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(62,'T-PC-20','PC-20','T-PC-20',NULL,NULL,18,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(63,'T-PC-21','PC-01','T-PC-21',NULL,'2026-10-14',12,1,'Lenovo','WIndows 11','i7-5400','4 GB DDR4','RTX 2060','SDD 480',NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:25:21'),(64,'T-PC-22','PC-22','T-PC-22',NULL,NULL,19,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:25:21'),(65,'T-PROF-01','PC-Prof','T-PROF-01',NULL,NULL,20,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-14 18:21:22','2026-10-14 18:21:22'),(66,'DSA-PC-10','PC-16','DSA-PC-10',NULL,NULL,23,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 18:22:39','2026-10-20 18:22:39'),(67,'DSA-PC-11','PC-17','DSA-PC-11',NULL,NULL,23,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 18:22:41','2026-10-20 18:22:41'),(68,'DSA-PC-12','PC-18','DSA-PC-12',NULL,NULL,23,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 18:22:49','2026-10-20 18:22:49'),(69,'DSB-PC-01','PC-01','DSB-PC-01',NULL,NULL,24,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:22','2026-10-20 20:20:23'),(70,'DSB-PC-02','PC-02','DSB-PC-02',NULL,NULL,24,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:22','2026-10-20 20:20:23'),(71,'DSB-PC-03','PC-03','DSB-PC-03',NULL,NULL,24,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:22','2026-10-20 20:20:23'),(72,'DSB-PC-04','PC-04','DSB-PC-04',NULL,NULL,25,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(73,'DSB-PC-05','PC-05','DSB-PC-05',NULL,NULL,25,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(74,'DSB-PC-06','PC-06','DSB-PC-06',NULL,NULL,25,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(75,'DSB-PC-07','PC-07','DSB-PC-07',NULL,NULL,26,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(76,'DSB-PC-08','PC-08','DSB-PC-08',NULL,NULL,26,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(77,'DSB-PC-09','PC-09','DSB-PC-09',NULL,NULL,26,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(78,'DSB-PC-10','PC-10','DSB-PC-10',NULL,NULL,27,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(79,'DSB-PC-11','PC-11','DSB-PC-11',NULL,NULL,27,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(80,'DSB-PC-12','PC-12','DSB-PC-12',NULL,NULL,27,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(81,'DSB-PC-13','PC-13','DSB-PC-13',NULL,NULL,28,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(82,'DSB-PC-14','PC-14','DSB-PC-14',NULL,NULL,28,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(83,'DSB-PC-15','PC-15','DSB-PC-15',NULL,NULL,28,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(84,'DSB-PC-16','PC-16','DSB-PC-16',NULL,NULL,29,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(85,'DSB-PC-17','PC-25','DSB-PC-17',NULL,NULL,34,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(86,'DSB-PC-18','PC-17','DSB-PC-18',NULL,NULL,29,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(87,'DSB-PC-19','PC-24','DSB-PC-19',NULL,NULL,34,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(88,'DSB-PC-20','PC-18','DSB-PC-20',NULL,NULL,30,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(89,'DSB-PC-21','PC-19','DSB-PC-21',NULL,NULL,30,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(90,'DSB-PC-22','PC-20','DSB-PC-22',NULL,NULL,31,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(91,'DSB-PC-23','PC-21','DSB-PC-23',NULL,NULL,31,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(92,'DSB-PC-24','PC-22','DSB-PC-24',NULL,NULL,32,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(93,'DSB-PC-25','PC-23','DSB-PC-25',NULL,NULL,32,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:21:02'),(94,'DSB-PROF-01','PC-Prof','DSB-PROF-01',NULL,NULL,33,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-10-20 20:20:23','2026-10-20 20:20:23'),(95,'D-PC-01','PC-01','D-PC-01',NULL,NULL,35,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(96,'D-PC-02','PC-02','D-PC-02',NULL,NULL,35,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(97,'D-PC-03','PC-03','D-PC-03',NULL,NULL,35,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(98,'D-PC-04','PC-04','D-PC-04',NULL,NULL,36,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(99,'D-PC-05','PC-05','D-PC-05',NULL,NULL,36,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(100,'D-PC-06','PC-06','D-PC-06',NULL,NULL,36,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(101,'D-PC-07','PC-07','D-PC-07',NULL,NULL,37,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(102,'D-PC-08','PC-08','D-PC-08',NULL,NULL,37,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(103,'D-PC-09','PC-09','D-PC-09',NULL,NULL,37,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(104,'D-PC-10','PC-10','D-PC-10',NULL,NULL,38,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(105,'D-PC-11','PC-11','D-PC-11',NULL,NULL,38,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(106,'D-PC-12','PC-12','D-PC-12',NULL,NULL,38,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(107,'D-PC-13','PC-13','D-PC-13',NULL,NULL,39,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(108,'D-PC-14','PC-14','D-PC-14',NULL,NULL,39,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(109,'D-PC-15','PC-15','D-PC-15',NULL,NULL,39,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(110,'D-PC-16','PC-16','D-PC-16',NULL,NULL,40,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(111,'D-PC-17','PC-17','D-PC-17',NULL,NULL,40,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(112,'D-PC-18','PC-32','D-PC-18',NULL,NULL,45,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(113,'D-PC-19','PC-18','D-PC-19',NULL,NULL,41,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(114,'D-PC-20','PC-19','D-PC-20',NULL,NULL,41,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(115,'D-PC-21','PC-20','D-PC-21',NULL,NULL,41,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(116,'D-PC-22','PC-21','D-PC-22',NULL,NULL,42,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(117,'D-PC-23','PC-22','D-PC-23',NULL,NULL,42,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(118,'D-PC-24','PC-23','D-PC-24',NULL,NULL,42,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(119,'D-PC-25','PC-24','D-PC-25',NULL,NULL,43,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(120,'D-PC-26','PC-25','D-PC-26',NULL,NULL,43,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(121,'D-PC-27','PC-26','D-PC-27',NULL,NULL,43,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(122,'D-PC-28','PC-27','D-PC-28',NULL,NULL,44,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(123,'D-PC-29','PC-28','D-PC-29',NULL,NULL,44,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(124,'D-PC-30','PC-29','D-PC-30',NULL,NULL,44,3,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(125,'D-PC-31','PC-30','D-PC-31',NULL,NULL,45,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(126,'D-PC-32','PC-31','D-PC-32',NULL,NULL,45,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:34:13'),(127,'D-PC-33','PC-33','D-PC-33',NULL,NULL,46,1,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(128,'D-PC-34','PC-34','D-PC-34',NULL,NULL,46,2,NULL,NULL,NULL,NULL,NULL,NULL,NULL,NULL,'operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:33:11'),(129,'S3-LABDI-EQ01','PC-Prof','D-PROF-01',NULL,'2026-11-11',47,1,'HP','Windows 11','Inter Core i7-12700','16 GB DDR4','NVIDIA GeForce RTX 3060','477 GB SSD SK hynix','Escritorio','Alta','operativo','operativo','operativo','operativo','operativo','operativo','2026-11-11 19:33:11','2026-11-11 19:36:48');
/*!40000 ALTER TABLE `equipos` ENABLE KEYS */;
UNLOCK TABLES;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_equipos_mesa_ins` BEFORE INSERT ON `equipos` FOR EACH ROW BEGIN
  IF (SELECT lado FROM mesas WHERE id = NEW.mesa_id) <> 'portatiles'
     AND (SELECT COUNT(*) FROM equipos WHERE mesa_id = NEW.mesa_id) >= 4 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una mesa no puede tener más de 4 computadores';
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`root`@`localhost`*/ /*!50003 TRIGGER `trg_equipos_mesa_upd` BEFORE UPDATE ON `equipos` FOR EACH ROW BEGIN
  IF @sigelab_sin_tope IS NULL AND NEW.mesa_id <> OLD.mesa_id
     AND (SELECT lado FROM mesas WHERE id = NEW.mesa_id) <> 'portatiles'
     AND (SELECT COUNT(*) FROM equipos WHERE mesa_id = NEW.mesa_id) >= 4 THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Una mesa no puede tener más de 4 computadores';
  END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `horarios`
--

DROP TABLE IF EXISTS `horarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `horarios` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `laboratorio_id` int unsigned NOT NULL,
  `dia_semana` tinyint unsigned NOT NULL,
  `hora_inicio` time NOT NULL,
  `hora_fin` time NOT NULL,
  `codigo` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `asignatura` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `docente` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `grupo` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_horario_lab_dia` (`laboratorio_id`,`dia_semana`),
  CONSTRAINT `fk_hor_lab` FOREIGN KEY (`laboratorio_id`) REFERENCES `laboratorios` (`id`) ON DELETE CASCADE,
  CONSTRAINT `chk_hor_dia` CHECK ((`dia_semana` between 1 and 6)),
  CONSTRAINT `chk_hor_rango` CHECK ((`hora_fin` > `hora_inicio`))
) ENGINE=InnoDB AUTO_INCREMENT=70 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `horarios`
--

LOCK TABLES `horarios` WRITE;
/*!40000 ALTER TABLE `horarios` DISABLE KEYS */;
INSERT INTO `horarios` VALUES (4,6,1,'15:00:00','18:00:00','5913','REDES Y COMUNICACIONES','BENAVIDES NIEVES YESSID DE LOS ANGELES',NULL),(5,6,1,'18:00:00','21:00:00','5913','REDES Y COMUNICACIONES','HENRIQUEZ CELEDON JAVIER ALFONSO',NULL),(6,6,2,'18:00:00','21:00:00','5913','REDES Y COMUNICACIONES','ROJAS CHARRIS',NULL),(7,6,3,'15:00:00','18:00:00','5913','REDES Y COMUNICACIONES','BENAVIDES NIEVES YESSID DE LOS ANGELES',NULL),(8,6,3,'18:00:00','20:15:00','5967','ELECTIVA DE PROFUNDIZACION II','PEREZ REY JOSE ALFONSO',NULL),(9,6,4,'18:45:00','20:15:00','10038','DISEÑO RACIONAL DE FÁRMACOS','OSPINO BOSSA',NULL),(10,6,5,'09:00:00','12:00:00','6217','ELECTIVA DE PROFUNDIZACIÓN I','LARA CEPEDA JAIR',NULL),(11,6,6,'09:00:00','12:00:00','5912','SISTEMAS OPERATIVOS','GARCIA BARRIOS FABIAN ALONSO',NULL),(12,5,1,'07:00:00','10:00:00','11526','DISEÑO Y MODELADO 3D','TORDECILLA ALTAMAR MARICELL',NULL),(13,5,1,'10:00:00','13:00:00','11455','PROGRAMACIÓN I','OLIVO ESCALANTE INDIRA PAOLA',NULL),(14,5,1,'14:00:00','16:00:00','10458','FORMACIÓN PARA LA INVESTIGACIÓN II','GARCIA GONZALEZ JOSE',NULL),(15,5,1,'16:00:00','18:00:00','11530','DIBUJO MECÁNICO','GELVEZ MUNEVAR PABLO ANTONIO',NULL),(16,5,1,'18:00:00','21:00:00','5919','ELECTIVA PROFESIONAL I ASIGNADO POR LA UNIVERSIDAD',NULL,NULL),(17,5,2,'07:00:00','09:00:00','11455','PROGRAMACIÓN I','OLIVO ESCALANTE INDIRA PAOLA',NULL),(18,5,2,'09:00:00','11:00:00','6149','DISEÑO DE VÍAS','CASTRO CERA KIMBERLY LUCIA',NULL),(19,5,2,'18:00:00','21:00:00','6149','DISEÑO DE VÍAS','LARA CEPEDA JAIR FERNANDO',NULL),(20,5,3,'09:00:00','11:00:00','6149','DISEÑO DE VÍAS','CASTRO CERA KIMBERLY LUCIA',NULL),(21,5,3,'18:00:00','21:00:00','5926','ELECTIVA PROFESIONAL III','ALVAREZ VARGAS SERGIO DANIEL',NULL),(22,5,4,'08:00:00','10:00:00','11524','MECÁNICA ANALÍTICA','GELVEZ MUNEVAR PABLO ANTONIO',NULL),(23,5,4,'14:00:00','17:00:00','11730','FUNDAMENTOS DE TECNOLOGÍAS BIG DATA','ACOSTA TORRES RAFAEL',NULL),(24,5,5,'14:00:00','16:00:00','11526','DISEÑO Y MODELADO 3D','TORDECILLA ALTAMAR MARICELL',NULL),(25,2,1,'14:00:00','17:00:00','11250','ARQUITECTURA DEL COMPUTADOR','MENDEZ TORRENEGRA',NULL),(26,2,1,'18:00:00','21:00:00','5926','ELECTIVA PROFESIONAL III','ALVAREZ VARGAS SERGIO DANIEL',NULL),(27,2,2,'14:00:00','17:00:00','5804','ALGORITMIA Y PROGRAMACION II','GARCIA RESTREPO',NULL),(28,2,2,'18:00:00','21:00:00','5904','BASES DE DATOS','PENARANDA BELLO HERNALDO RAFAEL',NULL),(29,2,3,'07:00:00','10:00:00','5966','DESARROLLO DE APLICACIONES MOVILES','DIMAS REYES JHON KEY',NULL),(30,2,3,'10:00:00','13:00:00','5801','ALGORITMIA Y PROGRAMACIÓN I','GARCIA RESTREPO',NULL),(31,2,3,'14:00:00','17:00:00','5804','ALGORITMIA Y PROGRAMACION II','GARCIA RESTREPO',NULL),(32,2,3,'18:00:00','21:00:00','5926','ELECTIVA PROFESIONAL III','HENRIQUEZ CELEDON JAVIER ALFONSO',NULL),(33,2,4,'07:00:00','10:00:00','5804','ALGORITMIA Y PROGRAMACION II','PATINO SAUCEDO',NULL),(34,2,4,'14:00:00','17:00:00','5804','ALGORITMIA Y PROGRAMACION II','GARCIA RESTREPO',NULL),(35,2,4,'19:30:00','21:00:00','11250','ARQUITECTURA DEL COMPUTADOR','GARCIA BARRIOS FABIAN',NULL),(36,2,5,'07:00:00','10:00:00','5966','DESARROLLO DE APLICACIONES MOVILES','DIMAS REYES JHON KEY',NULL),(37,2,5,'10:00:00','13:00:00','5801','ALGORITMIA Y PROGRAMACIÓN I','GARCIA RESTREPO JOHANNA KARINA',NULL),(38,2,5,'14:00:00','18:00:00','6216','PROYECTO FINAL DE DISEÑO DE INGENIERÍA MULTIMEDIA','POLO RODRIGUEZ CLAUDET',NULL),(39,2,5,'18:00:00','21:00:00','5901','ESTRUCTURA DE DATOS ASIGNADO POR LA UNIVERSIDAD',NULL,NULL),(40,3,1,'14:00:00','16:00:00','11422','EXPRESIÓN GRÁFICA','ARELLANA GUZMAN JENNIFER',NULL),(41,3,1,'18:00:00','21:00:00','5919','ELECTIVA PROFESIONAL I','SANMARTIN MENDOZA PAUL ADOLFO',NULL),(42,3,2,'07:00:00','10:00:00','5966','DESARROLLO DE APLICACIONES MOVILES','DIMAS REYES JHON KEY',NULL),(43,3,2,'15:00:00','18:00:00','5972','ELECTIVA DE PROFUNDIZACION III','MIRANDA GIRALDO',NULL),(44,3,3,'07:00:00','10:00:00','5804','ALGORITMIA Y PROGRAMACION II','PATINO SAUCEDO JANNS',NULL),(45,3,3,'14:00:00','16:00:00','11250','ARQUITECTURA DEL COMPUTADOR','MENDEZ TORRENEGRA',NULL),(46,3,3,'18:00:00','21:00:00','5907','ARQUITECTURA DEL COMPUTADOR','GARCIA BARRIOS FABIAN',NULL),(47,3,4,'07:00:00','10:00:00','5966','DESARROLLO DE APLICACIONES MOVILES','DIMAS REYES JHON KEY',NULL),(48,3,4,'14:00:00','18:00:00','6216','PROYECTO FINAL DE DISEÑO DE INGENIERÍA MULTIMEDIA','CAMARGO PEREZ MANUEL JULIAN',NULL),(49,3,4,'18:00:00','21:00:00','5923','ELECTIVA PROFESIONAL II','HENRIQUEZ CELEDON JAVIER ALFONSO',NULL),(50,3,5,'10:00:00','13:00:00','11731','FUNDAMENTOS DE LENGUAJES DE BASES DE DATOS','VILLAZON VILLARREAL',NULL),(51,3,5,'14:00:00','17:00:00','5804','ALGORITMIA Y PROGRAMACION II','GARCIA RESTREPO JOHANNA KARINA',NULL),(52,3,5,'18:00:00','21:00:00','5919','ELECTIVA PROFESIONAL I','DE LA HOZ CORREA EDUARDO MIGUEL',NULL),(53,4,1,'07:00:00','10:00:00','11454','DIBUJO MECATRÓNICO','FERRER RIQUETT CARLOS MAURO',NULL),(54,4,1,'10:00:00','13:00:00','5967','ELECTIVA DE PROFUNDIZACION II','MADERA SAMPER',NULL),(55,4,1,'13:00:00','16:00:00','11454','DIBUJO MECATRÓNICO','PAEZ ALMENTERO JHEIFER MANUEL',NULL),(56,4,1,'18:00:00','21:00:00','5911','INGENIERÍA DEL SOFTWARE II','CASTRO JIMENEZ ELISEO MANUEL',NULL),(57,4,2,'10:00:00','12:00:00','6015','FUNDAMENTOS DE DISEÑO DE MÁQUINA','CARRASCO GARCIA JUAN',NULL),(58,4,2,'14:00:00','16:00:00','11422','EXPRESIÓN GRÁFICA','DE AVILA PEREIRA HERNANDO JOSE',NULL),(59,4,2,'19:30:00','21:00:00','5920','ANALISIS NUMERICO','VARELA ARREGOCES ERNESTO EDUARDO',NULL),(60,4,3,'09:00:00','11:00:00','6154','INGENIERÍA DE TRANSPORTE','BOLIVAR REDONDO JORGE MARIO',NULL),(61,4,3,'13:00:00','16:00:00','5963','ELECTIVA DE PROFUNDIZACION I','MANJARRES NUÑEZ DAVID MAURICIO',NULL),(62,4,3,'16:00:00','18:00:00','5988','CNC Y PROTOTIPADO RAPIDO 3D','CAMPOS TORANZO YERAL',NULL),(63,4,3,'18:00:00','19:30:00','11486','MÉTODOS NÚMERICOS APLICADOS A INGENIERÍA CIVIL','CABALLERO CALDERON JESUS',NULL),(64,4,4,'09:00:00','11:00:00','5988','CNC Y PROTOTIPADO RAPIDO 3D','GONZALEZ OLIER',NULL),(65,4,4,'11:00:00','13:00:00','11422','EXPRESIÓN GRÁFICA','SAMPAYO GOMEZ ISAMAR PAOLA',NULL),(66,4,5,'07:00:00','09:00:00','11422','EXPRESIÓN GRÁFICA','SAMPAYO GOMEZ ISAMAR PAOLA',NULL),(67,4,5,'09:00:00','13:00:00','11422','EXPRESIÓN GRÁFICA','MANRIQUE MORENO ANDRES FELIPE',NULL),(68,4,5,'14:00:00','17:00:00','7847','ELECTIVA INTERDISCIPLINAR I','AVILA DIAZ VICTOR ALONSO',NULL),(69,4,5,'18:00:00','21:00:00','5911','INGENIERÍA DEL SOFTWARE II','CASTRO JIMENEZ ELISEO MANUEL',NULL);
/*!40000 ALTER TABLE `horarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `laboratorios`
--

DROP TABLE IF EXISTS `laboratorios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `laboratorios` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(80) COLLATE utf8mb4_unicode_ci NOT NULL,
  `piso` tinyint unsigned DEFAULT NULL,
  `sede` varchar(30) COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'Sede 3',
  `tipo_equipos` enum('fijos','portatiles') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'fijos',
  `descripcion` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `estado_general` enum('habilitado','no_habilitado','limpieza','mantenimiento') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'habilitado',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `nombre` (`nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `laboratorios`
--

LOCK TABLES `laboratorios` WRITE;
/*!40000 ALTER TABLE `laboratorios` DISABLE KEYS */;
INSERT INTO `laboratorios` VALUES (2,'Desarrollo de software A',2,'Sede 3','fijos',NULL,'habilitado','2026-10-01 19:48:05'),(3,'Desarrollo de software B',2,'Sede 3','fijos',NULL,'habilitado','2026-10-01 19:48:05'),(4,'Diseño',3,'Sede 3','fijos',NULL,'habilitado','2026-10-01 19:48:05'),(5,'Arquitectura y Redes',4,'Sede 3','portatiles',NULL,'habilitado','2026-10-01 19:48:05'),(6,'Telemática',4,'Sede 3','fijos',NULL,'habilitado','2026-10-01 19:48:05');
/*!40000 ALTER TABLE `laboratorios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `mesas`
--

DROP TABLE IF EXISTS `mesas`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `mesas` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `laboratorio_id` int unsigned NOT NULL,
  `lado` enum('izquierda','derecha','profesor','portatiles') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'izquierda',
  `numero` int unsigned NOT NULL,
  `zona` enum('arriba_izquierda','arriba_centro','arriba_derecha','centro','abajo_izquierda','abajo_centro','abajo_derecha') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_mesa_lab_lado` (`laboratorio_id`,`lado`,`numero`),
  CONSTRAINT `fk_mesas_lab` FOREIGN KEY (`laboratorio_id`) REFERENCES `laboratorios` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `mesas`
--

LOCK TABLES `mesas` WRITE;
/*!40000 ALTER TABLE `mesas` DISABLE KEYS */;
INSERT INTO `mesas` VALUES (2,2,'izquierda',1,NULL),(3,2,'izquierda',2,NULL),(4,2,'izquierda',3,NULL),(5,2,'derecha',1,NULL),(7,2,'derecha',3,NULL),(8,2,'profesor',1,'abajo_derecha'),(10,5,'portatiles',1,NULL),(11,5,'profesor',1,'abajo_izquierda'),(12,6,'izquierda',1,NULL),(13,6,'izquierda',2,NULL),(14,6,'izquierda',3,NULL),(15,6,'izquierda',4,NULL),(16,6,'derecha',1,NULL),(17,6,'derecha',2,NULL),(18,6,'derecha',3,NULL),(19,6,'derecha',4,NULL),(20,6,'profesor',1,'abajo_izquierda'),(23,2,'derecha',4,NULL),(24,3,'izquierda',1,NULL),(25,3,'izquierda',2,NULL),(26,3,'izquierda',3,NULL),(27,3,'izquierda',4,NULL),(28,3,'izquierda',5,NULL),(29,3,'derecha',1,NULL),(30,3,'derecha',2,NULL),(31,3,'derecha',3,NULL),(32,3,'derecha',4,NULL),(33,3,'profesor',1,'abajo_derecha'),(34,3,'derecha',5,NULL),(35,4,'izquierda',1,NULL),(36,4,'izquierda',2,NULL),(37,4,'izquierda',3,NULL),(38,4,'izquierda',4,NULL),(39,4,'izquierda',5,NULL),(40,4,'izquierda',6,NULL),(41,4,'derecha',1,NULL),(42,4,'derecha',2,NULL),(43,4,'derecha',3,NULL),(44,4,'derecha',4,NULL),(45,4,'derecha',5,NULL),(46,4,'derecha',6,NULL),(47,4,'profesor',1,NULL);
/*!40000 ALTER TABLE `mesas` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `observaciones`
--

DROP TABLE IF EXISTS `observaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `observaciones` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `autor_id` int unsigned NOT NULL,
  `laboratorio_id` int unsigned NOT NULL,
  `texto` varchar(300) COLLATE utf8mb4_unicode_ci NOT NULL,
  `respuesta` varchar(300) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `respondido_por` int unsigned DEFAULT NULL,
  `respondido_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_obs_autor` (`autor_id`),
  KEY `fk_obs_lab` (`laboratorio_id`),
  KEY `fk_obs_resp` (`respondido_por`),
  CONSTRAINT `fk_obs_autor` FOREIGN KEY (`autor_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `fk_obs_lab` FOREIGN KEY (`laboratorio_id`) REFERENCES `laboratorios` (`id`),
  CONSTRAINT `fk_obs_resp` FOREIGN KEY (`respondido_por`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `observaciones`
--

LOCK TABLES `observaciones` WRITE;
/*!40000 ALTER TABLE `observaciones` DISABLE KEYS */;
INSERT INTO `observaciones` VALUES (7,3,3,'tiene cables sueltos',NULL,NULL,NULL,'2026-11-14 17:09:09');
/*!40000 ALTER TABLE `observaciones` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `oficina`
--

DROP TABLE IF EXISTS `oficina`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `oficina` (
  `id` tinyint unsigned NOT NULL,
  `sede` varchar(60) DEFAULT NULL,
  `puerta` varchar(80) DEFAULT NULL,
  `bloque` varchar(80) DEFAULT NULL,
  `piso` varchar(40) DEFAULT NULL,
  `direccion` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `oficina`
--

LOCK TABLES `oficina` WRITE;
/*!40000 ALTER TABLE `oficina` DISABLE KEYS */;
INSERT INTO `oficina` VALUES (1,'Sede 3','Puerta del fondo','Bloq. Ciencias básicas','Segundo piso','Carrera 59 No. 59 – 65 (Nte. Centro Histórico)');
/*!40000 ALTER TABLE `oficina` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `prestamos`
--

DROP TABLE IF EXISTS `prestamos`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `prestamos` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `profesor_id` int unsigned NOT NULL,
  `laboratorio_id` int unsigned DEFAULT NULL,
  `equipo_id` int unsigned DEFAULT NULL,
  `tipo_equipo` varchar(80) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `lugar` varchar(120) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `codigo_asignatura` varchar(30) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `fecha_inicio` datetime NOT NULL,
  `duracion_horas` int unsigned NOT NULL,
  `estado` enum('pendiente','entregado') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `cancelado` tinyint(1) NOT NULL DEFAULT '0',
  `contacto_nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `contacto_telefono` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `contacto_correo` varchar(150) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `gestionado_por` int unsigned DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_pres_prof` (`profesor_id`),
  KEY `fk_pres_lab` (`laboratorio_id`),
  KEY `fk_pres_equipo` (`equipo_id`),
  KEY `fk_pres_gest` (`gestionado_por`),
  CONSTRAINT `fk_pres_equipo` FOREIGN KEY (`equipo_id`) REFERENCES `equipos` (`id`),
  CONSTRAINT `fk_pres_gest` FOREIGN KEY (`gestionado_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `fk_pres_lab` FOREIGN KEY (`laboratorio_id`) REFERENCES `laboratorios` (`id`),
  CONSTRAINT `fk_pres_prof` FOREIGN KEY (`profesor_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `chk_pres_duracion` CHECK ((`duracion_horas` > 0)),
  CONSTRAINT `chk_pres_objetivo` CHECK (((`laboratorio_id` is not null) or (`equipo_id` is not null)))
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `prestamos`
--

LOCK TABLES `prestamos` WRITE;
/*!40000 ALTER TABLE `prestamos` DISABLE KEYS */;
INSERT INTO `prestamos` VALUES (4,3,5,NULL,'Portátil de capacidad baja','MC-205','T-06','2026-10-26 21:00:00',2,'entregado',0,'Juan Perez','34516478925','juan.perez@unisimon.edu.co',2,'2026-10-26 19:11:37','2026-11-13 21:23:28'),(5,3,4,NULL,NULL,NULL,NULL,'2026-11-10 22:00:00',2,'pendiente',1,'Juan Perez','3126453125','juan.perez@unisimon.edu.co',3,'2026-11-10 21:26:09','2026-11-13 21:20:47'),(6,3,4,NULL,NULL,NULL,NULL,'2026-11-10 22:00:00',2,'pendiente',1,'Juan Perez','3124569648','juan.perez@unisimon.edu.co',3,'2026-11-10 21:29:47','2026-11-13 21:20:47'),(7,3,3,NULL,NULL,NULL,NULL,'2026-11-11 21:00:00',1,'pendiente',1,'Juan Perez','457845285','juan.perez@unisimon.edu.co',3,'2026-11-11 18:57:18','2026-11-13 21:20:47'),(8,3,5,NULL,NULL,NULL,NULL,'2026-11-13 22:00:00',1,'pendiente',1,'Juan Perez','3621345681','juan.perez@unisimon.edu.co',3,'2026-11-13 21:29:16','2026-11-13 21:29:21'),(9,3,5,NULL,NULL,NULL,NULL,'2026-11-19 22:00:00',3,'pendiente',0,'Juan Perez','3000600596','juan.perez@unisimon.edu.co',NULL,'2026-11-19 18:45:55','2026-11-19 18:45:55');
/*!40000 ALTER TABLE `prestamos` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `programas_instalados`
--

DROP TABLE IF EXISTS `programas_instalados`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `programas_instalados` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `equipo_id` int unsigned NOT NULL,
  `nombre` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `version` varchar(40) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_programa_equipo` (`equipo_id`,`nombre`),
  CONSTRAINT `fk_prog_equipo` FOREIGN KEY (`equipo_id`) REFERENCES `equipos` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=484 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `programas_instalados`
--

LOCK TABLES `programas_instalados` WRITE;
/*!40000 ALTER TABLE `programas_instalados` DISABLE KEYS */;
INSERT INTO `programas_instalados` VALUES (92,21,'Anaconda',NULL),(93,21,'Cisco Packet Tracer',NULL),(94,21,'Civil 3D',NULL),(95,21,'Inventor',NULL),(96,21,'MySQL Workbench',NULL),(97,21,'Netbeans',NULL),(98,21,'Node.js',NULL),(99,21,'Power BI',NULL),(100,21,'PSeInt',NULL),(101,21,'Revit',NULL),(102,21,'Rhino 7',NULL),(103,21,'Safe Exam Browser',NULL),(104,21,'SOLIDWORKS 2025',NULL),(105,21,'Veyon',NULL),(106,21,'VirtualBox',NULL),(107,21,'Visual Studio Code',NULL),(108,21,'XAMPP',NULL),(109,42,'Anaconda',NULL),(110,42,'AutoCAD',NULL),(111,42,'Cisco Packet Tracer',NULL),(112,42,'Civil 3D',NULL),(113,42,'Inventor',NULL),(114,42,'MySQL',NULL),(115,42,'NetBeans',NULL),(116,42,'Power BI',NULL),(117,42,'PSeInt',NULL),(118,42,'Revit',NULL),(119,42,'Rhino 7',NULL),(120,42,'SOLIDWORKS',NULL),(121,42,'VirtualBox',NULL),(122,42,'Visual Studio Code',NULL),(123,42,'XAMPP',NULL),(124,22,'Anaconda',NULL),(125,22,'Cisco Packet Tracer',NULL),(126,22,'Civil 3D',NULL),(127,22,'Inventor',NULL),(128,22,'MySQL Workbench',NULL),(129,22,'Netbeans',NULL),(130,22,'Node.js',NULL),(131,22,'Power BI',NULL),(132,22,'PSeInt',NULL),(133,22,'Revit',NULL),(134,22,'Rhino 7',NULL),(135,22,'Safe Exam Browser',NULL),(136,22,'SOLIDWORKS 2025',NULL),(137,22,'Veyon',NULL),(138,22,'VirtualBox',NULL),(139,22,'Visual Studio Code',NULL),(140,22,'XAMPP',NULL),(141,23,'Anaconda',NULL),(142,23,'Cisco Packet Tracer',NULL),(143,23,'Civil 3D',NULL),(144,23,'Inventor',NULL),(145,23,'MySQL Workbench',NULL),(146,23,'Netbeans',NULL),(147,23,'Node.js',NULL),(148,23,'Power BI',NULL),(149,23,'PSeInt',NULL),(150,23,'Revit',NULL),(151,23,'Rhino 7',NULL),(152,23,'Safe Exam Browser',NULL),(153,23,'SOLIDWORKS 2025',NULL),(154,23,'Veyon',NULL),(155,23,'VirtualBox',NULL),(156,23,'Visual Studio Code',NULL),(157,23,'XAMPP',NULL),(158,24,'Anaconda',NULL),(159,24,'Cisco Packet Tracer',NULL),(160,24,'Civil 3D',NULL),(161,24,'Inventor',NULL),(162,24,'MySQL Workbench',NULL),(163,24,'Netbeans',NULL),(164,24,'Node.js',NULL),(165,24,'Power BI',NULL),(166,24,'PSeInt',NULL),(167,24,'Revit',NULL),(168,24,'Rhino 7',NULL),(169,24,'Safe Exam Browser',NULL),(170,24,'SOLIDWORKS 2025',NULL),(171,24,'Veyon',NULL),(172,24,'VirtualBox',NULL),(173,24,'Visual Studio Code',NULL),(174,24,'XAMPP',NULL),(175,25,'Anaconda',NULL),(176,25,'Cisco Packet Tracer',NULL),(177,25,'Civil 3D',NULL),(178,25,'Inventor',NULL),(179,25,'MySQL Workbench',NULL),(180,25,'Netbeans',NULL),(181,25,'Node.js',NULL),(182,25,'Power BI',NULL),(183,25,'PSeInt',NULL),(184,25,'Revit',NULL),(185,25,'Rhino 7',NULL),(186,25,'Safe Exam Browser',NULL),(187,25,'SOLIDWORKS 2025',NULL),(188,25,'Veyon',NULL),(189,25,'VirtualBox',NULL),(190,25,'Visual Studio Code',NULL),(191,25,'XAMPP',NULL),(192,26,'Anaconda',NULL),(193,26,'Cisco Packet Tracer',NULL),(194,26,'Civil 3D',NULL),(195,26,'Inventor',NULL),(196,26,'MySQL Workbench',NULL),(197,26,'Netbeans',NULL),(198,26,'Node.js',NULL),(199,26,'Power BI',NULL),(200,26,'PSeInt',NULL),(201,26,'Revit',NULL),(202,26,'Rhino 7',NULL),(203,26,'Safe Exam Browser',NULL),(204,26,'SOLIDWORKS 2025',NULL),(205,26,'Veyon',NULL),(206,26,'VirtualBox',NULL),(207,26,'Visual Studio Code',NULL),(208,26,'XAMPP',NULL),(209,27,'Anaconda',NULL),(210,27,'Cisco Packet Tracer',NULL),(211,27,'Civil 3D',NULL),(212,27,'Inventor',NULL),(213,27,'MySQL Workbench',NULL),(214,27,'Netbeans',NULL),(215,27,'Node.js',NULL),(216,27,'Power BI',NULL),(217,27,'PSeInt',NULL),(218,27,'Revit',NULL),(219,27,'Rhino 7',NULL),(220,27,'Safe Exam Browser',NULL),(221,27,'SOLIDWORKS 2025',NULL),(222,27,'Veyon',NULL),(223,27,'VirtualBox',NULL),(224,27,'Visual Studio Code',NULL),(225,27,'XAMPP',NULL),(226,28,'Anaconda',NULL),(227,28,'Cisco Packet Tracer',NULL),(228,28,'Civil 3D',NULL),(229,28,'Inventor',NULL),(230,28,'MySQL Workbench',NULL),(231,28,'Netbeans',NULL),(232,28,'Node.js',NULL),(233,28,'Power BI',NULL),(234,28,'PSeInt',NULL),(235,28,'Revit',NULL),(236,28,'Rhino 7',NULL),(237,28,'Safe Exam Browser',NULL),(238,28,'SOLIDWORKS 2025',NULL),(239,28,'Veyon',NULL),(240,28,'VirtualBox',NULL),(241,28,'Visual Studio Code',NULL),(242,28,'XAMPP',NULL),(261,31,'Anaconda',NULL),(262,31,'Cisco Packet Tracer',NULL),(263,31,'Civil 3D',NULL),(264,31,'Inventor',NULL),(265,31,'MySQL Workbench',NULL),(266,31,'Netbeans',NULL),(267,31,'Node.js',NULL),(268,31,'Power BI',NULL),(269,31,'PSeInt',NULL),(270,31,'Revit',NULL),(271,31,'Rhino 7',NULL),(272,31,'Safe Exam Browser',NULL),(273,31,'SOLIDWORKS 2025',NULL),(274,31,'Veyon',NULL),(275,31,'VirtualBox',NULL),(276,31,'Visual Studio Code',NULL),(277,31,'XAMPP',NULL),(278,32,'Anaconda',NULL),(279,32,'Cisco Packet Tracer',NULL),(280,32,'Civil 3D',NULL),(281,32,'Inventor',NULL),(282,32,'MySQL Workbench',NULL),(283,32,'Netbeans',NULL),(284,32,'Node.js',NULL),(285,32,'Power BI',NULL),(286,32,'PSeInt',NULL),(287,32,'Revit',NULL),(288,32,'Rhino 7',NULL),(289,32,'Safe Exam Browser',NULL),(290,32,'SOLIDWORKS 2025',NULL),(291,32,'Veyon',NULL),(292,32,'VirtualBox',NULL),(293,32,'Visual Studio Code',NULL),(294,32,'XAMPP',NULL),(295,33,'Anaconda',NULL),(296,33,'Cisco Packet Tracer',NULL),(297,33,'Civil 3D',NULL),(298,33,'Inventor',NULL),(299,33,'MySQL Workbench',NULL),(300,33,'Netbeans',NULL),(301,33,'Node.js',NULL),(302,33,'Power BI',NULL),(303,33,'PSeInt',NULL),(304,33,'Revit',NULL),(305,33,'Rhino 7',NULL),(306,33,'Safe Exam Browser',NULL),(307,33,'SOLIDWORKS 2025',NULL),(308,33,'Veyon',NULL),(309,33,'VirtualBox',NULL),(310,33,'Visual Studio Code',NULL),(311,33,'XAMPP',NULL),(312,34,'Anaconda',NULL),(313,34,'Cisco Packet Tracer',NULL),(314,34,'Civil 3D',NULL),(315,34,'Inventor',NULL),(316,34,'MySQL Workbench',NULL),(317,34,'Netbeans',NULL),(318,34,'Node.js',NULL),(319,34,'Power BI',NULL),(320,34,'PSeInt',NULL),(321,34,'Revit',NULL),(322,34,'Rhino 7',NULL),(323,34,'Safe Exam Browser',NULL),(324,34,'SOLIDWORKS 2025',NULL),(325,34,'Veyon',NULL),(326,34,'VirtualBox',NULL),(327,34,'Visual Studio Code',NULL),(328,34,'XAMPP',NULL),(329,35,'Anaconda',NULL),(330,35,'Cisco Packet Tracer',NULL),(331,35,'Civil 3D',NULL),(332,35,'Inventor',NULL),(333,35,'MySQL Workbench',NULL),(334,35,'Netbeans',NULL),(335,35,'Node.js',NULL),(336,35,'Power BI',NULL),(337,35,'PSeInt',NULL),(338,35,'Revit',NULL),(339,35,'Rhino 7',NULL),(340,35,'Safe Exam Browser',NULL),(341,35,'SOLIDWORKS 2025',NULL),(342,35,'Veyon',NULL),(343,35,'VirtualBox',NULL),(344,35,'Visual Studio Code',NULL),(345,35,'XAMPP',NULL),(346,36,'Anaconda',NULL),(347,36,'Cisco Packet Tracer',NULL),(348,36,'Civil 3D',NULL),(349,36,'Inventor',NULL),(350,36,'MySQL Workbench',NULL),(351,36,'Netbeans',NULL),(352,36,'Node.js',NULL),(353,36,'Power BI',NULL),(354,36,'PSeInt',NULL),(355,36,'Revit',NULL),(356,36,'Rhino 7',NULL),(357,36,'Safe Exam Browser',NULL),(358,36,'SOLIDWORKS 2025',NULL),(359,36,'Veyon',NULL),(360,36,'VirtualBox',NULL),(361,36,'Visual Studio Code',NULL),(362,36,'XAMPP',NULL),(363,37,'Anaconda',NULL),(364,37,'Cisco Packet Tracer',NULL),(365,37,'Civil 3D',NULL),(366,37,'Inventor',NULL),(367,37,'MySQL Workbench',NULL),(368,37,'Netbeans',NULL),(369,37,'Node.js',NULL),(370,37,'Power BI',NULL),(371,37,'PSeInt',NULL),(372,37,'Revit',NULL),(373,37,'Rhino 7',NULL),(374,37,'Safe Exam Browser',NULL),(375,37,'SOLIDWORKS 2025',NULL),(376,37,'Veyon',NULL),(377,37,'VirtualBox',NULL),(378,37,'Visual Studio Code',NULL),(379,37,'XAMPP',NULL),(389,39,'Anaconda',NULL),(390,39,'Cisco Packet Tracer',NULL),(391,39,'Civil 3D',NULL),(392,39,'Inventor',NULL),(393,39,'MySQL Workbench',NULL),(394,39,'Netbeans',NULL),(395,39,'Node.js',NULL),(396,39,'Power BI',NULL),(397,39,'PSeInt',NULL),(398,39,'Revit',NULL),(399,39,'Rhino 7',NULL),(400,39,'Safe Exam Browser',NULL),(401,39,'SOLIDWORKS 2025',NULL),(402,39,'Veyon',NULL),(403,39,'VirtualBox',NULL),(404,39,'Visual Studio Code',NULL),(405,39,'XAMPP',NULL),(423,41,'Anaconda',NULL),(424,41,'Cisco Packet Tracer',NULL),(425,41,'Civil 3D',NULL),(426,41,'Inventor',NULL),(427,41,'MySQL Workbench',NULL),(428,41,'Netbeans',NULL),(429,41,'Node.js',NULL),(430,41,'Power BI',NULL),(431,41,'PSeInt',NULL),(432,41,'Revit',NULL),(433,41,'Rhino 7',NULL),(434,41,'Safe Exam Browser',NULL),(435,41,'SOLIDWORKS 2025',NULL),(436,41,'Veyon',NULL),(437,41,'VirtualBox',NULL),(438,41,'Visual Studio Code',NULL),(439,41,'XAMPP',NULL),(440,40,'Anaconda',NULL),(441,40,'Cisco Packet Tracer',NULL),(442,40,'Civil 3D',NULL),(443,40,'Inventor',NULL),(444,40,'MySQL Workbench',NULL),(445,40,'Netbeans',NULL),(446,40,'Node.js',NULL),(447,40,'Power BI',NULL),(448,40,'PSeInt',NULL),(449,40,'Revit',NULL),(450,40,'Rhino 7',NULL),(451,40,'Safe Exam Browser',NULL),(452,40,'SOLIDWORKS 2025',NULL),(453,40,'Veyon',NULL),(454,40,'VirtualBox',NULL),(455,40,'Visual Studio Code',NULL),(456,40,'XAMPP',NULL),(457,29,'3ds Max 2025',NULL),(458,29,'Civil 3D',NULL),(459,29,'Fusion',NULL),(460,29,'Inventor',NULL),(461,29,'Power BI',NULL),(462,29,'PSeInt',NULL),(463,29,'Rhino 7',NULL),(464,29,'SOLIDWORKS 2025',NULL),(465,29,'Visual Studio Code',NULL),(466,30,'3ds Max 2025',NULL),(467,30,'Civil 3D',NULL),(468,30,'Fusion',NULL),(469,30,'Inventor',NULL),(470,30,'Power BI',NULL),(471,30,'PSeInt',NULL),(472,30,'Rhino 7',NULL),(473,30,'SOLIDWORKS 2025',NULL),(474,30,'Visual Studio Code',NULL),(475,38,'3ds Max 2025',NULL),(476,38,'Civil 3D',NULL),(477,38,'Fusion',NULL),(478,38,'Inventor',NULL),(479,38,'Power BI',NULL),(480,38,'PSeInt',NULL),(481,38,'Rhino 7',NULL),(482,38,'SOLIDWORKS 2025',NULL),(483,38,'Visual Studio Code',NULL);
/*!40000 ALTER TABLE `programas_instalados` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `reportes`
--

DROP TABLE IF EXISTS `reportes`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `reportes` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `autor_id` int unsigned NOT NULL,
  `categoria` enum('software','hardware') COLLATE utf8mb4_unicode_ci NOT NULL,
  `prioridad` enum('alta','media','baja') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'media',
  `equipo_id` int unsigned DEFAULT NULL,
  `elemento_id` int unsigned DEFAULT NULL,
  `descripcion` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `detalle` json DEFAULT NULL,
  `respuesta` varchar(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `respondido_por` int unsigned DEFAULT NULL,
  `respondido_at` timestamp NULL DEFAULT NULL,
  `estado` enum('sin_atender','en_proceso','atendido') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'sin_atender',
  `atendido_por` int unsigned DEFAULT NULL,
  `atendido_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_reportes_estado` (`estado`),
  KEY `fk_rep_autor` (`autor_id`),
  KEY `fk_rep_equipo` (`equipo_id`),
  KEY `fk_rep_elemento` (`elemento_id`),
  KEY `fk_rep_atiende` (`atendido_por`),
  KEY `fk_rep_resp` (`respondido_por`),
  CONSTRAINT `fk_rep_atiende` FOREIGN KEY (`atendido_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `fk_rep_autor` FOREIGN KEY (`autor_id`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `fk_rep_elemento` FOREIGN KEY (`elemento_id`) REFERENCES `elementos_laboratorio` (`id`),
  CONSTRAINT `fk_rep_equipo` FOREIGN KEY (`equipo_id`) REFERENCES `equipos` (`id`),
  CONSTRAINT `fk_rep_resp` FOREIGN KEY (`respondido_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `chk_rep_un_objetivo` CHECK ((((`equipo_id` is not null) + (`elemento_id` is not null)) = 1))
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `reportes`
--

LOCK TABLES `reportes` WRITE;
/*!40000 ALTER TABLE `reportes` DISABLE KEYS */;
INSERT INTO `reportes` VALUES (8,1,'software','media',97,NULL,'.','{\"fallo_comun\": \"No carga la sesión de usuario\"}',NULL,NULL,NULL,'sin_atender',NULL,NULL,'2026-11-18 13:03:26','2026-11-18 13:03:26'),(9,1,'hardware','media',NULL,4,'.','{\"falla\": \"No sube ni baja\"}',NULL,NULL,NULL,'sin_atender',NULL,NULL,'2026-11-18 13:04:06','2026-11-18 13:04:06'),(10,3,'hardware','media',NULL,3,'hjh','{\"falla\": \"Ruido extraño\"}',NULL,NULL,NULL,'sin_atender',NULL,NULL,'2026-11-19 18:38:49','2026-11-19 18:38:49');
/*!40000 ALTER TABLE `reportes` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `solicitudes_apertura`
--

DROP TABLE IF EXISTS `solicitudes_apertura`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `solicitudes_apertura` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `profesor_id` int unsigned NOT NULL,
  `laboratorio_id` int unsigned NOT NULL,
  `estado` enum('pendiente','atendida','cancelada') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'pendiente',
  `atendida_por` int unsigned DEFAULT NULL,
  `atendida_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_apertura_estado` (`estado`,`created_at`),
  KEY `fk_apertura_prof` (`profesor_id`),
  KEY `fk_apertura_lab` (`laboratorio_id`),
  KEY `fk_apertura_aten` (`atendida_por`),
  CONSTRAINT `fk_apertura_aten` FOREIGN KEY (`atendida_por`) REFERENCES `usuarios` (`id`),
  CONSTRAINT `fk_apertura_lab` FOREIGN KEY (`laboratorio_id`) REFERENCES `laboratorios` (`id`),
  CONSTRAINT `fk_apertura_prof` FOREIGN KEY (`profesor_id`) REFERENCES `usuarios` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `solicitudes_apertura`
--

LOCK TABLES `solicitudes_apertura` WRITE;
/*!40000 ALTER TABLE `solicitudes_apertura` DISABLE KEYS */;
INSERT INTO `solicitudes_apertura` VALUES (1,3,5,'atendida',2,'2026-10-01 20:23:05','2026-10-01 20:22:43'),(2,3,5,'atendida',2,'2026-10-02 18:33:25','2026-10-02 18:33:02'),(3,3,5,'atendida',2,'2026-10-02 20:21:15','2026-10-02 18:36:27'),(4,3,5,'atendida',2,'2026-10-26 19:12:05','2026-10-26 19:09:28'),(5,3,5,'atendida',1,'2026-11-04 21:15:21','2026-11-04 20:29:22'),(6,3,5,'atendida',2,'2026-11-10 21:26:23','2026-11-10 21:25:47'),(7,3,2,'atendida',2,'2026-11-10 21:29:03','2026-11-10 21:28:39'),(8,3,3,'atendida',2,'2026-11-10 21:37:12','2026-11-10 21:36:57'),(9,3,5,'atendida',2,'2026-11-11 19:12:23','2026-11-11 18:57:25'),(10,3,5,'atendida',2,'2026-11-13 19:24:29','2026-11-12 18:05:11'),(11,3,5,'atendida',2,'2026-11-14 17:14:18','2026-11-14 17:07:37'),(12,3,5,'atendida',2,'2026-11-17 20:37:26','2026-11-17 18:12:15'),(13,3,5,'atendida',1,'2026-11-17 20:58:05','2026-11-17 20:55:43'),(14,3,5,'pendiente',NULL,NULL,'2026-11-19 18:38:20'),(15,3,4,'pendiente',NULL,NULL,'2026-11-19 18:41:20');
/*!40000 ALTER TABLE `solicitudes_apertura` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `usuarios`
--

DROP TABLE IF EXISTS `usuarios`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `usuarios` (
  `id` int unsigned NOT NULL AUTO_INCREMENT,
  `nombre` varchar(120) COLLATE utf8mb4_unicode_ci NOT NULL,
  `correo` varchar(150) COLLATE utf8mb4_unicode_ci NOT NULL,
  `telefono` varchar(20) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `rol` enum('profesor','practicante','coordinador') COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `activo` tinyint(1) NOT NULL DEFAULT '1',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `jornada` enum('manana_tarde','tarde_noche','todo_dia') COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `entrada_lv` time DEFAULT NULL,
  `salida_lv` time DEFAULT NULL,
  `entrada_sab` time DEFAULT NULL,
  `salida_sab` time DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `correo` (`correo`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `usuarios`
--

LOCK TABLES `usuarios` WRITE;
/*!40000 ALTER TABLE `usuarios` DISABLE KEYS */;
INSERT INTO `usuarios` VALUES (1,'Jhonny Castillo Vélez','jhonny.castillov@gmail.com',NULL,'coordinador','$2b$10$Y.flIen90w1Ll.N/nYwonOmywB1iU01SSHy9hUVi3dBAyKDCLUqnm',1,'2026-09-28 22:27:17','2026-10-28 20:06:31','todo_dia','08:00:00','20:00:00','08:00:00','18:00:00'),(2,'Didier Javier Bolaño Bolaño','didier.bolano@unisimon.edu.co','3133854566','practicante','$2b$10$Dkm90wY4I8K9tV70xtEF9./UV9Td8iHXSdd52kXliTdnDkG6muvJm',1,'2026-09-30 19:47:25','2026-10-28 20:07:52','tarde_noche','13:45:00','21:00:00','12:30:00','18:00:00'),(3,'Juan Perez','juan.perez@unisimon.edu.co','3621345681','profesor','$2b$10$3l3Tv1/0iUtKoiMWaMzK4OIkv/swgdIdPSXofZEHYaqhXpgLPnZSm',1,'2026-09-30 19:48:17','2026-11-11 18:55:42',NULL,NULL,NULL,NULL,NULL),(4,'Eder barrera','eder.barrera@unisimon.edu.co','3006009010','practicante','$2b$10$oMf38wu1bXwiYPp6K44HkeDG9BRPhtOLruy7cbhEl4GGrh2S6y8A6',1,'2026-11-18 13:06:08','2026-11-18 13:13:22','manana_tarde','06:45:00','14:00:00','07:30:00','12:30:00'),(5,'Katherin lumes','katherin.lumes@unisimon.edu.co','3008877805','practicante','$2b$10$lGQw2BjBnnuu/B56QrZG.uo4cDB908EsZZbLZU6gIQ2r0CUKM7Uba',1,'2026-11-18 13:13:07','2026-11-18 13:18:07','manana_tarde','06:45:00','14:00:00','07:30:00','12:30:00'),(6,'Isaac Mendoza','isaac.mendoza@gmail.com','3008006050','coordinador','$2b$10$OrMwPW4rdFFoPM1SKAEhD.dCTnRTvQqvnXLfdl/WnAYcmEwnw2Yty',1,'2026-11-19 18:29:42','2026-11-19 18:30:20','todo_dia','08:00:00','20:00:00','08:00:00','18:00:00');
/*!40000 ALTER TABLE `usuarios` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary view structure for view `v_elementos`
--

DROP TABLE IF EXISTS `v_elementos`;
/*!50001 DROP VIEW IF EXISTS `v_elementos`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_elementos` AS SELECT 
 1 AS `id`,
 1 AS `nombre`,
 1 AS `codigo_unisb`,
 1 AS `tipo`,
 1 AS `fecha_instalacion`,
 1 AS `laboratorio_id`,
 1 AS `marca`,
 1 AS `descripcion_corta`,
 1 AS `estado_general`,
 1 AS `created_at`,
 1 AS `updated_at`,
 1 AS `cantidad_reportes`*/;
SET character_set_client = @saved_cs_client;

--
-- Temporary view structure for view `v_equipos`
--

DROP TABLE IF EXISTS `v_equipos`;
/*!50001 DROP VIEW IF EXISTS `v_equipos`*/;
SET @saved_cs_client     = @@character_set_client;
/*!50503 SET character_set_client = utf8mb4 */;
/*!50001 CREATE VIEW `v_equipos` AS SELECT 
 1 AS `id`,
 1 AS `nombre`,
 1 AS `codigo_unisb`,
 1 AS `mac_address`,
 1 AS `fecha_instalacion`,
 1 AS `mesa_id`,
 1 AS `marca`,
 1 AS `sistema_operativo`,
 1 AS `procesador`,
 1 AS `ram`,
 1 AS `grafica`,
 1 AS `disco`,
 1 AS `tipo`,
 1 AS `capacidad`,
 1 AS `estado_general`,
 1 AS `estado_pantalla`,
 1 AS `estado_raton`,
 1 AS `estado_teclado`,
 1 AS `estado_pc`,
 1 AS `estado_internet`,
 1 AS `created_at`,
 1 AS `updated_at`,
 1 AS `laboratorio_id`,
 1 AS `mesa_numero`,
 1 AS `cantidad_reportes`*/;
SET character_set_client = @saved_cs_client;

--
-- Dumping routines for database 'sigelab'
--

--
-- Current Database: `sigelab`
--

USE `sigelab`;

--
-- Final view structure for view `v_elementos`
--

/*!50001 DROP VIEW IF EXISTS `v_elementos`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = cp850 */;
/*!50001 SET character_set_results     = cp850 */;
/*!50001 SET collation_connection      = cp850_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_elementos` AS select `el`.`id` AS `id`,`el`.`nombre` AS `nombre`,`el`.`codigo_unisb` AS `codigo_unisb`,`el`.`tipo` AS `tipo`,`el`.`fecha_instalacion` AS `fecha_instalacion`,`el`.`laboratorio_id` AS `laboratorio_id`,`el`.`marca` AS `marca`,`el`.`descripcion_corta` AS `descripcion_corta`,`el`.`estado_general` AS `estado_general`,`el`.`created_at` AS `created_at`,`el`.`updated_at` AS `updated_at`,(select count(0) from `reportes` `r` where (`r`.`elemento_id` = `el`.`id`)) AS `cantidad_reportes` from `elementos_laboratorio` `el` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_equipos`
--

/*!50001 DROP VIEW IF EXISTS `v_equipos`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = cp850 */;
/*!50001 SET character_set_results     = cp850 */;
/*!50001 SET collation_connection      = cp850_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_equipos` AS select `e`.`id` AS `id`,`e`.`nombre` AS `nombre`,`e`.`codigo_unisb` AS `codigo_unisb`,`e`.`mac_address` AS `mac_address`,`e`.`fecha_instalacion` AS `fecha_instalacion`,`e`.`mesa_id` AS `mesa_id`,`e`.`marca` AS `marca`,`e`.`sistema_operativo` AS `sistema_operativo`,`e`.`procesador` AS `procesador`,`e`.`ram` AS `ram`,`e`.`grafica` AS `grafica`,`e`.`disco` AS `disco`,`e`.`tipo` AS `tipo`,`e`.`capacidad` AS `capacidad`,`e`.`estado_general` AS `estado_general`,`e`.`estado_pantalla` AS `estado_pantalla`,`e`.`estado_raton` AS `estado_raton`,`e`.`estado_teclado` AS `estado_teclado`,`e`.`estado_pc` AS `estado_pc`,`e`.`estado_internet` AS `estado_internet`,`e`.`created_at` AS `created_at`,`e`.`updated_at` AS `updated_at`,`m`.`laboratorio_id` AS `laboratorio_id`,`m`.`numero` AS `mesa_numero`,(select count(0) from `reportes` `r` where (`r`.`equipo_id` = `e`.`id`)) AS `cantidad_reportes` from (`equipos` `e` join `mesas` `m` on((`m`.`id` = `e`.`mesa_id`))) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-20 17:10:36
