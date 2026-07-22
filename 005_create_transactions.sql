CREATE TABLE IF NOT EXISTS transactions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID REFERENCES users(id),
    ride_id       UUID REFERENCES rides(id),
    amount        NUMERIC(10,2) NOT NULL,
    type          VARCHAR(10) NOT NULL,
    method        VARCHAR(20) NOT NULL,
    status        VARCHAR(20) DEFAULT 'pending',
    reference_id  VARCHAR(100),
    description   TEXT,
    created_at    TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_ride ON transactions(ride_id);
