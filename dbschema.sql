CREATE TABLE institutions (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    domain VARCHAR(255) NOT NULL UNIQUE
);

-- Table to store pre-approved credentials for MVP
CREATE TABLE institution_credentials (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    institution_id INT NOT NULL,
    FOREIGN KEY (institution_id) REFERENCES institutions(id)
);

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    pseudo_id VARCHAR(255) NOT NULL UNIQUE,
    hashed_email VARCHAR(255) NOT NULL, -- To store a hashed version of the original email for potential recovery, while detaching the original
    institution_id INT NOT NULL,
    FOREIGN KEY (institution_id) REFERENCES institutions(id)
);
