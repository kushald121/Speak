
-- Migration to create the counselor_availability table
CREATE TABLE counselor_availability (
    id SERIAL PRIMARY KEY,
    counselor_id INTEGER NOT NULL REFERENCES counselors(id),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    is_booked BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add an index for faster lookups on counselor_id
CREATE INDEX idx_counselor_availability_counselor_id ON counselor_availability(counselor_id);
