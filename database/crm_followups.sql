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
-- Table structure for table `followups`
--

DROP TABLE IF EXISTS `followups`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `followups` (
  `id` int NOT NULL AUTO_INCREMENT,
  `lead_id` int NOT NULL,
  `lead_name` varchar(150) DEFAULT NULL,
  `company` varchar(150) DEFAULT NULL,
  `followup_type` enum('CALL','EMAIL','MEETING','OTHER') DEFAULT NULL,
  `assigned_to` int DEFAULT NULL,
  `followup_date` date DEFAULT NULL,
  `next_followup_date` date DEFAULT NULL,
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `lead_status` enum('NEW','IN_PROGRESS','FOLLOW_UP','CONVERTED','LOST') NOT NULL DEFAULT 'NEW',
  PRIMARY KEY (`id`),
  KEY `fk_followup_lead` (`lead_id`),
  KEY `fk_followup_user` (`assigned_to`),
  CONSTRAINT `fk_followup_lead` FOREIGN KEY (`lead_id`) REFERENCES `leads` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_followup_user` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `followups`
--

LOCK TABLES `followups` WRITE;
/*!40000 ALTER TABLE `followups` DISABLE KEYS */;
INSERT INTO `followups` VALUES (1,2,'Sujal Patel','Logic Wind','CALL',1,'2025-12-19','2025-12-20','Discussed the details about the software features and functionalities to be implemented!','2025-12-19 10:03:54','NEW'),(2,3,'Nitin Patel','Infinity Stone Quary','MEETING',1,'2025-12-19','2025-12-20','Discussed about the software and the details about the software features and functionalities to be implemented!','2025-12-19 10:06:25','NEW'),(3,3,'Nitin Patel','Infinity Stone Quary','MEETING',1,'2025-12-19','2025-12-20','Discussed about the software and the details about the software features and functionalities to be implemented!','2025-12-19 10:06:27','NEW'),(4,3,'Nitin Patel','Infinity Stone Quary','MEETING',1,'2025-12-19','2025-12-20','Discussed about the software and the details about the software features and functionalities to be implemented!','2025-12-19 10:06:29','NEW'),(5,2,'Sujal Patel','Logic Wind','CALL',1,'2026-01-09','2026-01-11','Test Follow Up','2026-01-09 08:18:04','IN_PROGRESS'),(6,2,'Sujal Patel','Logic Wind','CALL',1,'2026-01-16','2026-01-19','Call Me!!!','2026-01-16 09:51:03','IN_PROGRESS'),(7,87,'Mr. Dennis Hagenes','Prohaska Group','CALL',1,'2026-01-30','2026-01-29','test','2026-01-30 10:28:42','NEW'),(8,3,'Nitin Patel','Infinity Stone Quary','EMAIL',1,'2026-02-02','2026-02-04','Sent an email.','2026-02-02 05:01:41','NEW');
/*!40000 ALTER TABLE `followups` ENABLE KEYS */;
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
