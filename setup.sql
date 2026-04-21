-- Run this script in MySQL before starting the app
-- mysql -u root -p < setup.sql

CREATE DATABASE IF NOT EXISTS leaderboard_system CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE leaderboard_system;

CREATE TABLE IF NOT EXISTS boards (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  name         VARCHAR(150) NOT NULL,
  description  VARCHAR(300) DEFAULT '',
  metric_label VARCHAR(80)  DEFAULT 'Score',
  created_at   TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS entries (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  board_id   INT NOT NULL,
  name       VARCHAR(100) NOT NULL,
  metric     DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (board_id) REFERENCES boards(id) ON DELETE CASCADE
);

