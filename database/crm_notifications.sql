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
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `title` varchar(200) DEFAULT NULL,
  `message` text,
  `reference_type` varchar(50) DEFAULT NULL,
  `reference_id` int DEFAULT NULL,
  `status` enum('READ','UNREAD') DEFAULT 'UNREAD',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_notifications_user` (`user_id`,`status`),
  CONSTRAINT `fk_notification_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=28 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (11,1,'E-commerce Website Redesign','Give me project update!','PROJECT_REPORT',2,'READ','2026-01-09 06:05:50'),(12,1,'E-commerce Website Redesign','Give Update....','PROJECT_REPORT',2,'READ','2026-01-09 07:27:47'),(13,1,'CRM System Development','Give Update \n','PROJECT_REPORT',1,'READ','2026-01-09 07:52:17'),(14,1,'New Meeting Scheduled','Meeting \"Test\" scheduled on 2026-01-29T15:55','MEETING',11,'READ','2026-01-28 10:24:57'),(15,4,'New Meeting Scheduled','Meeting \"Test\" scheduled on 2026-01-29T15:55','MEETING',11,'UNREAD','2026-01-28 10:24:57'),(16,5,'New Meeting Scheduled','Meeting \"Test\" scheduled on 2026-01-29T15:55','MEETING',11,'UNREAD','2026-01-28 10:24:57'),(17,6,'New Meeting Scheduled','Meeting \"Test\" scheduled on 2026-01-29T15:55','MEETING',11,'UNREAD','2026-01-28 10:24:57'),(18,1,'E-commerce Website Redesign','Give Update!!!','PROJECT_REPORT',6,'READ','2026-01-30 05:53:28'),(19,1,'CRM System Development','Give Update!!\n','PROJECT_REPORT',3,'READ','2026-01-30 06:03:42'),(20,1,'E-commerce Website Redesign','Helloo Test','PROJECT_REPORT',6,'READ','2026-02-02 04:54:00'),(21,1,'New Meeting Scheduled','Meeting \"Test\" scheduled on 2026-02-17T10:55','MEETING',12,'UNREAD','2026-02-02 05:25:32'),(22,4,'New Meeting Scheduled','Meeting \"Test\" scheduled on 2026-02-17T10:55','MEETING',12,'UNREAD','2026-02-02 05:25:32'),(23,5,'New Meeting Scheduled','Meeting \"Test\" scheduled on 2026-02-17T10:55','MEETING',12,'UNREAD','2026-02-02 05:25:32'),(24,6,'New Meeting Scheduled','Meeting \"Test\" scheduled on 2026-02-17T10:55','MEETING',12,'UNREAD','2026-02-02 05:25:32');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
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
