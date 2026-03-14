-- MySQL Initialization Script
-- Wealth Calculator Database Schema
-- This script runs automatically when the MySQL Docker container is first created

-- Node.js Backend Tables
CREATE TABLE IF NOT EXISTS calculation_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(64),
    calc_type ENUM('sip', 'topup') NOT NULL,
    monthly_sip DECIMAL(12, 2),
    annual_rate DECIMAL(5, 2),
    years INT,
    topup_rate DECIMAL(5, 2) DEFAULT NULL,
    corpus DECIMAL(15, 2),
    invested DECIMAL(15, 2),
    returns_amount DECIMAL(15, 2),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_session (session_id),
    INDEX idx_type (calc_type),
    INDEX idx_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS calculator_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    setting_key VARCHAR(50) UNIQUE NOT NULL,
    setting_value TEXT,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert default settings
INSERT INTO calculator_settings (setting_key, setting_value) VALUES
  ('default_sip', '10000'),
  ('default_rate', '12'),
  ('default_years', '20'),
  ('min_sip', '500'),
  ('max_sip', '500000'),
  ('min_rate', '1'),
  ('max_rate', '30'),
  ('min_years', '1'),
  ('max_years', '50')
ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value);
