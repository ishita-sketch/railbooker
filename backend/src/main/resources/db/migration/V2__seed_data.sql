-- ============================================================
-- Seed data: stations, trains, routes, coaches, seats, admin user
-- ============================================================

INSERT INTO stations (id, code, name, city, state) VALUES
    (gen_random_uuid(), 'NDLS', 'New Delhi', 'Delhi', 'Delhi'),
    (gen_random_uuid(), 'BCT',  'Mumbai Central', 'Mumbai', 'Maharashtra'),
    (gen_random_uuid(), 'HWH',  'Howrah Junction', 'Kolkata', 'West Bengal'),
    (gen_random_uuid(), 'MAS',  'Chennai Central', 'Chennai', 'Tamil Nadu'),
    (gen_random_uuid(), 'SBC',  'Bengaluru City', 'Bengaluru', 'Karnataka'),
    (gen_random_uuid(), 'PUNE', 'Pune Junction', 'Pune', 'Maharashtra'),
    (gen_random_uuid(), 'JP',   'Jaipur Junction', 'Jaipur', 'Rajasthan'),
    (gen_random_uuid(), 'ADI',  'Ahmedabad Junction', 'Ahmedabad', 'Gujarat'),
    (gen_random_uuid(), 'CNB',  'Kanpur Central', 'Kanpur', 'Uttar Pradesh'),
    (gen_random_uuid(), 'BPL',  'Bhopal Junction', 'Bhopal', 'Madhya Pradesh');

-- Admin user, password = "Admin@123" (bcrypt hash generated with strength 10)
INSERT INTO users (id, email, password_hash, full_name, phone, role, enabled, email_verified)
VALUES (gen_random_uuid(), 'admin@irctc-clone.com', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5X6MZQPHhpNutHhbXtoi2Y2Mnrp1u',
        'System Administrator', '9999999999', 'ADMIN', true, true);

-- Train 1: NDLS -> BCT via CNB, BPL
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12951', 'Mumbai Rajdhani Express', s1.id, s2.id, 'RAJDHANI', 1384, 2.50, 'MON,TUE,WED,THU,FRI,SAT,SUN'
FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'BCT';

INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12301', 'Howrah Rajdhani Express', s1.id, s2.id, 'RAJDHANI', 1447, 2.40, 'MON,TUE,WED,THU,FRI,SAT,SUN'
FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'HWH';

INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12621', 'Tamil Nadu Express', s1.id, s2.id, 'SUPERFAST', 2194, 1.80, 'MON,TUE,WED,THU,FRI,SAT,SUN'
FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'MAS';

INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '22691', 'Rajdhani Express Bengaluru', s1.id, s2.id, 'RAJDHANI', 2444, 2.50, 'MON,WED,FRI'
FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'SBC';

INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12925', 'Paschim Express', s1.id, s2.id, 'SUPERFAST', 1155, 1.60, 'MON,TUE,WED,THU,FRI,SAT,SUN'
FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'ADI';

-- Routes for train 12951 (NDLS -> CNB -> BPL -> BCT)
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '16:00:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12951' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '20:32:00', '20:37:00', 440, 0 FROM trains t, stations s WHERE t.train_number = '12951' AND s.code = 'CNB';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '01:50:00', '01:55:00', 702, 1 FROM trains t, stations s WHERE t.train_number = '12951' AND s.code = 'BPL';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '08:35:00', NULL, 1384, 1 FROM trains t, stations s WHERE t.train_number = '12951' AND s.code = 'BCT';

-- Routes for train 12301 (NDLS -> CNB -> HWH)
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '17:00:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12301' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '21:30:00', '21:35:00', 440, 0 FROM trains t, stations s WHERE t.train_number = '12301' AND s.code = 'CNB';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '10:05:00', NULL, 1447, 1 FROM trains t, stations s WHERE t.train_number = '12301' AND s.code = 'HWH';

-- Routes for train 12621 (NDLS -> BPL -> MAS)
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '22:30:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12621' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '05:10:00', '05:15:00', 702, 1 FROM trains t, stations s WHERE t.train_number = '12621' AND s.code = 'BPL';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '07:30:00', NULL, 2194, 2 FROM trains t, stations s WHERE t.train_number = '12621' AND s.code = 'MAS';

