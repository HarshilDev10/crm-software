CREATE DATABASE  IF NOT EXISTS `crm` /*!40100 DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci */ /*!80016 DEFAULT ENCRYPTION='N' */;
USE `crm`;
-- MySQL dump 10.13  Distrib 8.0.36, for Win64 (x86_64)
--
-- Host: localhost    Database: crm
-- ------------------------------------------------------
-- Server version	9.3.0

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `designations`
--

DROP TABLE IF EXISTS `designations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `designations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `department_id` int NOT NULL,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_designation_department` (`department_id`),
  CONSTRAINT `fk_designation_department` FOREIGN KEY (`department_id`) REFERENCES `departments` (`department_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `designations`
--

LOCK TABLES `designations` WRITE;
/*!40000 ALTER TABLE `designations` DISABLE KEYS */;
INSERT INTO `designations` VALUES (1,'Sales Executive',1,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(2,'Senior Sales Executive',1,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(3,'Sales Manager',1,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(4,'Marketing Executive',2,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(5,'Digital Marketing Specialist',2,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(6,'Marketing Manager',2,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(7,'Support Executive',3,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(8,'Customer Success Manager',3,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(9,'HR Executive',4,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(10,'HR Manager',4,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(11,'Software Engineer',5,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(12,'System Administrator',5,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(13,'Technical Lead',5,'ACTIVE','2025-12-19 07:38:21','2025-12-19 07:38:21'),(14,'Sales Executive',1,'ACTIVE','2025-12-19 07:38:21','2026-01-30 05:07:37'),(15,'Frontend Developer',5,'ACTIVE','2025-12-19 07:46:32','2025-12-19 07:46:32');
/*!40000 ALTER TABLE `designations` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-02-02 11:00:09
