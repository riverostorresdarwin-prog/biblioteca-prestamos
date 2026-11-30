-- database.sql
-- Script para crear la base de datos y la tabla del proyecto.
-- Ejecútelo en phpMyAdmin (pestaña SQL) o en la consola de MySQL.

CREATE DATABASE IF NOT EXISTS biblioteca_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_general_ci;

USE biblioteca_db;

CREATE TABLE IF NOT EXISTS prestamos (
  id               INT AUTO_INCREMENT PRIMARY KEY,
  nombre           VARCHAR(100) NOT NULL,
  titulo           VARCHAR(150) NOT NULL,
  fecha_prestamo   DATE         NOT NULL,
  fecha_devolucion DATE         NOT NULL,
  creado_en        TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT chk_fechas CHECK (fecha_devolucion >= fecha_prestamo)
);

-- Registro de prueba (opcional)
INSERT INTO prestamos (nombre, titulo, fecha_prestamo, fecha_devolucion)
VALUES ('Juan Pérez', 'El Señor de los Anillos', '2023-09-01', '2023-09-15');