-- Routes for train 22691 (NDLS -> SBC)
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '20:15:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '22691' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '05:00:00', NULL, 2444, 2 FROM trains t, stations s WHERE t.train_number = '22691' AND s.code = 'SBC';

-- Routes for train 12925 (NDLS -> JP -> ADI)
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '19:40:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12925' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '23:55:00', '00:05:00', 308, 1 FROM trains t, stations s WHERE t.train_number = '12925' AND s.code = 'JP';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '09:25:00', NULL, 1155, 1 FROM trains t, stations s WHERE t.train_number = '12925' AND s.code = 'ADI';

-- Coaches + seats for every train: 2 SLEEPER (72 seats), 2 THIRD_AC (64), 1 SECOND_AC (48), 1 FIRST_AC (24)
DO $$
DECLARE
    t RECORD;
    coach_id UUID;
    seat_no INTEGER;
    berth TEXT;
BEGIN
    FOR t IN SELECT id FROM trains LOOP

        -- Sleeper coaches S1, S2
        FOR i IN 1..2 LOOP
            coach_id := gen_random_uuid();
            INSERT INTO coaches (id, train_id, coach_number, coach_type, total_seats, fare_multiplier)
            VALUES (coach_id, t.id, 'S' || i, 'SLEEPER', 72, 1.0);
            FOR seat_no IN 1..72 LOOP
                berth := CASE MOD(seat_no, 8)
                    WHEN 1 THEN 'LOWER' WHEN 2 THEN 'MIDDLE' WHEN 3 THEN 'UPPER'
                    WHEN 4 THEN 'LOWER' WHEN 5 THEN 'MIDDLE' WHEN 6 THEN 'UPPER'
                    WHEN 7 THEN 'SIDE_LOWER' ELSE 'SIDE_UPPER' END;
                INSERT INTO seats (id, coach_id, seat_number, berth_type) VALUES (gen_random_uuid(), coach_id, seat_no, berth);
            END LOOP;
        END LOOP;

        -- Third AC coaches B1, B2
        FOR i IN 1..2 LOOP
            coach_id := gen_random_uuid();
            INSERT INTO coaches (id, train_id, coach_number, coach_type, total_seats, fare_multiplier)
            VALUES (coach_id, t.id, 'B' || i, 'THIRD_AC', 64, 1.5);
            FOR seat_no IN 1..64 LOOP
                berth := CASE MOD(seat_no, 8)
                    WHEN 1 THEN 'LOWER' WHEN 2 THEN 'MIDDLE' WHEN 3 THEN 'UPPER'
                    WHEN 4 THEN 'LOWER' WHEN 5 THEN 'MIDDLE' WHEN 6 THEN 'UPPER'
                    WHEN 7 THEN 'SIDE_LOWER' ELSE 'SIDE_UPPER' END;
                INSERT INTO seats (id, coach_id, seat_number, berth_type) VALUES (gen_random_uuid(), coach_id, seat_no, berth);
            END LOOP;
        END LOOP;

        -- Second AC coach A1
        coach_id := gen_random_uuid();
        INSERT INTO coaches (id, train_id, coach_number, coach_type, total_seats, fare_multiplier)
        VALUES (coach_id, t.id, 'A1', 'SECOND_AC', 48, 2.2);
        FOR seat_no IN 1..48 LOOP
            berth := CASE MOD(seat_no, 4) WHEN 1 THEN 'LOWER' WHEN 2 THEN 'UPPER' WHEN 3 THEN 'SIDE_LOWER' ELSE 'SIDE_UPPER' END;
            INSERT INTO seats (id, coach_id, seat_number, berth_type) VALUES (gen_random_uuid(), coach_id, seat_no, berth);
        END LOOP;

        -- First AC coach H1
        coach_id := gen_random_uuid();
        INSERT INTO coaches (id, train_id, coach_number, coach_type, total_seats, fare_multiplier)
        VALUES (coach_id, t.id, 'H1', 'FIRST_AC', 24, 3.5);
        FOR seat_no IN 1..24 LOOP
            berth := CASE MOD(seat_no, 2) WHEN 1 THEN 'LOWER' ELSE 'UPPER' END;
            INSERT INTO seats (id, coach_id, seat_number, berth_type) VALUES (gen_random_uuid(), coach_id, seat_no, berth);
        END LOOP;

    END LOOP;
END $$;
