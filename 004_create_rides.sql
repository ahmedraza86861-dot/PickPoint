CREATE TABLE IF NOT EXISTS rides (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    passenger_id      UUID REFERENCES users(id),
    driver_id         UUID REFERENCES drivers(id),
    pickup_lat        DOUBLE PRECISION NOT NULL,
    pickup_lng        DOUBLE PRECISION NOT NULL,
    pickup_address    TEXT,
    dropoff_lat       DOUBLE PRECISION NOT NULL,
    dropoff_lng       DOUBLE PRECISION NOT NULL,
    dropoff_address   TEXT,
    vehicle_type      VARCHAR(20) NOT NULL,
    fare_estimate     NUMERIC(10,2),
    fare_final        NUMERIC(10,2),
    distance_km       NUMERIC(6,2),
    duration_min      INT,
    status            VARCHAR(20) DEFAULT 'requested',
    scheduled_time    TIMESTAMPTZ,
    accepted_at       TIMESTAMPTZ,
    started_at        TIMESTAMPTZ,
    completed_at      TIMESTAMPTZ,
    cancelled_by      VARCHAR(20),
    cancel_reason     TEXT,
    payment_method    VARCHAR(20),
    payment_status    VARCHAR(20) DEFAULT 'pending',
    created_at        TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_rides_passenger ON rides(passenger_id);
CREATE INDEX IF NOT EXISTS idx_rides_driver ON rides(driver_id);
CREATE INDEX IF NOT EXISTS idx_rides_status ON rides(status);
