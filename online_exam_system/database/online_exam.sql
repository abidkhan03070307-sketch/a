-- ====================================================================
-- ENTERPRISE ONLINE EXAMINATION MANAGEMENT SYSTEM DATABASE
-- Compatibility: MySQL 5.7+ / MariaDB 10.3+ (Fully supported on XAMPP)
-- ====================================================================

CREATE DATABASE IF NOT EXISTS `online_exam_db` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `online_exam_db`;

-- 1. Table: `admins`
CREATE TABLE IF NOT EXISTS `admins` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `remember_token` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Table: `classes`
CREATE TABLE IF NOT EXISTS `classes` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `class_name` VARCHAR(100) NOT NULL UNIQUE,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Table: `departments`
CREATE TABLE IF NOT EXISTS `departments` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `dept_name` VARCHAR(150) NOT NULL UNIQUE,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Table: `subjects`
CREATE TABLE IF NOT EXISTS `subjects` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `subject_code` VARCHAR(50) NOT NULL UNIQUE,
  `subject_title` VARCHAR(150) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Table: `students`
CREATE TABLE IF NOT EXISTS `students` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `reg_number` VARCHAR(50) NOT NULL UNIQUE,
  `name` VARCHAR(150) NOT NULL,
  `father_name` VARCHAR(150) NOT NULL,
  `cnic` VARCHAR(20) NOT NULL UNIQUE,
  `email` VARCHAR(150) NOT NULL UNIQUE,
  `phone` VARCHAR(25) NOT NULL,
  `gender` ENUM('Male', 'Female', 'Other') NOT NULL,
  `class` VARCHAR(50) NOT NULL,
  `department` VARCHAR(100) NOT NULL,
  `address` TEXT NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `profile_image` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('Active', 'Inactive') NOT NULL DEFAULT 'Active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Table: `exams`
CREATE TABLE IF NOT EXISTS `exams` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `subject` VARCHAR(150) NOT NULL,
  `description` TEXT NOT NULL,
  `exam_date` DATE NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `duration` INT(11) NOT NULL COMMENT 'duration in minutes',
  `total_marks` DOUBLE NOT NULL,
  `passing_marks` DOUBLE NOT NULL,
  `negative_marking` DOUBLE NOT NULL DEFAULT 0.0,
  `status` ENUM('Draft', 'Published', 'Archived') NOT NULL DEFAULT 'Draft',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 7. Table: `questions`
CREATE TABLE IF NOT EXISTS `questions` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `exam_id` INT(11) NOT NULL,
  `type` ENUM('MCQ', 'TF', 'SHORT', 'LONG') NOT NULL,
  `question_text` TEXT NOT NULL,
  `option_a` TEXT DEFAULT NULL,
  `option_b` TEXT DEFAULT NULL,
  `option_c` TEXT DEFAULT NULL,
  `option_d` TEXT DEFAULT NULL,
  `correct_answer` TEXT NOT NULL,
  `marks` DOUBLE NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_questions_exam` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 8. Table: `exam_attempts`
CREATE TABLE IF NOT EXISTS `exam_attempts` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `student_id` INT(11) NOT NULL,
  `exam_id` INT(11) NOT NULL,
  `start_time` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `end_time` TIMESTAMP NULL DEFAULT NULL,
  `warnings_count` INT(11) NOT NULL DEFAULT 0,
  `tab_switches` INT(11) NOT NULL DEFAULT 0,
  `status` ENUM('in_progress', 'submitted') NOT NULL DEFAULT 'in_progress',
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_attempts_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_attempts_exam` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 9. Table: `answers`
CREATE TABLE IF NOT EXISTS `answers` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `attempt_id` INT(11) NOT NULL,
  `question_id` INT(11) NOT NULL,
  `answer_text` TEXT NOT NULL,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_answers_attempt` FOREIGN KEY (`attempt_id`) REFERENCES `exam_attempts` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_answers_question` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 10. Table: `results`
CREATE TABLE IF NOT EXISTS `results` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `student_id` INT(11) NOT NULL,
  `exam_id` INT(11) NOT NULL,
  `attempt_id` INT(11) NOT NULL,
  `obtained_marks` DOUBLE NOT NULL,
  `total_marks` DOUBLE NOT NULL,
  `percentage` DOUBLE NOT NULL,
  `grade` VARCHAR(10) NOT NULL,
  `status` ENUM('Pass', 'Fail') NOT NULL,
  `evaluated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  CONSTRAINT `fk_results_student` FOREIGN KEY (`student_id`) REFERENCES `students` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_results_exam` FOREIGN KEY (`exam_id`) REFERENCES `exams` (`id`) ON DELETE CASCADE,
  CONSTRAINT `fk_results_attempt` FOREIGN KEY (`attempt_id`) REFERENCES `exam_attempts` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 11. Table: `notifications`
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `title` VARCHAR(255) NOT NULL,
  `message` TEXT NOT NULL,
  `type` VARCHAR(50) NOT NULL,
  `user_id` INT(11) DEFAULT NULL,
  `is_read` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 12. Table: `password_resets`
CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(150) NOT NULL,
  `token` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 13. Table: `activity_logs`
CREATE TABLE IF NOT EXISTS `activity_logs` (
  `id` INT(11) NOT NULL AUTO_INCREMENT,
  `user_id` INT(11) NOT NULL,
  `username` VARCHAR(150) NOT NULL,
  `user_role` ENUM('Admin', 'Student') NOT NULL,
  `action` VARCHAR(255) NOT NULL,
  `details` TEXT NOT NULL,
  `timestamp` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ====================================================================
-- SEED INITIAL ADMINISTRATOR ACCOUNT (credentials: admin@exam.com / admin123)
-- ====================================================================
INSERT INTO `admins` (`name`, `email`, `password`, `status`) VALUES
('Administrator', 'admin@exam.com', '$2y$10$XRE9gY5B.Wq1dOQ/t2E8W.ZWeqLqT3.u4oTzW798P6q7E.mREq.S6', 'Active')
ON DUPLICATE KEY UPDATE `name`=`name`;

-- SEED MOCK metadata
INSERT INTO `classes` (`class_name`) VALUES ('BSCS-8'), ('BSCS-6'), ('MCS-2'), ('Ph.D. CS');
INSERT INTO `departments` (`dept_name`) VALUES ('Computer Science'), ('Software Engineering'), ('Information Technology');
INSERT INTO `subjects` (`subject_code`, `subject_title`) VALUES ('CS-101', 'Artificial Intelligence'), ('CS-202', 'Computer Networks');
