
-- Migration to create the counselors table
CREATE TABLE counselors (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    specializations TEXT[] NOT NULL, -- Array of strings like ['depression', 'anxiety']
    language_preferences TEXT[] NOT NULL, -- Array of strings like ['English', 'Spanish']
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
