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
-- Table structure for table `tasks`
--

DROP TABLE IF EXISTS `tasks`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `tasks` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL,
  `description` text,
  `status` enum('TO_DO','PENDING','IN_PROGRESS','COMPLETED') DEFAULT 'TO_DO',
  `priority` enum('LOW','MEDIUM','HIGH','URGENT') DEFAULT 'MEDIUM',
  `due_date` date DEFAULT NULL,
  `assigned_to` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_task_user` (`assigned_to`),
  KEY `idx_tasks_status` (`status`),
  CONSTRAINT `fk_task_user` FOREIGN KEY (`assigned_to`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB AUTO_INCREMENT=35 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tasks`
--

LOCK TABLES `tasks` WRITE;
/*!40000 ALTER TABLE `tasks` DISABLE KEYS */;
INSERT INTO `tasks` VALUES (1,'Call Sujal','Call Sujal for Software Details!','IN_PROGRESS','MEDIUM','2025-12-17',1,'2025-12-19 07:57:18','2026-01-30 05:42:56'),(2,'Schedule a Meet with Nitin Patel','Conduct a meeting regarding software with Nitin Patel','TO_DO','MEDIUM','2025-12-20',1,'2025-12-19 07:59:37','2025-12-19 07:59:37'),(10,'Stest','gysbcfb v','TO_DO','LOW','2025-12-31',1,'2025-12-31 06:09:25','2025-12-31 06:09:25'),(11,'Test',' hjdb j  vfd j vdf','TO_DO','LOW','2026-01-03',4,'2026-01-02 06:48:19','2026-01-02 06:48:19'),(12,'Give Sujal Website Update','Website Update','TO_DO','LOW','2026-01-11',1,'2026-01-09 07:02:16','2026-01-09 07:02:16'),(13,'Send Proposal','Statim repellat triumphus theatrum celo clamo vigor ventito ab canonicus.','COMPLETED','LOW','2026-02-23',1,'2026-01-28 10:42:44','2026-01-30 10:29:02'),(14,'Send Proposal','Avarus curtus vallum expedita textus compello commodi consectetur ventus cogo.','IN_PROGRESS','MEDIUM','2026-02-07',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(15,'Demo Presentation','Vallum aliqua apud ait correptius arbitro voluptate cubitum averto caveo.','TO_DO','MEDIUM','2026-02-24',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(16,'Follow-up Lead','Desipio vereor delicate curto consequatur atrocitas bibo varietas audeo vulgus.','IN_PROGRESS','LOW','2026-01-29',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(17,'Prepare Report','Atavus tum thesis adiuvo amplitudo voco studio auctor traho claro.','TO_DO','HIGH','2026-02-12',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(18,'Schedule Meeting','Doloribus tamdiu aiunt caries vulgaris et attonbitus victoria tenus adaugeo.','TO_DO','LOW','2026-01-30',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(19,'Schedule Meeting','Vulariter valetudo acidus certe vorax ipsum cauda xiphias repellat aqua.','IN_PROGRESS','LOW','2026-01-30',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(20,'Call Client','Arcesso adiuvo dedecor crebro tertius somnus totidem cattus usque temporibus.','COMPLETED','HIGH','2026-02-12',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(21,'Schedule Meeting','Adhaero somnus suscipit tamdiu damnatio pax adflicto uredo appello arto.','IN_PROGRESS','HIGH','2026-02-18',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(22,'Schedule Meeting','Arcus bestia defetiscor attollo vociferor cupressus corrumpo sponte quibusdam tendo.','IN_PROGRESS','HIGH','2026-01-29',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(23,'Follow-up Lead','Crepusculum umquam pectus repudiandae decens vinculum addo laboriosam blandior speculum.','COMPLETED','HIGH','2026-01-28',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(26,'Schedule Meeting','Vesica textor truculenter alter velociter decretum tabella suppono conitor arbitro.','COMPLETED','MEDIUM','2026-02-07',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(28,'Demo Presentation','Culpa libero aperte volubilis bos curatio coruscus cras tamdiu civis.','COMPLETED','HIGH','2026-02-23',1,'2026-01-28 10:42:44','2026-01-28 10:42:44'),(34,'TEST','bHWB','TO_DO','LOW','2026-01-31',1,'2026-01-30 11:05:10','2026-01-30 11:05:10');
/*!40000 ALTER TABLE `tasks` ENABLE KEYS */;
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
