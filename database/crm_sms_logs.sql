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
-- Table structure for table `sms_logs`
--

DROP TABLE IF EXISTS `sms_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `sms_logs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `message` text,
  `twilio_sid` varchar(100) DEFAULT NULL,
  `status` varchar(20) DEFAULT 'sent',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `lead_name` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=24 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sms_logs`
--

LOCK TABLES `sms_logs` WRITE;
/*!40000 ALTER TABLE `sms_logs` DISABLE KEYS */;
INSERT INTO `sms_logs` VALUES (1,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM2cc965c318f875138504d3886c519f06','sent','2026-01-06 06:06:21','Sujal Patel'),(2,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM7f178d99dbe22c1d433e78fbf5d69d90','sent','2026-01-06 06:08:29','Sujal Patel'),(3,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM445c1e34d1462f16f0ede40be07e601b','sent','2026-01-06 06:11:04','Sujal Patel'),(4,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM558030d747ebfc39b147e2a48d8ffe87','sent','2026-01-06 06:27:06','Sujal Patel'),(5,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SMd0cf137702c103e5ea9e77f976c2280d','sent','2026-01-06 06:28:08','Sujal Patel'),(6,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM07751c27c7f11d7e1ad4c1a17b967916','sent','2026-01-06 10:40:03','Sujal Patel'),(7,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SMd9201122c5d7cf40f24635f1f9ac3b23','sent','2026-01-06 10:42:21','Sujal Patel'),(8,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SMb1e98025197a9a73330d152df41f4ea9','sent','2026-01-06 10:43:24','Sujal Patel'),(9,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM6c91c73d72600efdec78fd84c09c6c53','sent','2026-01-06 10:50:35','Sujal Patel'),(10,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SMe5f2828893496f6ea3128b7b6c23e6b8','sent','2026-01-06 10:57:50','Sujal Patel'),(11,1,'+919327520915','Hello Nitin Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SMc7681f123be5e70f46a9b853cee1f9dc','sent','2026-01-06 11:21:23','Nitin Patel'),(12,1,'+919913098634','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM34704b8b62174fac36e7f5ef22be0c32','sent','2026-01-09 06:38:03','Sujal Patel'),(13,1,'+919327520915','Hello Nitin Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM61f3e6a0e5dcd8c6e03d6c5716a902be','sent','2026-01-09 06:57:12','Nitin Patel'),(19,1,'+919327520915','Hello Nitin Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM8a593b0eff51f8aef846127b232a9aa5','sent','2026-02-02 05:13:10','Nitin Patel'),(20,1,'+919327520915','Hello Nitin Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM203a9d54ab284d2870d8517216c8d4e1','sent','2026-02-02 05:14:45','Nitin Patel'),(21,1,'+6353636329','Hello Sujal Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','','failed','2026-02-02 05:14:46','Sujal Patel'),(22,1,'+919327520915','Hello Nitin Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM78fc7b600724697556a478728a0a8b22','sent','2026-02-02 05:16:51','Nitin Patel'),(23,1,'+6353636329','Hello Jay Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','Wrong Contact Format','failed','2026-02-02 05:16:51','Jay Patel');
/*!40000 ALTER TABLE `sms_logs` ENABLE KEYS */;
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
