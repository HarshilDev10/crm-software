-- MySQL dump 10.13  Distrib 8.0.36, for Win64 (x86_64)
--
-- Host: yamabiko.proxy.rlwy.net    Database: railway
-- ------------------------------------------------------
-- Server version	9.4.0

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
-- Table structure for table `attendance`
--

DROP TABLE IF EXISTS `attendance`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attendance` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `date` date NOT NULL,
  `check_in` datetime DEFAULT NULL,
  `check_out` datetime DEFAULT NULL,
  `status` enum('PRESENT','ABSENT','LATE','ON_LEAVE','HALF_DAY') DEFAULT 'PRESENT',
  `notes` text,
  `total_hours` decimal(5,2) DEFAULT NULL,
  `lat` decimal(10,8) DEFAULT NULL,
  `lng` decimal(11,8) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `attendance_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `attendance`
--

LOCK TABLES `attendance` WRITE;
/*!40000 ALTER TABLE `attendance` DISABLE KEYS */;
INSERT INTO `attendance` VALUES (1,4,'2026-02-16','2026-02-16 15:17:11','2026-02-16 16:32:03',NULL,NULL,1.25,20.39635348,72.91285844),(2,6,'2026-02-16','2026-02-16 15:18:44',NULL,'PRESENT',NULL,NULL,20.39638286,72.91286982),(3,4,'2026-02-17','2026-02-17 06:24:07','2026-02-17 07:08:33','HALF_DAY',NULL,0.74,20.39634777,72.91285244),(4,4,'2026-02-17','2026-02-17 06:24:07',NULL,'PRESENT',NULL,NULL,20.39634777,72.91285244),(5,4,'2026-02-19','2026-02-19 04:48:56',NULL,'PRESENT',NULL,NULL,20.39638599,72.91265273),(6,4,'2026-02-20','2026-02-20 05:36:57',NULL,'PRESENT',NULL,NULL,20.39631436,72.91284712),(7,4,'2026-02-27','2026-02-27 10:36:13','2026-02-27 10:36:45','HALF_DAY',NULL,0.01,20.39636397,72.91283859);
/*!40000 ALTER TABLE `attendance` ENABLE KEYS */;
UNLOCK TABLES;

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
  `event_type` enum('meeting','task','followup','reminder','project') NOT NULL,
  `priority` enum('low','medium','high') DEFAULT 'medium',
  `user_id` int NOT NULL,
  `reference_id` int DEFAULT NULL,
  `reference_type` enum('tasks','meetings','followups','manual','projects') DEFAULT 'manual',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_calendar_user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `calendar_events`
--

