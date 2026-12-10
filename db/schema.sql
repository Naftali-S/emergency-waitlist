-- emergency_waitlist: database for the Hospital Triage App (Assignment 3)
DROP DATABASE IF EXISTS emergency_waitlist;
CREATE DATABASE emergency_waitlist;
USE emergency_waitlist;
CREATE TABLE PRIORITIES (
    priority_id INT AUTO_INCREMENT PRIMARY KEY,
    level TINYINT NOT NULL UNIQUE,
    name VARCHAR(50) NOT NULL,
    approximate_time INT NOT NULL,
    CHECK (
        LEVEL BETWEEN 1 AND 5
    )
);
CREATE TABLE PATIENTS (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    code CHAR(3) NOT NULL UNIQUE,
    chief_complaint VARCHAR(255) NOT NULL,
    priority_id INT NOT NULL,
    arrival_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('waiting', 'treated') NOT NULL DEFAULT 'waiting',
    FOREIGN KEY (priority_id) REFERENCES PRIORITIES(priority_id)
);
-- Lab 12: sample data for emergency_waitlist
INSERT INTO PRIORITIES (level, name, approximate_time)
VALUES (1, 'Resuscitation', 0),
    (2, 'Emergent', 15),
    (3, 'Urgent', 30),
    (4, 'Less Urgent', 60),
    (5, 'Non-Urgent', 120);