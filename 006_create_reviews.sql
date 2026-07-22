CREATE TABLE IF NOT EXISTS reviews (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ride_id        UUID REFERENCES rides(id),
    from_user_id   UUID REFERENCES users(id),
    to_user_id     UUID REFERENCES users(id),
    rating         SMALLINT CHECK (rating BETWEEN 1 AND 5),
    comment        TEXT,
    created_at     TIMESTAMPTZ DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_reviews_ride ON reviews(ride_id);
CREATE INDEX IF NOT EXISTS idx_reviews_to_user ON reviews(to_user_id);
