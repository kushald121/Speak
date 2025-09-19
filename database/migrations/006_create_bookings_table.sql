
-- Migration to create the bookings table
CREATE TABLE bookings (
    id SERIAL PRIMARY KEY,
    user_pseudo_id VARCHAR(255) NOT NULL REFERENCES users(pseudo_id),
    counselor_id INTEGER NOT NULL REFERENCES counselors(id),
    availability_id INTEGER NOT NULL REFERENCES counselor_availability(id),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'confirmed', -- e.g., 'confirmed', 'cancelled'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes for faster lookups
CREATE INDEX idx_bookings_user_pseudo_id ON bookings(user_pseudo_id);
CREATE INDEX idx_bookings_counselor_id ON bookings(counselor_id);
