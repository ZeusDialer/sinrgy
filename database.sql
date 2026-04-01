-- Crear la base de datos si no existe
CREATE DATABASE IF NOT EXISTS `synergy_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `synergy_db`;

-- Tabla de Inquilinos (Nuestros Clientes)
CREATE TABLE IF NOT EXISTS `Tenants` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `name` VARCHAR(255) NOT NULL,
  `billing_email` VARCHAR(255) NOT NULL,
  `plan_id` VARCHAR(36),
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `status` VARCHAR(50) NOT NULL DEFAULT 'active'
) ENGINE=InnoDB;

-- Tabla de Usuarios (de todos los inquilinos)
CREATE TABLE IF NOT EXISTS `Users` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `tenant_id` VARCHAR(36) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `name` VARCHAR(255),
  `role` VARCHAR(50) NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'active',
  `created_at` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY `tenant_email` (`tenant_id`, `email`),
  FOREIGN KEY (`tenant_id`) REFERENCES `Tenants`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tabla de Campañas
CREATE TABLE IF NOT EXISTS `Campaigns` (
  `id` VARCHAR(36) NOT NULL PRIMARY KEY,
  `tenant_id` VARCHAR(36) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `type` VARCHAR(50) NOT NULL,
  `status` VARCHAR(50) NOT NULL DEFAULT 'Borrador',
  `accountNumber` VARCHAR(34),
  `externalUrl` VARCHAR(2048),
  `invoicingType` VARCHAR(50) NOT NULL DEFAULT 'none',
  `companyId` VARCHAR(36),
  `clientDescription` TEXT,
  `createClientProfile` BOOLEAN NOT NULL DEFAULT TRUE,
  `showFinancials` BOOLEAN NOT NULL DEFAULT TRUE,
  FOREIGN KEY (`tenant_id`) REFERENCES `Tenants`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tabla de Productos
CREATE TABLE IF NOT EXISTS `Products` (
    `id` VARCHAR(36) NOT NULL PRIMARY KEY,
    `tenant_id` VARCHAR(36) NOT NULL,
    `name` VARCHAR(255) NOT NULL,
    `sku` VARCHAR(100) NOT NULL,
    `price` DECIMAL(10, 2) NOT NULL,
    `agentCommission` DECIMAL(10, 2) NOT NULL,
    `stockMin` INT NOT NULL DEFAULT 0,
    `stockMax` INT NOT NULL DEFAULT 100,
    `termsOfUse` TEXT,
    UNIQUE KEY `tenant_sku` (`tenant_id`, `sku`),
    FOREIGN KEY (`tenant_id`) REFERENCES `Tenants`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Tabla de asociación Productos-Campañas
CREATE TABLE IF NOT EXISTS `CampaignProducts` (
    `campaign_id` VARCHAR(36) NOT NULL,
    `product_id` VARCHAR(36) NOT NULL,
    PRIMARY KEY (`campaign_id`, `product_id`),
    FOREIGN KEY (`campaign_id`) REFERENCES `Campaigns`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`product_id`) REFERENCES `Products`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;


-- Estructura para el LMS (Learning Management System)
CREATE TABLE IF NOT EXISTS `LmsCourses` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `slug` VARCHAR(255) NOT NULL UNIQUE,
    `titulo` VARCHAR(255) NOT NULL,
    `descripcion` TEXT,
    `creado_por` INT,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `LmsModules` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `curso_id` INT NOT NULL,
    `titulo` VARCHAR(255) NOT NULL,
    `content_type` ENUM('TEXT', 'VIDEO', 'IMAGE', 'QUIZ') DEFAULT 'TEXT',
    `content_url` TEXT,
    `position` INT DEFAULT 0,
    FOREIGN KEY (`curso_id`) REFERENCES `LmsCourses`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `LmsQuizzes` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `modulo_id` INT NOT NULL,
    `title` VARCHAR(255) NOT NULL,
    `passing_score` DECIMAL(5, 2) DEFAULT 70.00,
    `max_attempts` INT DEFAULT 3,
    FOREIGN KEY (`modulo_id`) REFERENCES `LmsModules`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS `LmsQuestions` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `quiz_id` INT NOT NULL,
    `qtext` TEXT NOT NULL,
    `qtype` ENUM('MULTIPLE_CHOICE', 'NUMERIC', 'OPEN') NOT NULL,
    `options` JSON, -- e.g., [{"text": "...", "correct": true}]
    `max_score` INT DEFAULT 1,
    `position` INT DEFAULT 0,
    FOREIGN KEY (`quiz_id`) REFERENCES `LmsQuizzes`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB;
