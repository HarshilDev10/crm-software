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
-- Table structure for table `calendar_events`
--

DROP TABLE IF EXISTS `calendar_events`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `calendar_events` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `start_datetime` datetime NOT NULL,
  `end_datetime` datetime DEFAULT NULL,
  `event_type` enum('meeting','task','followup','reminder') NOT NULL,
  `priority` enum('low','medium','high') DEFAULT 'medium',
  `user_id` int NOT NULL,
  `reference_id` int DEFAULT NULL,
  `reference_type` enum('tasks','meetings','followups','manual') DEFAULT 'manual',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_calendar_user` (`user_id`),
  CONSTRAINT `fk_calendar_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `calendar_events`
--

LOCK TABLES `calendar_events` WRITE;
/*!40000 ALTER TABLE `calendar_events` DISABLE KEYS */;
INSERT INTO `calendar_events` VALUES (1,'Task: Stest','2025-12-31 00:00:00','2025-12-31 00:00:00','task','low',1,10,'tasks','2025-12-31 06:09:25','2025-12-31 06:10:04'),(2,'Client Follow-up','2025-12-29 11:00:00','2025-12-29 11:30:00','followup','medium',1,101,'tasks','2025-12-31 10:20:23','2025-12-31 10:20:23'),(3,'Team Meeting','2025-12-31 16:00:00','2025-12-31 17:00:00','meeting','high',1,102,'meetings','2025-12-31 10:20:23','2026-01-09 11:58:18'),(4,'Prepare Proposal','2026-01-02 10:00:00','2026-01-02 12:00:00','task','high',1,103,'tasks','2025-12-31 10:20:23','2025-12-31 10:20:23'),(5,'Task: Test','2026-01-03 00:00:00','2026-01-03 12:00:00','task','low',4,11,'tasks','2026-01-02 06:48:19','2026-01-02 06:52:33'),(6,'Task: Give Sujal Website Update','2026-01-11 00:00:00','2026-01-11 00:00:00','task','low',1,12,'tasks','2026-01-09 07:02:16','2026-01-09 07:04:12'),(7,'Lead Follow-up','2026-01-09 00:00:00','2026-01-09 00:00:00','followup','medium',1,NULL,'manual','2026-01-09 08:18:04','2026-01-09 08:18:04'),(8,'Lead Follow-up','2026-01-16 00:00:00','2026-01-16 00:00:00','followup','medium',1,NULL,'manual','2026-01-16 09:51:03','2026-01-16 09:51:03'),(10,'Lead Follow-up','2026-01-30 00:00:00','2026-01-30 00:00:00','followup','medium',1,NULL,'manual','2026-01-30 10:28:42','2026-01-30 10:28:42'),(11,'Task: TEST','2026-01-30 16:35:11','2026-01-31 00:00:00','task','low',1,34,'tasks','2026-01-30 11:05:10','2026-01-30 11:05:10'),(12,'Lead Follow-up','2026-02-02 00:00:00','2026-02-02 00:00:00','followup','medium',1,NULL,'manual','2026-02-02 05:01:41','2026-02-02 05:01:41');
/*!40000 ALTER TABLE `calendar_events` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-02-02 11:00:10
