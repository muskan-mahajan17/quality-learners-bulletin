-- MySQL dump 10.13  Distrib 8.0.42, for Win64 (x86_64)
--
-- Host: localhost    Database: quality_learners
-- ------------------------------------------------------
-- Server version	8.0.42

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
-- Table structure for table `article_versions`
--

DROP TABLE IF EXISTS `article_versions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `article_versions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `article_id` int NOT NULL,
  `version_number` int NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(150) DEFAULT NULL,
  `abstract` text,
  `content` longtext,
  `keywords` text,
  `reference_list` longtext,
  `changed_by` int DEFAULT NULL,
  `change_reason` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_article_version` (`article_id`,`version_number`),
  KEY `fk_article_version_user` (`changed_by`),
  CONSTRAINT `fk_article_version_article` FOREIGN KEY (`article_id`) REFERENCES `articles` (`id`),
  CONSTRAINT `fk_article_version_user` FOREIGN KEY (`changed_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=20 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `articles`
--

DROP TABLE IF EXISTS `articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `articles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `category` varchar(150) DEFAULT NULL,
  `abstract` text,
  `content` longtext,
  `keywords` text,
  `reference_list` longtext,
  `status` varchar(50) DEFAULT 'Draft',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `ref_code` varchar(40) DEFAULT NULL,
  `bulletin_id` int DEFAULT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `author_name` varchar(150) DEFAULT NULL,
  `coauthor_name` varchar(150) DEFAULT NULL,
  `designation` varchar(150) DEFAULT NULL,
  `organization` varchar(150) DEFAULT NULL,
  `author_email` varchar(150) DEFAULT NULL,
  `linkedin_url` varchar(255) DEFAULT NULL,
  `supporting_notes` text,
  `coi_details` text,
  `declarations_json` text,
  `owner_user_id` int DEFAULT NULL,
  `current_version` int DEFAULT '0',
  `accepted_version` int DEFAULT '0',
  `assigned_reviewer_id` int DEFAULT NULL,
  `assigned_reviewer_name` varchar(150) DEFAULT NULL,
  `review_checks_json` text,
  `history_json` longtext,
  `deferred_to_bulletin_id` int DEFAULT NULL,
  `submitted_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=22 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `attachments`
--

DROP TABLE IF EXISTS `attachments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `attachments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `entity_type` varchar(50) NOT NULL,
  `entity_id` int NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `mime_type` varchar(150) NOT NULL,
  `file_size` int NOT NULL,
  `file_data` longtext NOT NULL,
  `uploaded_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_att_entity` (`entity_type`,`entity_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `audit_logs`
--

DROP TABLE IF EXISTS `audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `username` varchar(100) DEFAULT NULL,
  `role_name` varchar(100) DEFAULT NULL,
  `action_type` varchar(100) NOT NULL,
  `entity_type` varchar(80) DEFAULT NULL,
  `entity_id` int DEFAULT NULL,
  `details` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_created` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=605 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `bulletin_content_items`
--

