-- Create database
CREATE DATABASE IF NOT EXISTS resume_maker;
USE resume_maker;

-- Templates table
CREATE TABLE IF NOT EXISTS templates (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    canvas_width INT DEFAULT 800,
    canvas_height INT DEFAULT 1100,
    background_color VARCHAR(20) DEFAULT '#FFFFFF',
    background_image VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Canvas elements table
CREATE TABLE IF NOT EXISTS canvas_elements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    template_id INT NOT NULL,
    element_type VARCHAR(20) NOT NULL,
    keyword VARCHAR(50),
    position_x INT NOT NULL DEFAULT 0,
    position_y INT NOT NULL DEFAULT 0,
    width INT,
    height INT,
    rotation INT DEFAULT 0,
    z_index INT DEFAULT 0,
    content TEXT,
    font_family VARCHAR(100),
    font_size INT,
    font_weight VARCHAR(50),
    font_color VARCHAR(20),
    background_color VARCHAR(20),
    border_color VARCHAR(20),
    border_width INT DEFAULT 0,
    border_radius INT DEFAULT 0,
    opacity DECIMAL(3,2) DEFAULT 1.0,
    shape_type VARCHAR(20),
    drawing_data TEXT,
    image_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE
);

-- Parsed resumes table
CREATE TABLE IF NOT EXISTS parsed_resumes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_session_id VARCHAR(100),
    original_filename VARCHAR(255),
    extracted_data JSON,
    confidence_scores JSON,
    status VARCHAR(50) DEFAULT 'pending',
    error_message TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Generated resumes table
CREATE TABLE IF NOT EXISTS generated_resumes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    template_id INT NOT NULL,
    parsed_resume_id INT NOT NULL,
    element_data JSON,
    pdf_url VARCHAR(500),
    html_url VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample template
INSERT INTO templates (name, description, canvas_width, canvas_height) VALUES 
('Blank Canvas', 'Start with an empty canvas', 800, 1100);