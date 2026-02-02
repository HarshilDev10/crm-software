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
-- Table structure for table `meetings`
--

DROP TABLE IF EXISTS `meetings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `meetings` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `agenda` text,
  `meeting_date` datetime NOT NULL,
  `meeting_type` enum('INTERNAL','CLIENT') DEFAULT 'CLIENT',
  `created_by` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `meet_link` varchar(255) DEFAULT NULL,
  `status` enum('SCHEDULED','COMPLETED','CANCELLED') DEFAULT 'SCHEDULED',
  PRIMARY KEY (`id`),
  KEY `created_by` (`created_by`),
  CONSTRAINT `meetings_ibfk_1` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `meetings`
--

LOCK TABLES `meetings` WRITE;
/*!40000 ALTER TABLE `meetings` DISABLE KEYS */;
INSERT INTO `meetings` VALUES (3,'CRM Demo','Give a Demo to Company','2025-12-22 17:03:00','CLIENT',2,'2025-12-23 11:33:20','https://meet.google.com/hzn-vuvm-csg','CANCELLED'),(4,'eufb',' skjnbifnvo','2025-12-24 17:18:00','CLIENT',2,'2025-12-23 11:48:47','https://meet.google.com/hzn-vuvm-csg','COMPLETED'),(5,'Important ','Urgent Discussion','2026-01-02 11:45:00','CLIENT',2,'2026-01-02 05:10:13','https://meet.google.com/hzn-vuvm-csg','SCHEDULED'),(6,'Important ','Urgent Discussion','2026-01-02 11:45:00','CLIENT',2,'2026-01-02 05:10:43','https://meet.google.com/hzn-vuvm-csg','SCHEDULED'),(7,'Important ','Urgent Discussion','2026-01-02 11:45:00','CLIENT',2,'2026-01-02 05:14:39','https://meet.google.com/hzn-vuvm-csg','SCHEDULED'),(8,'test','vuhvdb','2026-01-10 11:01:00','CLIENT',2,'2026-01-02 05:31:46','https://meet.google.com/ptc-xgzh-afp','SCHEDULED'),(9,'test','vuhvdb','2026-01-10 11:01:00','CLIENT',2,'2026-01-02 05:36:33','https://meet.google.com/ptc-xgzh-afp','SCHEDULED'),(10,'vfvdfdb','bgfb fdv vdfv','2026-01-09 11:07:00','CLIENT',2,'2026-01-02 05:37:06','https://meet.google.com/hzn-vuvm-csg','SCHEDULED'),(11,'Test','Testt 123','2026-01-29 15:55:00','CLIENT',2,'2026-01-28 10:24:57','https://meet.google.com/gvx-kssw-apu','SCHEDULED'),(12,'Test','Test','2026-02-17 10:55:00','CLIENT',2,'2026-02-02 05:25:32','https://meet.google.com/hzn-vuvm-csg','SCHEDULED');
/*!40000 ALTER TABLE `meetings` ENABLE KEYS */;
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