DROP TABLE IF EXISTS `bulletin_content_items`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bulletin_content_items` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bulletin_id` int NOT NULL,
  `article_id` int NOT NULL,
  `display_order` int DEFAULT '1',
  `section_name` varchar(150) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_bulletin_article` (`bulletin_id`,`article_id`),
  KEY `fk_bci_article` (`article_id`),
  CONSTRAINT `fk_bci_article` FOREIGN KEY (`article_id`) REFERENCES `articles` (`id`),
  CONSTRAINT `fk_bci_bulletin` FOREIGN KEY (`bulletin_id`) REFERENCES `bulletins` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `bulletin_invitations`
--

DROP TABLE IF EXISTS `bulletin_invitations`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bulletin_invitations` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bulletin_id` int NOT NULL,
  `email` varchar(255) NOT NULL,
  `invited_by` int NOT NULL,
  `invitation_status` varchar(50) DEFAULT 'Pending',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_invitation_bulletin` (`bulletin_id`),
  KEY `idx_invitation_user` (`invited_by`),
  CONSTRAINT `fk_invitation_bulletin` FOREIGN KEY (`bulletin_id`) REFERENCES `bulletins` (`id`),
  CONSTRAINT `fk_invitation_user` FOREIGN KEY (`invited_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `bulletin_proofs`
--

DROP TABLE IF EXISTS `bulletin_proofs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bulletin_proofs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bulletin_id` int NOT NULL,
  `proof_version` int DEFAULT '1',
  `proof_file` varchar(500) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Pending',
  `comments` text,
  `uploaded_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_proof_bulletin` (`bulletin_id`),
  KEY `fk_proof_user` (`uploaded_by`),
  CONSTRAINT `fk_proof_bulletin` FOREIGN KEY (`bulletin_id`) REFERENCES `bulletins` (`id`),
  CONSTRAINT `fk_proof_user` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `bulletins`
--

DROP TABLE IF EXISTS `bulletins`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bulletins` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bulletin_title` varchar(255) NOT NULL,
  `edition_name` varchar(150) DEFAULT NULL,
  `description` text,
  `status` varchar(50) DEFAULT 'Draft',
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `ref_code` varchar(40) DEFAULT NULL,
  `issue_number` int DEFAULT NULL,
  `theme` varchar(255) DEFAULT NULL,
  `pub_month` varchar(40) DEFAULT NULL,
  `pub_year` int DEFAULT NULL,
  `planned_date` date DEFAULT NULL,
  `submission_deadline` date DEFAULT NULL,
  `review_deadline` date DEFAULT NULL,
  `chief_name` varchar(150) DEFAULT 'Udaykumar K Rakibe',
  `editorial_team` text,
  `cover_message` varchar(255) DEFAULT NULL,
  `editorial_theme` text,
  `layout_json` longtext,
  `layout_stage` varchar(60) DEFAULT 'Under Assembly',
  `proof_version` int DEFAULT '0',
  `design_confirmed` tinyint(1) DEFAULT '0',
  `ack_json` text,
  `proof_comments_json` longtext,
  `history_json` longtext,
  `revision_code` varchar(30) DEFAULT 'R01',
  `readership` text,
  `editorial_method` varchar(150) DEFAULT 'Learn • Un-Learn • Re-Learn™',
  `disclaimer` text,
  PRIMARY KEY (`id`),
  KEY `fk_bulletin_creator` (`created_by`),
  CONSTRAINT `fk_bulletin_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `calls_for_articles`
--

DROP TABLE IF EXISTS `calls_for_articles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `calls_for_articles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ref_code` varchar(40) NOT NULL,
  `bulletin_id` int DEFAULT NULL,
  `theme` varchar(255) NOT NULL,
  `topics` text,
  `guidelines` text NOT NULL,
  `word_count` varchar(120) DEFAULT NULL,
  `reference_req` varchar(255) DEFAULT NULL,
  `deadline` date DEFAULT NULL,
  `coordinator` varchar(150) DEFAULT NULL,
  `categories_json` text,
  `targets_json` text,
  `responses_json` text,
  `status` varchar(40) DEFAULT 'Draft',
  `history_json` longtext,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `content_library`
--

DROP TABLE IF EXISTS `content_library`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `content_library` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ref_code` varchar(40) NOT NULL,
  `bulletin_id` int DEFAULT NULL,
  `content_type` varchar(150) NOT NULL,
  `title` varchar(255) NOT NULL,
  `owner_name` varchar(150) DEFAULT NULL,
  `source_info` text,
  `body` longtext NOT NULL,
  `status` varchar(50) DEFAULT 'Draft',
  `version_number` int DEFAULT '1',
  `history_json` longtext,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `contributors_directory`
--

DROP TABLE IF EXISTS `contributors_directory`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `contributors_directory` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ref_code` varchar(40) NOT NULL,
  `user_id` int DEFAULT NULL,
  `full_name` varchar(150) NOT NULL,
  `professional_title` varchar(150) DEFAULT NULL,
  `designation` varchar(150) DEFAULT NULL,
  `organization` varchar(150) DEFAULT NULL,
  `specialization` varchar(255) DEFAULT NULL,
  `email` varchar(150) DEFAULT NULL,
  `linkedin_url` varchar(255) DEFAULT NULL,
  `editorial_role` varchar(100) DEFAULT NULL,
  `status` enum('Active','Inactive') DEFAULT 'Active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `departments`
--

DROP TABLE IF EXISTS `departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `departments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `department_name` varchar(150) NOT NULL,
  `display_order` int DEFAULT '0',
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_department_name` (`department_name`)
) ENGINE=InnoDB AUTO_INCREMENT=265 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `editorial_comments`
--