LOCK TABLES `calendar_events` WRITE;
/*!40000 ALTER TABLE `calendar_events` DISABLE KEYS */;
INSERT INTO `calendar_events` VALUES (1,'Task: CRM Updates','2026-02-17 00:00:00','2026-02-17 00:00:00','task','low',4,1,'tasks','2026-02-16 07:37:40','2026-02-16 07:37:40'),(3,'Task: CRM Logo','2026-02-15 00:00:00','2026-02-15 00:00:00','task','high',4,3,'tasks','2026-02-16 07:39:33','2026-02-16 07:39:48'),(5,'Meeting: CRM Software Meeting','2026-02-16 16:15:00','2026-02-16 16:15:00','meeting',NULL,2,1,'meetings','2026-02-16 07:46:27','2026-02-16 07:46:27'),(6,'Meeting: CRM Software Meeting','2026-02-16 16:15:00','2026-02-16 16:15:00','meeting',NULL,4,1,'meetings','2026-02-16 07:46:27','2026-02-16 07:46:27'),(7,'Meeting: CRM Software Meeting','2026-02-16 16:15:00','2026-02-16 16:15:00','meeting',NULL,5,1,'meetings','2026-02-16 07:46:27','2026-02-16 07:46:27'),(8,'Meeting: CRM Software Meeting','2026-02-16 16:15:00','2026-02-16 16:15:00','meeting',NULL,8,1,'meetings','2026-02-16 07:46:27','2026-02-16 07:46:27'),(9,'Meeting: CRM Software Meeting','2026-02-16 16:15:00','2026-02-16 16:15:00','meeting',NULL,7,1,'meetings','2026-02-16 07:46:27','2026-02-16 07:46:27'),(10,'Meeting: CRM Software Meeting','2026-02-16 16:15:00','2026-02-16 16:15:00','meeting',NULL,6,1,'meetings','2026-02-16 07:46:27','2026-02-16 07:46:27'),(17,'Task: test de','2026-02-20 00:00:00','2026-02-20 00:00:00','task','low',4,9,'tasks','2026-02-19 06:04:53','2026-02-19 06:04:53'),(19,'Project Due: CRM Software','2026-02-21 23:59:59','2026-02-21 23:59:59','project',NULL,4,3,'projects','2026-02-19 07:51:20','2026-02-19 07:51:20');
/*!40000 ALTER TABLE `calendar_events` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `call_history`
--

DROP TABLE IF EXISTS `call_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `call_history` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `lead_id` int DEFAULT NULL,
  `contact_name` varchar(100) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `call_type` enum('outbound','inbound') DEFAULT 'outbound',
  `status` enum('initiated','completed','no_answer','busy') DEFAULT 'initiated',
  `call_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `call_history`
--

LOCK TABLES `call_history` WRITE;
/*!40000 ALTER TABLE `call_history` DISABLE KEYS */;
INSERT INTO `call_history` VALUES (1,4,1,'Jay Patel','+916353636329','outbound','no_answer','2026-02-16 14:10:14','Cancelled','2026-02-16 08:40:14'),(2,6,6,'Aastha Patel','+919913098634','outbound','busy','2026-02-16 15:27:12','Busy','2026-02-16 09:57:12');
/*!40000 ALTER TABLE `call_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `calls`
--

DROP TABLE IF EXISTS `calls`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `calls` (
  `id` int NOT NULL AUTO_INCREMENT,
  `agent_id` int DEFAULT NULL,
  `customer_number` varchar(20) DEFAULT NULL,
  `call_sid` varchar(100) DEFAULT NULL,
  `status` varchar(30) DEFAULT NULL,
  `duration` int DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `calls`
--

LOCK TABLES `calls` WRITE;
/*!40000 ALTER TABLE `calls` DISABLE KEYS */;
/*!40000 ALTER TABLE `calls` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `department_id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `description` text,
  `status` enum('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`department_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `departments`
--

LOCK TABLES `departments` WRITE;
/*!40000 ALTER TABLE `departments` DISABLE KEYS */;
INSERT INTO `departments` VALUES (1,'Information Technology (IT)','Web App and Website Designing and Development!','ACTIVE','2026-02-16 07:18:14','2026-02-16 07:18:14');
/*!40000 ALTER TABLE `departments` ENABLE KEYS */;
UNLOCK TABLES;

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
  KEY `fk_designation_department` (`department_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `designations`
--

LOCK TABLES `designations` WRITE;
/*!40000 ALTER TABLE `designations` DISABLE KEYS */;
INSERT INTO `designations` VALUES (1,'.NET (MVC)',1,'ACTIVE','2026-02-16 07:18:54','2026-02-16 07:18:54'),(2,'React Native ',1,'ACTIVE','2026-02-16 07:19:14','2026-02-16 07:19:14'),(3,'Internship ',1,'ACTIVE','2026-02-16 07:19:24','2026-02-16 07:19:24'),(4,'IT Head',1,'ACTIVE','2026-02-16 07:19:43','2026-02-16 07:19:43'),(5,'SQL',1,'ACTIVE','2026-02-16 07:20:08','2026-02-16 07:20:08');
/*!40000 ALTER TABLE `designations` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `followup_requests`
--

DROP TABLE IF EXISTS `followup_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `followup_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `followup_id` int NOT NULL,
  `lead_id` int NOT NULL,
  `requested_by` int NOT NULL,
  `assigned_to` int DEFAULT NULL,
  `message` text NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_request_followup` (`followup_id`),
  KEY `fk_request_lead` (`lead_id`),
  KEY `fk_request_user` (`requested_by`),
  KEY `fk_followup_request_user` (`assigned_to`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `followup_requests`
--

LOCK TABLES `followup_requests` WRITE;
/*!40000 ALTER TABLE `followup_requests` DISABLE KEYS */;
INSERT INTO `followup_requests` VALUES (1,1,1,2,4,'System Admin requested a follow-up on lead Jay Patel','2026-02-20 05:14:26');
/*!40000 ALTER TABLE `followup_requests` ENABLE KEYS */;
UNLOCK TABLES;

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
  KEY `fk_followup_user` (`assigned_to`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `followups`
--

LOCK TABLES `followups` WRITE;
/*!40000 ALTER TABLE `followups` DISABLE KEYS */;
INSERT INTO `followups` VALUES (1,1,'Jay Patel','Jai Jalaram Stone Quary','CALL',4,'2026-02-19','2026-02-20','Updates!','2026-02-19 07:38:31','LOST');
/*!40000 ALTER TABLE `followups` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leads`
--

DROP TABLE IF EXISTS `leads`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leads` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(150) NOT NULL,
  `company` varchar(150) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `lead_source` enum('CALL','EMAIL','WEBSITE','SOCIAL','OTHER') DEFAULT 'OTHER',
  `lead_status` enum('NEW','IN_PROGRESS','FOLLOW_UP','CONVERTED','LOST') DEFAULT 'NEW',
  `priority` enum('LOW','MEDIUM','HIGH','URGENT') DEFAULT 'LOW',
  `description` text,
  `assigned_to` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_leads_status` (`lead_status`),
  KEY `idx_leads_assigned` (`assigned_to`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leads`
--

LOCK TABLES `leads` WRITE;
/*!40000 ALTER TABLE `leads` DISABLE KEYS */;
INSERT INTO `leads` VALUES (1,'Jay Patel','Jai Jalaram Stone Quary','jaydhodi51@gmail.com','+916353636329','WEBSITE','LOST','MEDIUM','Develop a Web App for his company.',4,'2026-02-16 07:25:55','2026-02-16 09:55:44'),(2,'Nitin Patel','Infinity Stone Quary','nitin@gmail.com','+919913098634','WEBSITE','NEW','MEDIUM','Develop App For Infinity Stone Quary!',4,'2026-02-16 07:26:50','2026-02-16 07:35:28'),(3,'Raj Patel','KBS College ','raj@gmail.com','+918469710982','CALL','NEW','LOW','Develop a College Website for KBS College!',9,'2026-02-16 07:28:23','2026-02-16 07:35:44'),(4,'Manan Patel','GIDC Sarigam Notified Area ','mana@gmail.com','+919313322991','WEBSITE','NEW','LOW','Develop a Website!',9,'2026-02-16 07:29:14','2026-02-16 07:35:38'),(5,'Akshay Patel','SK Collections','akshay@gmail.com','+919313322254','CALL','NEW','MEDIUM','Develop Clothing Shop Website!',4,'2026-02-16 07:30:24','2026-02-16 07:35:48'),(6,'Aastha Patel','DY Patil','aastha@gmail.com','+919913098634','CALL','NEW','LOW','Develop a college website!',6,'2026-02-16 07:31:41','2026-02-16 07:35:58'),(7,'Juhi Pradhan','State Street Corporation','juhi@gmail.com','+919313322991','WEBSITE','NEW','LOW','Develop a Banking App!',4,'2026-02-16 07:33:57','2026-02-16 07:35:53'),(8,'Harshil Patel','Script India','harshiluser@gmail.com','+919913098634','WEBSITE','CONVERTED','URGENT','Develop CRM Website!',4,'2026-02-16 07:35:10','2026-02-16 09:55:27');
/*!40000 ALTER TABLE `leads` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `leave_requests`
--

DROP TABLE IF EXISTS `leave_requests`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `leave_requests` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `leave_type` enum('CASUAL','SICK','EARNED','OTHER') DEFAULT 'CASUAL',
  `start_date` date NOT NULL,
  `end_date` date NOT NULL,
  `reason` text,
  `status` enum('PENDING','APPROVED','REJECTED') DEFAULT 'PENDING',
  `applied_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  CONSTRAINT `leave_requests_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `leave_requests`
--

LOCK TABLES `leave_requests` WRITE;
/*!40000 ALTER TABLE `leave_requests` DISABLE KEYS */;
INSERT INTO `leave_requests` VALUES (1,5,'CASUAL','2026-02-18','2026-02-18','Going Outside For Some Work!','APPROVED','2026-02-17 05:04:31'),(2,4,'CASUAL','2026-02-18','2026-02-18','Going out','PENDING','2026-02-17 07:08:57');
/*!40000 ALTER TABLE `leave_requests` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `meeting_participants`
--

DROP TABLE IF EXISTS `meeting_participants`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `meeting_participants` (
  `id` int NOT NULL AUTO_INCREMENT,
  `meeting_id` int NOT NULL,
  `user_id` int NOT NULL,
  PRIMARY KEY (`id`),
  KEY `meeting_id` (`meeting_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `meeting_participants`
--

LOCK TABLES `meeting_participants` WRITE;
/*!40000 ALTER TABLE `meeting_participants` DISABLE KEYS */;
INSERT INTO `meeting_participants` VALUES (1,1,4),(2,1,5),(3,1,8),(4,1,7),(5,1,6);
/*!40000 ALTER TABLE `meeting_participants` ENABLE KEYS */;
UNLOCK TABLES;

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
  KEY `created_by` (`created_by`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `meetings`
--

LOCK TABLES `meetings` WRITE;
/*!40000 ALTER TABLE `meetings` DISABLE KEYS */;
INSERT INTO `meetings` VALUES (1,'CRM Software Meeting','Dicussing Functionalities and Software Requirements and UI Designs.','2026-02-16 16:15:00','CLIENT',2,'2026-02-16 07:46:27','https://meet.google.com/hzn-vuvm-csg','COMPLETED');
/*!40000 ALTER TABLE `meetings` ENABLE KEYS */;
UNLOCK TABLES;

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
  KEY `idx_notifications_user` (`user_id`,`status`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `notifications`
--

LOCK TABLES `notifications` WRITE;
/*!40000 ALTER TABLE `notifications` DISABLE KEYS */;
INSERT INTO `notifications` VALUES (2,5,'New Meeting Scheduled','Meeting \"CRM Software Meeting\" scheduled on 2026-02-16T16:15','MEETING',1,'UNREAD','2026-02-16 07:46:27'),(3,6,'New Meeting Scheduled','Meeting \"CRM Software Meeting\" scheduled on 2026-02-16T16:15','MEETING',1,'UNREAD','2026-02-16 07:46:27'),(4,7,'New Meeting Scheduled','Meeting \"CRM Software Meeting\" scheduled on 2026-02-16T16:15','MEETING',1,'UNREAD','2026-02-16 07:46:27'),(5,8,'New Meeting Scheduled','Meeting \"CRM Software Meeting\" scheduled on 2026-02-16T16:15','MEETING',1,'UNREAD','2026-02-16 07:46:27'),(6,9,'New Meeting Scheduled','Meeting \"CRM Software Meeting\" scheduled on 2026-02-16T16:15','MEETING',1,'UNREAD','2026-02-16 07:46:27'),(8,4,'Follow-up Request','System Admin requested a follow-up on lead Jay Patel','FOLLOWUP',1,'READ','2026-02-20 05:14:26');
/*!40000 ALTER TABLE `notifications` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `project_reports`
--

DROP TABLE IF EXISTS `project_reports`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `project_reports` (
  `report_id` int NOT NULL AUTO_INCREMENT,
  `project_id` int NOT NULL,
  `user_id` int NOT NULL,
  `start_time` datetime NOT NULL,
  `end_time` datetime DEFAULT NULL,
  `start_description` text,
  `close_description` text,
  `status` enum('STARTED','CLOSED') DEFAULT 'STARTED',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `attachments` json DEFAULT NULL,
  `file_paths` text,
  PRIMARY KEY (`report_id`),
  KEY `project_id` (`project_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `project_reports`
--

LOCK TABLES `project_reports` WRITE;
/*!40000 ALTER TABLE `project_reports` DISABLE KEYS */;
INSERT INTO `project_reports` VALUES (1,3,4,'2026-02-19 08:00:27','2026-02-19 08:00:47','Started Working','Deployed On Vercel!','CLOSED','2026-02-19 08:00:27','[\"/https:/res.cloudinary.com/dnjwvbit2/image/upload/v1771488046/uploads/project_reports/argentina.png\"]',NULL),(2,3,4,'2026-02-27 11:13:49','2026-02-27 11:14:08','Started Working','Done ','CLOSED','2026-02-27 11:13:49',NULL,NULL);
/*!40000 ALTER TABLE `project_reports` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `projects`
--

DROP TABLE IF EXISTS `projects`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `projects` (
  `project_id` int NOT NULL AUTO_INCREMENT,
  `project_name` varchar(150) NOT NULL,
  `description` text,
  `company_name` varchar(150) DEFAULT NULL,
  `phone` varchar(20) DEFAULT NULL,
  `assigned_to` int DEFAULT NULL,
  `assigned_by` int DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `source` varchar(100) DEFAULT NULL,
  `due_date` date DEFAULT NULL,
  `status` enum('IN_PROGRESS','COMPLETED') DEFAULT 'IN_PROGRESS',
  `attachments` json DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `file_paths` text,
  `completion_description` text,
  PRIMARY KEY (`project_id`),
  KEY `fk_projects_assigned_user` (`assigned_to`),
  KEY `fk_projects_assigned_by` (`assigned_by`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `projects`
--

LOCK TABLES `projects` WRITE;
/*!40000 ALTER TABLE `projects` DISABLE KEYS */;
INSERT INTO `projects` VALUES (3,'CRM Software','CRM Software for an IT Company!','Script India','+919913098634',4,2,'22amtics034@gmail.com','','2026-02-21','IN_PROGRESS','[]','2026-02-19 07:51:20','2026-02-19 07:51:20',NULL,NULL);
/*!40000 ALTER TABLE `projects` ENABLE KEYS */;
UNLOCK TABLES;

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
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sms_logs`
--

LOCK TABLES `sms_logs` WRITE;
/*!40000 ALTER TABLE `sms_logs` DISABLE KEYS */;
INSERT INTO `sms_logs` VALUES (1,4,'+916353636329','Hello Jay Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','Wrong Contact Format','failed','2026-02-16 08:40:45','Jay Patel'),(2,4,'+916353636329','Hello Jay Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','Wrong Contact Format','failed','2026-02-16 08:40:45','Jay Patel'),(3,4,'+919913098634','Hello Nitin Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM44e3abac9581ea17ecfb2ed2a324d717','sent','2026-02-16 08:40:51','Nitin Patel'),(4,6,'+919913098634','Hello Aastha Patel, thanks for showing interest in Script India. Our team will get in touch with you shortly.','SM78d8e4e32616464cf7b83b46c48d844f','sent','2026-02-16 09:57:06','Aastha Patel');
/*!40000 ALTER TABLE `sms_logs` ENABLE KEYS */;
UNLOCK TABLES;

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
  `attachments` longtext,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `file_paths` text,
  `completion_description` text,
  PRIMARY KEY (`id`),
  KEY `fk_task_user` (`assigned_to`),
  KEY `idx_tasks_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `tasks`
--

LOCK TABLES `tasks` WRITE;
/*!40000 ALTER TABLE `tasks` DISABLE KEYS */;
INSERT INTO `tasks` VALUES (1,'CRM Updates','Add this logo images in crm software','TO_DO','LOW','2026-02-17',4,'[\"https://res.cloudinary.com/dnjwvbit2/image/upload/v1771483429/uploads/tasks/CRM_Updates/1771483427933_abc.svg\"]','2026-02-16 07:37:40','2026-02-19 06:43:51',NULL,NULL),(3,'CRM Logo','Add this logo to crm website!','COMPLETED','HIGH','2026-02-15',4,'[\"https://res.cloudinary.com/dnjwvbit2/image/upload/v1771481192/uploads/tasks/CRM_Logo/1771481191559_abc.svg\"]','2026-02-16 07:39:33','2026-02-19 06:06:35',NULL,'Updated Logo'),(9,'test de','fednjf k','TO_DO','LOW','2026-02-20',4,'[\"https://res.cloudinary.com/dnjwvbit2/image/upload/v1771481093/uploads/tasks/test_de/1771481091656_Agile_model_of_software_development_The_development_cycle_is_meant_to_incrementally.jpg\"]','2026-02-19 06:04:53','2026-02-19 06:04:53',NULL,NULL);
/*!40000 ALTER TABLE `tasks` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `image` varchar(255) DEFAULT NULL,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','user') DEFAULT 'user',
  `department` int DEFAULT NULL,
  `designation` int DEFAULT NULL,
  `gender` enum('MALE','FEMALE','OTHER') DEFAULT NULL,
<<<<<<< HEAD
  `reset_otp` varchar(10) DEFAULT NULL,
  `otp_expiry` datetime DEFAULT NULL,
=======
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`),
  KEY `fk_user_department` (`department`),
  KEY `fk_user_designation` (`designation`),
  KEY `idx_users_role` (`role`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `users`
--

LOCK TABLES `users` WRITE;
/*!40000 ALTER TABLE `users` DISABLE KEYS */;
<<<<<<< HEAD
INSERT INTO `users` VALUES (1,NULL,'Harshil Patel','harshiladmin@gmail.com','$2b$10$zLgAyUBGHcagyFagwyctOO7dtK4ekReOBNhCM54u/LLUd46K3WqY6','admin',NULL,NULL,NULL,NULL,NULL,'2026-02-16 07:15:34','2026-02-16 07:15:34'),(2,NULL,'System Admin','admin@gmail.com','$2b$10$ey763AYcHS0bSYtlzeNwYev/pLAx8mItgW6I1RqyUTWQGg27kamzS','admin',NULL,NULL,NULL,NULL,NULL,'2026-02-16 07:15:52','2026-02-16 07:15:52'),(3,NULL,'Demo Admin','demo@crm.com','$2b$10$MgOUedhn2uspWjMLqFcoPOhj3zNPL5ZOakSpl9cWLLEl98p3EZ8ly','admin',NULL,NULL,NULL,NULL,NULL,'2026-02-16 07:15:52','2026-02-16 07:15:52'),(4,'https://res.cloudinary.com/dnjwvbit2/image/upload/v1771226459/uploads/profile/Harshil_Patel.png','Harshil Patel','harshil@gmail.com','$2b$10$75ML8HCM7GXniTXus822G..zzRBnFkfy3EdJ.QmuJFuG8aRFO0uSq','user',1,3,'MALE',NULL,NULL,'2026-02-16 07:20:58','2026-02-16 07:20:58'),(5,'https://res.cloudinary.com/dnjwvbit2/image/upload/v1771226493/uploads/profile/Shivang_Patel.jpg','Shivang Patel','shivang@gmail.com','$2b$10$Esb93KZGW7aduP8pnuqDgeKmKgXq5jtL30zl5N30P7Bm2o3YuJWme','user',1,1,'MALE',NULL,NULL,'2026-02-16 07:21:32','2026-02-16 07:21:32'),(6,'https://res.cloudinary.com/dnjwvbit2/image/upload/v1771226532/uploads/profile/Sonu_.png','Sonu ','sonu@gmail.com','$2b$10$SPU81Hm53pK3j2vydLnGzO2ot8RXXgJr0.7ez3Rqth2GCUbPTDYGW','user',1,2,'MALE',NULL,NULL,'2026-02-16 07:22:11','2026-02-16 07:22:11'),(7,NULL,'Dainisha Patel','dainisha@gmail.com','$2b$10$qvkhI8P.ApXIv3QQc6l8a.ri9Onz8AE6/zBUebpyaNR/T6YeC5pR6','user',1,4,'FEMALE',NULL,NULL,'2026-02-16 07:22:50','2026-02-16 07:22:50'),(8,NULL,'Bhavini Patel','bhavini@gmail.com','$2b$10$lyCY2Kbs0.o3FMGyOxaSb.KBeQTnN8GcCwA6PSpafTmXRg7qyDn4i','user',1,5,'FEMALE',NULL,NULL,'2026-02-16 07:23:15','2026-02-16 07:23:15'),(9,'https://res.cloudinary.com/dnjwvbit2/image/upload/v1771226640/uploads/profile/Mantra_Bhandari.png','Mantra Bhandari','mantra@gmail.com','$2b$10$bWnD/IJwSp4MVh8/NRTPFuwnBmYsWeWn2fh3WuVmS.Qw3PDaTCntu','user',1,3,'MALE',NULL,NULL,'2026-02-16 07:23:59','2026-02-16 07:23:59');
=======
INSERT INTO `users` VALUES (1,NULL,'Harshil Patel','harshiladmin@gmail.com','$2b$10$wTQ5F0nYkGv8m2lVQ3J8eOQm0lqNwq5i9nGJ0J9kH3mJmZ8Cq6r2K','admin',NULL,NULL,NULL,'2026-02-16 07:15:34','2026-02-16 07:15:34'),(2,NULL,'System Admin','admin@gmail.com','$2b$10$KlQjRf4swixGEAmVfQ6IguToyNyaNA6P4EDFFZXot4OYVkFWPn/h.','admin',NULL,NULL,NULL,'2026-02-16 07:15:52','2026-02-16 07:15:52'),(3,NULL,'Demo Admin','demo@crm.com','$2b$10$nRzfP2V3tmouCSXY30vf8OPqgY9xkZJzqJ39e0..IzSuk02WNKLca','admin',NULL,NULL,NULL,'2026-02-16 07:15:52','2026-02-16 07:15:52'),(4,'https://res.cloudinary.com/dnjwvbit2/image/upload/v1771226459/uploads/profile/Harshil_Patel.png','Harshil Patel','harshil@gmail.com','$2b$10$JbL9w3U4kFxzUR8rwDzwzutJdAYvP.ohyZ0/qsuWTyqBZVTS25Rwe','user',1,3,'MALE','2026-02-16 07:20:58','2026-02-16 07:20:58'),(5,'https://res.cloudinary.com/dnjwvbit2/image/upload/v1771226493/uploads/profile/Shivang_Patel.jpg','Shivang Patel','shivang@gmail.com','$2b$10$ILvJ0p9PFKaYoZb6Cpkxm.uHv8mttF0kyGQkvMKVXgGipsoaQh0Fe','user',1,1,'MALE','2026-02-16 07:21:32','2026-02-16 07:21:32'),(6,'https://res.cloudinary.com/dnjwvbit2/image/upload/v1771226532/uploads/profile/Sonu_.png','Sonu ','sonu@gmail.com','$2b$10$RdeABZFsn.x4hXfzDuUI4OgEmWQdH7z4aQ1hPoeyHmwcY8cS8mDFi','user',1,2,'MALE','2026-02-16 07:22:11','2026-02-16 07:22:11'),(7,NULL,'Dainisha Patel','dainisha@gmail.com','$2b$10$UgbJ3xl7oo5w87/AxUc5cOzK6vHeW590.VQ8i5J/lVpYBI5ebYwhK','user',1,4,'FEMALE','2026-02-16 07:22:50','2026-02-16 07:22:50'),(8,NULL,'Bhavini Patel','bhavini@gmail.com','$2b$10$qwUJjuIjbesxrWzrVt4RDeMlNRS3dB6BNKKuxYe7B85QFB.CjnytO','user',1,5,'FEMALE','2026-02-16 07:23:15','2026-02-16 07:23:15'),(9,'https://res.cloudinary.com/dnjwvbit2/image/upload/v1771226640/uploads/profile/Mantra_Bhandari.png','Mantra Bhandari','mantra@gmail.com','$2b$10$DE2mdwLjtckeACZgFAeR.OknycJ0b83TNqfbukprvOFr7xxepOube','user',1,3,'MALE','2026-02-16 07:23:59','2026-02-16 07:23:59');
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
/*!40000 ALTER TABLE `users` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Dumping routines for database 'railway'
--
/*!50003 DROP PROCEDURE IF EXISTS `reset_crm_data` */;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_0900_ai_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'ONLY_FULL_GROUP_BY,STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
CREATE DEFINER=`root`@`localhost` PROCEDURE `reset_crm_data`()
BEGIN
  SET FOREIGN_KEY_CHECKS = 0;

  TRUNCATE TABLE attendance;
  TRUNCATE TABLE calendar_events;
  TRUNCATE TABLE call_history;
  TRUNCATE TABLE calls;
  TRUNCATE TABLE departments;
  TRUNCATE TABLE designations;
  TRUNCATE TABLE followup_requests;
  TRUNCATE TABLE followups;
  TRUNCATE TABLE leads;
  TRUNCATE TABLE leave_requests;
  TRUNCATE TABLE meeting_participants;
  TRUNCATE TABLE meetings;
  TRUNCATE TABLE notifications;
  TRUNCATE TABLE project_reports;
  TRUNCATE TABLE projects;
  TRUNCATE TABLE sms_logs;
  TRUNCATE TABLE tasks;
  TRUNCATE TABLE users;

  SET FOREIGN_KEY_CHECKS = 1;

  -- ✅ Seed default admin
  INSERT INTO users (
    name,
    email,
    password,
    role
  )
  VALUES (
    'Harshil Patel',
    'harshiladmin@gmail.com',
<<<<<<< HEAD
    '$2b$10$zLgAyUBGHcagyFagwyctOO7dtK4ekReOBNhCM54u/LLUd46K3WqY6',
=======
    '$2b$10$wTQ5F0nYkGv8m2lVQ3J8eOQm0lqNwq5i9nGJ0J9kH3mJmZ8Cq6r2K',   -- paste bcrypt hash here
>>>>>>> e130124fef02d5c9c5fe2d4082a7b21763e295a0
    'admin'
  );

END ;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-02-27 16:49:29
