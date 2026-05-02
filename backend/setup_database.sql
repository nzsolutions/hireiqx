-- File: setup_database.sql
-- ================================================================================
-- Run this in MySQL Workbench or command line

CREATE DATABASE IF NOT EXISTS resume_builder;
USE resume_builder;

CREATE TABLE IF NOT EXISTS templates (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    thumbnail TEXT,
    canvas_width INT DEFAULT 794,
    canvas_height INT DEFAULT 1123,
    background_color VARCHAR(20) DEFAULT '#ffffff',
    background_image TEXT,
    elements JSON NOT NULL,
    placeholders JSON,
    layout_type VARCHAR(50) DEFAULT 'custom',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS filled_resumes (
    id VARCHAR(36) PRIMARY KEY,
    template_id VARCHAR(36) NOT NULL,
    name VARCHAR(200) NOT NULL,
    final_elements JSON NOT NULL,
    extracted_data JSON,
    thumbnail TEXT,
    download_count INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS extraction_cache (
    id VARCHAR(36) PRIMARY KEY,
    file_hash VARCHAR(64) UNIQUE NOT NULL,
    extracted_data JSON NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_templates_created ON templates(created_at DESC);
CREATE INDEX idx_filled_templates ON filled_resumes(template_id);
CREATE INDEX idx_cache_hash ON extraction_cache(file_hash);