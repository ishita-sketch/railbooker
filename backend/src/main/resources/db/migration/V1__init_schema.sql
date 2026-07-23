-- ============================================================
-- Initial schema for train booking system
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           VARCHAR(150) NOT NULL,
    password_hash   VARCHAR(255) NOT NULL,
    full_name       VARCHAR(100) NOT NULL,
    phone           VARCHAR(15) NOT NULL,
    role            VARCHAR(20) NOT NULL DEFAULT 'USER',
    enabled         BOOLEAN NOT NULL DEFAULT TRUE,
    email_verified  BOOLEAN NOT NULL DEFAULT FALSE,
    age             INTEGER,
    gender          VARCHAR(10),
    created_at      TIMESTAMP NOT NULL DEFAULT now(),
    updated_at      TIMESTAMP NOT NULL DEFAULT now(),
    version         BIGINT NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX idx_users_email ON users(email);
CREATE UNIQUE INDEX idx_users_phone ON users(phone);

CREATE TABLE stations (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    code        VARCHAR(10) NOT NULL,
    name        VARCHAR(150) NOT NULL,
    city        VARCHAR(100) NOT NULL,
    state       VARCHAR(100) NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT now(),
    updated_at  TIMESTAMP NOT NULL DEFAULT now(),
    version     BIGINT NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX idx_stations_code ON stations(code);
CREATE INDEX idx_stations_city ON stations(city);

CREATE TABLE trains (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    train_number            VARCHAR(10) NOT NULL,
    name                    VARCHAR(150) NOT NULL,
    source_station_id       UUID NOT NULL REFERENCES stations(id),
    destination_station_id  UUID NOT NULL REFERENCES stations(id),
    train_type              VARCHAR(40),
    total_distance_km       INTEGER NOT NULL,
    base_fare_per_km        NUMERIC(10,2) NOT NULL,
    active                  BOOLEAN NOT NULL DEFAULT TRUE,
    runs_on_days            VARCHAR(60) NOT NULL,
    created_at              TIMESTAMP NOT NULL DEFAULT now(),
    updated_at              TIMESTAMP NOT NULL DEFAULT now(),
    version                 BIGINT NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX idx_trains_number ON trains(train_number);
CREATE INDEX idx_trains_source_dest ON trains(source_station_id, destination_station_id);

CREATE TABLE train_routes (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    train_id                UUID NOT NULL REFERENCES trains(id) ON DELETE CASCADE,
    station_id              UUID NOT NULL REFERENCES stations(id),
    sequence_order          INTEGER NOT NULL,
    arrival_time            TIME,
    departure_time          TIME,
    distance_from_source_km INTEGER NOT NULL,
    day_offset              INTEGER NOT NULL DEFAULT 0,
    created_at              TIMESTAMP NOT NULL DEFAULT now(),
    updated_at              TIMESTAMP NOT NULL DEFAULT now(),
    version                 BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_route_train ON train_routes(train_id);
CREATE INDEX idx_route_station ON train_routes(station_id);
CREATE INDEX idx_route_train_seq ON train_routes(train_id, sequence_order);

CREATE TABLE coaches (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    train_id        UUID NOT NULL REFERENCES trains(id) ON DELETE CASCADE,
    coach_number    VARCHAR(10) NOT NULL,
    coach_type      VARCHAR(20) NOT NULL,
    total_seats     INTEGER NOT NULL,
    fare_multiplier NUMERIC(6,2) NOT NULL,
    created_at      TIMESTAMP NOT NULL DEFAULT now(),
    updated_at      TIMESTAMP NOT NULL DEFAULT now(),
    version         BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_coach_train ON coaches(train_id);

CREATE TABLE seats (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    coach_id    UUID NOT NULL REFERENCES coaches(id) ON DELETE CASCADE,
    seat_number INTEGER NOT NULL,
    berth_type  VARCHAR(20) NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT now(),
    updated_at  TIMESTAMP NOT NULL DEFAULT now(),
    version     BIGINT NOT NULL DEFAULT 0,
    CONSTRAINT uq_coach_seat_number UNIQUE (coach_id, seat_number)
);
CREATE INDEX idx_seat_coach ON seats(coach_id);

CREATE TABLE train_schedules (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    train_id            UUID NOT NULL REFERENCES trains(id) ON DELETE CASCADE,
    journey_date        DATE NOT NULL,
    status              VARCHAR(20) NOT NULL DEFAULT 'SCHEDULED',
    last_station_id     UUID REFERENCES stations(id),
    delay_minutes       INTEGER NOT NULL DEFAULT 0,
    last_known_lat      DOUBLE PRECISION NOT NULL DEFAULT 0,
    last_known_lng      DOUBLE PRECISION NOT NULL DEFAULT 0,
    created_at          TIMESTAMP NOT NULL DEFAULT now(),
    updated_at          TIMESTAMP NOT NULL DEFAULT now(),
    version             BIGINT NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX idx_schedule_train_date ON train_schedules(train_id, journey_date);

CREATE TABLE bookings (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    pnr                     VARCHAR(12) NOT NULL,
    user_id                 UUID NOT NULL REFERENCES users(id),
    train_id                UUID NOT NULL REFERENCES trains(id),
    journey_date            DATE NOT NULL,
    source_station_id       UUID NOT NULL REFERENCES stations(id),
    destination_station_id  UUID NOT NULL REFERENCES stations(id),
    status                  VARCHAR(25) NOT NULL,
    quota_type              VARCHAR(20) NOT NULL DEFAULT 'GENERAL',
    total_fare              NUMERIC(10,2) NOT NULL,
    idempotency_key         VARCHAR(100) NOT NULL,
    cancelled_at            TIMESTAMP,
    cancellation_reason     VARCHAR(255),
    created_at              TIMESTAMP NOT NULL DEFAULT now(),
    updated_at              TIMESTAMP NOT NULL DEFAULT now(),
    version                 BIGINT NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX idx_booking_pnr ON bookings(pnr);
CREATE UNIQUE INDEX idx_booking_idempotency ON bookings(idempotency_key);
CREATE INDEX idx_booking_user ON bookings(user_id);
CREATE INDEX idx_booking_train_date ON bookings(train_id, journey_date);
CREATE INDEX idx_booking_status ON bookings(status);

CREATE TABLE passengers (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id      UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    age             INTEGER NOT NULL,
    gender          VARCHAR(10) NOT NULL,
    seat_id         UUID REFERENCES seats(id),
    status          VARCHAR(20) NOT NULL,
    queue_position  INTEGER,
    created_at      TIMESTAMP NOT NULL DEFAULT now(),
    updated_at      TIMESTAMP NOT NULL DEFAULT now(),
    version         BIGINT NOT NULL DEFAULT 0
);
CREATE INDEX idx_passenger_booking ON passengers(booking_id);
CREATE INDEX idx_passenger_seat ON passengers(seat_id);

CREATE TABLE payments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id              UUID NOT NULL REFERENCES bookings(id),
    razorpay_order_id       VARCHAR(100),
    razorpay_payment_id     VARCHAR(100),
    razorpay_signature      VARCHAR(255),
    amount                  NUMERIC(10,2) NOT NULL,
    status                  VARCHAR(25) NOT NULL,
    idempotency_key         VARCHAR(100) NOT NULL,
    retry_count             INTEGER NOT NULL DEFAULT 0,
    refund_amount           NUMERIC(10,2),
    refund_id               VARCHAR(100),
    failure_reason          VARCHAR(500),
    created_at              TIMESTAMP NOT NULL DEFAULT now(),
    updated_at              TIMESTAMP NOT NULL DEFAULT now(),
    version                 BIGINT NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX idx_payment_order ON payments(razorpay_order_id);
CREATE UNIQUE INDEX idx_payment_idempotency ON payments(idempotency_key);
CREATE INDEX idx_payment_booking ON payments(booking_id);

CREATE TABLE tatkal_queue_entries (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID NOT NULL REFERENCES users(id),
    train_id                UUID NOT NULL REFERENCES trains(id),
    journey_date            DATE NOT NULL,
    status                  VARCHAR(20) NOT NULL DEFAULT 'QUEUED',
    request_payload_json    TEXT NOT NULL,
    idempotency_key         VARCHAR(100) NOT NULL,
    resulting_booking_id    VARCHAR(100),
    failure_reason          VARCHAR(500),
    attempt_count           INTEGER NOT NULL DEFAULT 0,
    created_at              TIMESTAMP NOT NULL DEFAULT now(),
    updated_at              TIMESTAMP NOT NULL DEFAULT now(),
    version                 BIGINT NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX idx_tatkal_idempotency ON tatkal_queue_entries(idempotency_key);
CREATE INDEX idx_tatkal_train_date ON tatkal_queue_entries(train_id, journey_date, status);
CREATE INDEX idx_tatkal_user ON tatkal_queue_entries(user_id);
