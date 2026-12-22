-- CinePremium Nepal — MySQL schema
-- Usage: mysql -u root -p < database/schema.sql

CREATE DATABASE IF NOT EXISTS cinepremium
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cinepremium;

CREATE TABLE IF NOT EXISTS movies (
  id VARCHAR(64) PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  genre VARCHAR(255),
  rating DECIMAL(3,1),
  duration INT,
  language VARCHAR(255),
  image TEXT,
  backdrop TEXT,
  description TEXT,
  gradient VARCHAR(255),
  trailer VARCHAR(64)
);

CREATE TABLE IF NOT EXISTS tickets (
  ticket_id VARCHAR(128) PRIMARY KEY,
  movie_id VARCHAR(64),
  movie_title VARCHAR(255),
  hall VARCHAR(128),
  slot VARCHAR(128),
  seats LONGTEXT,
  total_price DECIMAL(10,2),
  payment_method VARCHAR(64),
  user_email VARCHAR(255),
  user_name VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_tickets_user_email (user_email),
  INDEX idx_tickets_show (hall, movie_id, slot)
);

CREATE TABLE IF NOT EXISTS occupied_seats (
  `key` VARCHAR(255) PRIMARY KEY,
  seats LONGTEXT
);

CREATE TABLE IF NOT EXISTS users (
  email VARCHAR(255) PRIMARY KEY,
  name VARCHAR(255),
  password VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
