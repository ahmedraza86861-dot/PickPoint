CREATE TABLE IF NOT EXISTS drivers (
    id                   UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id              UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    cnic_number          VARCHAR(20) NOT NULL,
    license_number       VARCHAR(30) NOT NULL,
    vehicle_type         VARCHAR(20) NOT NULL,
    vehicle_model        VARCHAR(60),
    vehicle_year         INT,
    vehicle_registration VARCHAR(20),
    vehicle_color        VARCHAR(30),
    documents            JSONB,
    is_approved          BOOLEAN DEFAULT FALSE,
    is_online            BOOLEAN DEFAULT FALSE,
    current_lat          DOUBLE PRECISION,
    current_lng          DOUBLE PRECISION,
    rating_avg           NUMERIC(3,2) DEFAULT 5.00,
    total_rides          INT DEFAULT 0,
    wallet_balance       NUMERIC(10,2) DEFAULT 0,
    bank_details         JSONB,
    created_at           TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_drivers_user ON drivers(user_id);
CREATE INDEX IF NOT EXISTS idx_drivers_online ON drivers(is_online);