DROP TABLE IF EXISTS `editorial_comments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `editorial_comments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `article_id` int NOT NULL,
  `version_number` int DEFAULT '1',
  `section_name` varchar(120) DEFAULT 'Main article body',
  `quoted_text` text,
  `comment_text` text NOT NULL,
  `author_user_id` int DEFAULT NULL,
  `author_name` varchar(150) DEFAULT NULL,
  `author_role` varchar(100) DEFAULT NULL,
  `is_resolved` tinyint(1) DEFAULT '0',
  `resolved_by` varchar(150) DEFAULT NULL,
  `resolved_at` timestamp NULL DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comment_article` (`article_id`)
) ENGINE=InnoDB AUTO_INCREMENT=33 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `editorial_workflows`
--

DROP TABLE IF EXISTS `editorial_workflows`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `editorial_workflows` (
  `id` int NOT NULL AUTO_INCREMENT,
  `submission_id` int NOT NULL,
  `reviewer_name` varchar(150) DEFAULT NULL,
  `reviewer_email` varchar(255) DEFAULT NULL,
  `review_status` varchar(50) DEFAULT 'Pending',
  `reviewer_comments` text,
  `eic_status` varchar(50) DEFAULT 'Pending',
  `eic_comments` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_workflow_submission` (`submission_id`),
  CONSTRAINT `fk_workflow_submission` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `esign_audit_logs`
--

DROP TABLE IF EXISTS `esign_audit_logs`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `esign_audit_logs` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` bigint unsigned NOT NULL,
  `role_name` varchar(100) NOT NULL,
  `entity_type` varchar(50) NOT NULL,
  `entity_id` bigint unsigned NOT NULL,
  `action_code` varchar(100) NOT NULL,
  `from_status` varchar(100) DEFAULT NULL,
  `to_status` varchar(100) DEFAULT NULL,
  `signature_meaning` varchar(255) NOT NULL,
  `signature_hash` char(64) NOT NULL,
  `signed_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_entity` (`entity_type`,`entity_id`)
) ENGINE=InnoDB AUTO_INCREMENT=152 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `final_bulletin_approvals`
--

DROP TABLE IF EXISTS `final_bulletin_approvals`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `final_bulletin_approvals` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bulletin_id` int NOT NULL,
  `proof_version` int NOT NULL,
  `approver_user_id` int NOT NULL,
  `approver_name` varchar(150) NOT NULL,
  `decision` varchar(60) NOT NULL,
  `remarks` text,
  `signature_hash` char(64) DEFAULT NULL,
  `audit_id` bigint unsigned DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `learning_journey`
--

DROP TABLE IF EXISTS `learning_journey`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `learning_journey` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ref_code` varchar(40) NOT NULL,
  `bulletin_id` int DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `speaker_name` varchar(150) NOT NULL,
  `speaker_id` int DEFAULT NULL,
  `designation` varchar(150) DEFAULT NULL,
  `organization` varchar(150) DEFAULT NULL,
  `session_date` date DEFAULT NULL,
  `session_type` varchar(100) DEFAULT 'Mentor Talk',
  `season` varchar(40) DEFAULT NULL,
  `session_number` varchar(40) DEFAULT NULL,
  `key_message` text,
  `summary` longtext NOT NULL,
  `learnings` text,
  `regulatory_learning` text,
  `reflection` text,
  `source_info` text,
  `status` varchar(50) DEFAULT 'Draft',
  `history_json` longtext,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `is_scheduled_preview` tinyint(1) DEFAULT '0',
  `preview_note` text,
  `speaker_linkedin` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `submission_id` int DEFAULT NULL,
  `title` varchar(255) NOT NULL,
  `message` text NOT NULL,
  `notification_type` varchar(50) DEFAULT 'Info',
  `is_read` tinyint(1) DEFAULT '0',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `target_type` varchar(60) DEFAULT NULL,
  `target_id` int DEFAULT NULL,
  `target_role` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notification_user` (`user_id`),
  KEY `fk_notification_submission` (`submission_id`),
  CONSTRAINT `fk_notification_submission` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`),
  CONSTRAINT `fk_notification_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=970 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `permissions`
--

