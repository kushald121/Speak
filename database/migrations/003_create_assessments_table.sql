
-- Migration to create the assessments table
CREATE TABLE assessments (
    id SERIAL PRIMARY KEY,
    user_pseudo_id VARCHAR(255) NOT NULL REFERENCES users(pseudo_id),
    phq9_score INTEGER NOT NULL,
    gad7_score INTEGER NOT NULL,
    combined_score INTEGER NOT NULL,
    risk_level VARCHAR(50) NOT NULL, -- 'low', 'medium', 'high', 'crisis'
    phq9_answers JSONB NOT NULL,
    gad7_answers JSONB NOT NULL,
    free_text TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Optional: Add an index on user_pseudo_id for faster lookups
CREATE INDEX idx_assessments_user_pseudo_id ON assessments(user_pseudo_id);
