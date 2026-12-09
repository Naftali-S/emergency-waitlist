-- Lab 12: emergency_waitlist

DROP DATABASE IF EXISTS emergency_waitlist;
CREATE DATABASE emergency_waitlist;
USE emergency_waitlist;

CREATE TABLE PATIENTS (
	patient_id	INT AUTO_INCREMENT PRIMARY KEY,
    health_card_number	VARCHAR(12) NULL UNIQUE,
    first_name	VARCHAR(100) NOT NULL,
    last_name	VARCHAR(100) NOT NULL,
    date_of_birth	DATE NOT NULL,
    gender	VARCHAR(50) NULL
);

CREATE TABLE PRIORITIES (
	priority_id	INT AUTO_INCREMENT PRIMARY KEY,
    level	TINYINT NOT NULL UNIQUE,
    name	VARCHAR(50) NOT NULL,
    approximate_time	INT NOT NULL,
    CHECK (LEVEL BETWEEN 1 AND 5)
);

CREATE TABLE ROOMS (
	room_id	INT AUTO_INCREMENT PRIMARY KEY,
    room_name VARCHAR(50) NOT NULL UNIQUE,
    room_type ENUM('resuscitation', 'trauma', 'exam') NOT NULL,
    is_in_service BOOL NOT NULL DEFAULT TRUE
);

CREATE TABLE STAFF (
	staff_id INT AUTO_INCREMENT PRIMARY KEY,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('doctor', 'triage_nurse', 'admin') NOT NULL,
    username VARCHAR(50) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE VISITS (
	visit_id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT NOT NULL,
    code CHAR(3) NOT NULL UNIQUE,
    chief_complaint VARCHAR(255) NOT NULL,
    arrival_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status ENUM('waiting', 'admitted', 'in_treatment', 'discharged', 'transferred',
    'left_without_being_seen') NOT NULL DEFAULT 'waiting',
    room_id INT NULL,
    doctor_id INT NULL,
    treatment_start DATETIME NULL,
    discharge_time DATETIME NULL,
    FOREIGN KEY (patient_id) REFERENCES PATIENTS(patient_id) ,
    FOREIGN KEY (room_id) REFERENCES ROOMS(room_id) ,
    FOREIGN KEY (doctor_id) REFERENCES STAFF(staff_id) 
);

CREATE TABLE TRIAGE_ASSESSMENTS (
	assessment_id INT AUTO_INCREMENT PRIMARY KEY, 
    visit_id INT NOT NULL,
    priority_id INT NOT NULL,
    nurse_id INT NOT NULL,
    assessed_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    notes VARCHAR(500) NULL,
    FOREIGN KEY (visit_id) REFERENCES VISITS(visit_id) ,
    FOREIGN KEY (priority_id) REFERENCES PRIORITIES(priority_id) ,
    FOREIGN KEY (nurse_id) REFERENCES STAFF(staff_id) 
);

CREATE TABLE AUDIT_LOG (
	log_id INT AUTO_INCREMENT PRIMARY KEY,
    staff_id INT NOT NULL,
    visit_id INT NULL,
    action VARCHAR(50) NOT NULL,
    details VARCHAR(500) NULL,
    logged_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (staff_id) REFERENCES STAFF(staff_id)  ,
    FOREIGN KEY (visit_id) REFERENCES VISITS(visit_id) 
);

-- Lab 12: sample data for emergency_waitlist
INSERT INTO PRIORITIES (level, name, approximate_time) VALUES
    (1, 'Resuscitation', 0),
    (2, 'Emergent', 15),
    (3, 'Urgent', 30),
    (4, 'Less Urgent', 60),
    (5, 'Non-Urgent', 120);

INSERT INTO ROOMS (room_name, room_type, is_in_service) VALUES
    ('Resus 1', 'resuscitation', TRUE),
    ('Trauma 1', 'trauma', TRUE),
    ('Exam 1', 'exam', TRUE),
    ('Exam 2', 'exam', TRUE),
    ('Exam 3', 'exam', FALSE);

INSERT INTO STAFF (first_name, last_name, role, username, password_hash) VALUES
    ('Sarah', 'Chen', 'doctor', 'schen', 'placeholder-hash'),
    ('Omar', 'Haddad', 'doctor', 'ohaddad', 'placeholder-hash'),
    ('Julie', 'Tremblay', 'triage_nurse', 'jtremblay', 'placeholder-hash'),
    ('Admin', 'User', 'admin', 'admin', 'placeholder-hash');

INSERT INTO PATIENTS (health_card_number, first_name, last_name, date_of_birth, gender) VALUES
    ('1234567890AB', 'John', 'Doe', '1980-01-01', 'Male'),
    ('2345678901BC', 'Jane', 'Smith', '1990-02-02', 'Female'),
    ('3456789012CD', 'Bob', 'Brown', '1975-03-03', 'Male'),
    (NULL, 'Amira', 'Khan', '2001-07-15', NULL),
    ('4567890123DE', 'Luc', 'Gagnon', '1958-11-30', 'Male');

INSERT INTO VISITS (patient_id, code, chief_complaint, arrival_time, status, room_id, doctor_id, treatment_start) VALUES
    (1, 'ABC', 'Chest pain', '2026-12-04 08:00:00', 'in_treatment', 2, 1, '2026-12-04 08:10:00'),
    (2, 'KQZ', 'Persistent cough', '2026-12-04 08:20:00', 'waiting', NULL, NULL, NULL),
    (3, 'MPT', 'High fever', '2026-12-04 08:35:00', 'waiting', NULL, NULL, NULL),
    (4, 'RWX', 'Sprained ankle', '2026-12-04 08:50:00', 'waiting', NULL, NULL, NULL),
    (5, 'HFD', 'Shortness of breath', '2026-12-04 09:05:00', 'waiting', NULL, NULL, NULL);

INSERT INTO TRIAGE_ASSESSMENTS (visit_id, priority_id, nurse_id, assessed_at, notes) VALUES
    (1, 2, 3, '2026-12-04 08:02:00', 'Possible cardiac event'),
    (2, 5, 3, '2026-12-04 08:22:00', NULL),
    (3, 3, 3, '2026-12-04 08:37:00', 'Temp 39.4'),
    (4, 4, 3, '2026-12-04 08:52:00', NULL),
    (5, 3, 3, '2026-12-04 09:07:00', NULL),
    (5, 2, 3, '2026-12-04 09:30:00', 'Re-triage: oxygen saturation dropping');