DROP TABLE IF EXISTS `permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `permission_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `permission_name` (`permission_name`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `proofreading_records`
--

DROP TABLE IF EXISTS `proofreading_records`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `proofreading_records` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bulletin_id` int NOT NULL,
  `check_key` varchar(120) NOT NULL,
  `check_level` varchar(40) NOT NULL,
  `message` text NOT NULL,
  `is_acknowledged` tinyint(1) DEFAULT '0',
  `acknowledged_by` varchar(150) DEFAULT NULL,
  `justification` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_proofcheck` (`bulletin_id`,`check_key`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `published_editions`
--

DROP TABLE IF EXISTS `published_editions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `published_editions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `bulletin_id` int NOT NULL,
  `edition_number` int NOT NULL,
  `published_by` int DEFAULT NULL,
  `publication_date` datetime DEFAULT NULL,
  `publication_url` varchar(500) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Published',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `bulletin_title` varchar(255) DEFAULT NULL,
  `theme` varchar(255) DEFAULT NULL,
  `pub_month` varchar(40) DEFAULT NULL,
  `pub_year` int DEFAULT NULL,
  `published_by_name` varchar(150) DEFAULT NULL,
  `snapshot_json` longtext,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_bulletin_edition` (`bulletin_id`,`edition_number`),
  KEY `fk_edition_publisher` (`published_by`),
  CONSTRAINT `fk_edition_bulletin` FOREIGN KEY (`bulletin_id`) REFERENCES `bulletins` (`id`),
  CONSTRAINT `fk_edition_publisher` FOREIGN KEY (`published_by`) REFERENCES `users` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `publishing`
--

DROP TABLE IF EXISTS `publishing`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `publishing` (
  `id` int NOT NULL AUTO_INCREMENT,
  `workflow_id` int NOT NULL,
  `bulletin_title` varchar(255) NOT NULL,
  `edition_name` varchar(150) DEFAULT NULL,
  `published_by` varchar(150) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Draft',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `fk_publishing_workflow` (`workflow_id`),
  CONSTRAINT `fk_publishing_workflow` FOREIGN KEY (`workflow_id`) REFERENCES `editorial_workflows` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `regulatory_updates`
--

DROP TABLE IF EXISTS `regulatory_updates`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `regulatory_updates` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ref_code` varchar(40) NOT NULL,
  `region_type` enum('Global','Indian') NOT NULL,
  `bulletin_id` int DEFAULT NULL,
  `title_or_company` varchar(255) NOT NULL,
  `agency_or_authority` varchar(150) NOT NULL,
  `event_date` date DEFAULT NULL,
  `marcs_cms` varchar(100) DEFAULT NULL,
  `fei_number` varchar(100) DEFAULT NULL,
  `inspection_dates` varchar(150) DEFAULT NULL,
  `country` varchar(100) DEFAULT NULL,
  `product_category` varchar(150) DEFAULT NULL,
  `regulation_theme` varchar(150) DEFAULT NULL,
  `legal_status` varchar(100) DEFAULT NULL,
  `summary_observations` text NOT NULL,
  `action_taken` text,
  `impact` text,
  `key_learning` text,
  `learn_note` text,
  `unlearn_note` text,
  `relearn_note` text,
  `expected_action` text,
  `proactive_rec` text,
  `source_url` varchar(500) DEFAULT NULL,
  `source_ref` text,
  `previous_ref` varchar(150) DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT '0',
  `verified_by` varchar(150) DEFAULT NULL,
  `verified_at` timestamp NULL DEFAULT NULL,
  `status` varchar(60) DEFAULT 'Unverified',
  `history_json` longtext,
  `created_by` int DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `major_deficiencies` text,
  `contributor_credit` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=21 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `role_permissions`
--

DROP TABLE IF EXISTS `role_permissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `role_permissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` int NOT NULL,
  `permission_id` int NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_role_permission` (`role_id`,`permission_id`),
  KEY `permission_id` (`permission_id`),
  CONSTRAINT `role_permissions_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  CONSTRAINT `role_permissions_ibfk_2` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=36 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `roles`
--

DROP TABLE IF EXISTS `roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_name` varchar(100) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `role_name` (`role_name`)
) ENGINE=InnoDB AUTO_INCREMENT=1224 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `submission_stage_actions`
--

DROP TABLE IF EXISTS `submission_stage_actions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `submission_stage_actions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `submission_id` int NOT NULL,
  `stage_id` int NOT NULL,
  `assignment_id` int DEFAULT NULL,
  `actor_user_id` int NOT NULL,
  `action` varchar(100) NOT NULL,
  `previous_status` varchar(50) DEFAULT NULL,
  `new_status` varchar(50) DEFAULT NULL,
  `comments` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_action_submission` (`submission_id`),
  KEY `idx_action_stage` (`stage_id`),
  KEY `fk_ssact_assignment` (`assignment_id`),
  KEY `fk_ssact_actor` (`actor_user_id`),
  CONSTRAINT `fk_ssact_actor` FOREIGN KEY (`actor_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_ssact_assignment` FOREIGN KEY (`assignment_id`) REFERENCES `submission_stage_assignments` (`id`),
  CONSTRAINT `fk_ssact_stage` FOREIGN KEY (`stage_id`) REFERENCES `workflow_stage_definitions` (`id`),
  CONSTRAINT `fk_ssact_submission` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `submission_stage_assignments`
--

DROP TABLE IF EXISTS `submission_stage_assignments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `submission_stage_assignments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `submission_id` int NOT NULL,
  `stage_id` int NOT NULL,
  `assigned_user_id` int NOT NULL,
  `assigned_by` int DEFAULT NULL,
  `assignment_status` varchar(50) DEFAULT 'Assigned',
  `assigned_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `completed_at` timestamp NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_submission_stage_user` (`submission_id`,`stage_id`,`assigned_user_id`),
  KEY `idx_assignment_user` (`assigned_user_id`),
  KEY `fk_ssa_stage` (`stage_id`),
  KEY `fk_ssa_assigned_by` (`assigned_by`),
  CONSTRAINT `fk_ssa_assigned_by` FOREIGN KEY (`assigned_by`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_ssa_assigned_user` FOREIGN KEY (`assigned_user_id`) REFERENCES `users` (`id`),
  CONSTRAINT `fk_ssa_stage` FOREIGN KEY (`stage_id`) REFERENCES `workflow_stage_definitions` (`id`),
  CONSTRAINT `fk_ssa_submission` FOREIGN KEY (`submission_id`) REFERENCES `submissions` (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `submissions`
--

DROP TABLE IF EXISTS `submissions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `submissions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `article_id` int NOT NULL,
  `submitted_by` varchar(150) DEFAULT NULL,
  `submitted_by_email` varchar(255) DEFAULT NULL,
  `status` varchar(50) DEFAULT 'Submitted',
  `reviewer_comments` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `bulletin_id` int DEFAULT NULL,
  `current_stage` varchar(100) DEFAULT 'Submitted',
  `version_number` int DEFAULT '1',
  PRIMARY KEY (`id`),
  KEY `fk_submission_article` (`article_id`),
  CONSTRAINT `fk_submission_article` FOREIGN KEY (`article_id`) REFERENCES `articles` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `system_settings`
--

DROP TABLE IF EXISTS `system_settings`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `system_settings` (
  `setting_key` varchar(100) NOT NULL,
  `setting_value` text,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `test_connection`
--

DROP TABLE IF EXISTS `test_connection`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `test_connection` (
  `id` int NOT NULL AUTO_INCREMENT,
  `message` varchar(100) DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_departments`
--

DROP TABLE IF EXISTS `user_departments`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_departments` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `department_name` varchar(150) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_user_department` (`user_id`,`department_name`),
  KEY `idx_user_departments_user` (`user_id`),
  KEY `idx_user_departments_name` (`department_name`)
) ENGINE=InnoDB AUTO_INCREMENT=97 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `user_roles`
--

DROP TABLE IF EXISTS `user_roles`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user_roles` (
  `id` bigint unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `role_name` varchar(100) NOT NULL,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_user_role` (`user_id`,`role_name`),
  KEY `idx_user_roles_user` (`user_id`),
  KEY `idx_user_roles_role` (`role_name`)
) ENGINE=InnoDB AUTO_INCREMENT=336 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `users`
--

DROP TABLE IF EXISTS `users`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `username` varchar(100) NOT NULL,
  `full_name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `department` varchar(1000) NOT NULL DEFAULT 'General',
  `role` varchar(100) NOT NULL,
  `status` enum('Active','Inactive') DEFAULT 'Active',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB AUTO_INCREMENT=73 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Table structure for table `workflow_stage_definitions`
--

DROP TABLE IF EXISTS `workflow_stage_definitions`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `workflow_stage_definitions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `stage_key` varchar(100) NOT NULL,
  `stage_name` varchar(150) NOT NULL,
  `required_role` varchar(100) NOT NULL,
  `stage_order` int NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_stage_key` (`stage_key`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
/*!40101 SET character_set_client = @saved_cs_client */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-12-09 16:28:22
