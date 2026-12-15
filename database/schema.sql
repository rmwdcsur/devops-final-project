CREATE DATABASE IF NOT EXISTS `powerterm_web_db`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;
USE `powerterm_web_db`;

CREATE TABLE IF NOT EXISTS `users` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `username` VARCHAR(32) NOT NULL,
  `password` VARCHAR(60) NOT NULL,
  `fullname` VARCHAR(100) NOT NULL,
  `disabled` TINYINT(1) NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username_UNIQUE` (`username`)
) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `llamados` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `socio_id` INT NULL DEFAULT NULL,
  `matricula` INT NOT NULL,
  `fecha_llamada` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `telefono` VARCHAR(20) NOT NULL,
  `direccion` VARCHAR(64) NOT NULL,
  `motivo` TEXT NOT NULL,
  `medico_id` INT NULL DEFAULT NULL,
  `medico_apellido` VARCHAR(45) NOT NULL,
  `fecha_aviso` DATETIME NULL DEFAULT NULL,
  `clave_roja` TINYINT(1) NULL DEFAULT NULL,
  `clave_roja_user_id` INT NULL DEFAULT NULL,
  `user_id` INT NULL DEFAULT NULL,
  `deleted` TINYINT(1) NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_user` (`user_id`),
  CONSTRAINT `fk_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `llamados_reclamos` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `llamado_id` INT NOT NULL,
  `fecha` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `motivo_reclamo` TEXT NOT NULL,
  `user_id` INT NOT NULL,
  PRIMARY KEY (`id`),
  KEY `fk_user_idx` (`user_id`),
  KEY `fk_llamado_id_idx` (`llamado_id`),
  CONSTRAINT `fk_llamado_id` FOREIGN KEY (`llamado_id`) REFERENCES `llamados` (`id`),
  CONSTRAINT `fk_users` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS `sessions` (
  `session_id` VARCHAR(128) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
  `expires` INT UNSIGNED NOT NULL,
  `data` MEDIUMTEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NULL DEFAULT NULL,
  PRIMARY KEY (`session_id`)
) ENGINE=InnoDB DEFAULT CHARACTER SET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

DROP PROCEDURE IF EXISTS `listar_llamados`;
DELIMITER $$
CREATE PROCEDURE `listar_llamados`()
BEGIN
  SELECT
    l.id,
    l.matricula,
    DATE_FORMAT(l.fecha_llamada, "%d/%c/%y %H:%i") AS fecha,
    l.telefono,
    l.direccion,
    l.motivo,
    l.medico_apellido,
    CASE WHEN l.clave_roja = 1 THEN "Si" ELSE "" END AS clave_roja,
    u.username,
    l.fecha_llamada
  FROM llamados AS l
  INNER JOIN users AS u ON l.user_id = u.id
  WHERE l.deleted IS NULL
  ORDER BY l.fecha_llamada DESC
  LIMIT 500;
END$$

DROP PROCEDURE IF EXISTS `listar_llamados_x_matricula`$$
CREATE PROCEDURE `listar_llamados_x_matricula`(IN unaMatricula INT)
BEGIN
  SELECT
    l.id,
    l.matricula,
    DATE_FORMAT(l.fecha_llamada, "%d/%c/%y %H:%i") AS fecha,
    l.telefono,
    l.direccion,
    l.motivo,
    l.medico_apellido,
    CASE WHEN l.clave_roja = 1 THEN "SI" ELSE "" END AS clave_roja,
    u.username,
    l.fecha_llamada
  FROM llamados AS l
  INNER JOIN users AS u ON l.user_id = u.id
  WHERE l.matricula = unaMatricula
    AND l.deleted IS NULL
  ORDER BY l.fecha_llamada DESC
  LIMIT 500;
END$$
DELIMITER ;
