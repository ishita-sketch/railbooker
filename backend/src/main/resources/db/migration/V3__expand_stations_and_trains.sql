-- ============================================================
-- Expands the demo network from 10 stations / 5 trains to a much larger set of
-- major real Indian Railway stations across every region, plus additional
-- routes connecting them, so search returns real results across far more of
-- the country. Station codes below are real, well-known station codes; this
-- remains synthetic/demo *schedule and fare* data (like V2), not a live feed
-- from IRCTC/NTES — there is no public API for that.
-- ============================================================

INSERT INTO stations (id, code, name, city, state) VALUES
    (gen_random_uuid(), 'LKO',  'Lucknow Charbagh', 'Lucknow', 'Uttar Pradesh'),
    (gen_random_uuid(), 'AGC',  'Agra Cantt', 'Agra', 'Uttar Pradesh'),
    (gen_random_uuid(), 'BSB',  'Varanasi Junction', 'Varanasi', 'Uttar Pradesh'),
    (gen_random_uuid(), 'ASR',  'Amritsar Junction', 'Amritsar', 'Punjab'),
    (gen_random_uuid(), 'LDH',  'Ludhiana Junction', 'Ludhiana', 'Punjab'),
    (gen_random_uuid(), 'CDG',  'Chandigarh', 'Chandigarh', 'Chandigarh'),
    (gen_random_uuid(), 'DDN',  'Dehradun', 'Dehradun', 'Uttarakhand'),
    (gen_random_uuid(), 'HW',   'Haridwar Junction', 'Haridwar', 'Uttarakhand'),
    (gen_random_uuid(), 'JU',   'Jodhpur Junction', 'Jodhpur', 'Rajasthan'),
    (gen_random_uuid(), 'UDZ',  'Udaipur City', 'Udaipur', 'Rajasthan'),
    (gen_random_uuid(), 'GWL',  'Gwalior Junction', 'Gwalior', 'Madhya Pradesh'),
    (gen_random_uuid(), 'INDB', 'Indore Junction', 'Indore', 'Madhya Pradesh'),
    (gen_random_uuid(), 'UJN',  'Ujjain Junction', 'Ujjain', 'Madhya Pradesh'),
    (gen_random_uuid(), 'BRC',  'Vadodara Junction', 'Vadodara', 'Gujarat'),
    (gen_random_uuid(), 'ST',   'Surat', 'Surat', 'Gujarat'),
    (gen_random_uuid(), 'NGP',  'Nagpur Junction', 'Nagpur', 'Maharashtra'),
    (gen_random_uuid(), 'SC',   'Secunderabad Junction', 'Hyderabad', 'Telangana'),
    (gen_random_uuid(), 'CBE',  'Coimbatore Junction', 'Coimbatore', 'Tamil Nadu'),
    (gen_random_uuid(), 'MDU',  'Madurai Junction', 'Madurai', 'Tamil Nadu'),
    (gen_random_uuid(), 'TVC',  'Thiruvananthapuram Central', 'Thiruvananthapuram', 'Kerala'),
    (gen_random_uuid(), 'ERS',  'Ernakulam Junction', 'Kochi', 'Kerala'),
    (gen_random_uuid(), 'MYS',  'Mysuru Junction', 'Mysuru', 'Karnataka'),
    (gen_random_uuid(), 'BZA',  'Vijayawada Junction', 'Vijayawada', 'Andhra Pradesh'),
    (gen_random_uuid(), 'VSKP', 'Visakhapatnam', 'Visakhapatnam', 'Andhra Pradesh'),
    (gen_random_uuid(), 'SDAH', 'Sealdah', 'Kolkata', 'West Bengal'),
    (gen_random_uuid(), 'NJP',  'New Jalpaiguri', 'Siliguri', 'West Bengal'),
    (gen_random_uuid(), 'BBS',  'Bhubaneswar', 'Bhubaneswar', 'Odisha'),
    (gen_random_uuid(), 'PNBE', 'Patna Junction', 'Patna', 'Bihar'),
    (gen_random_uuid(), 'DHN',  'Dhanbad Junction', 'Dhanbad', 'Jharkhand'),
    (gen_random_uuid(), 'TATA', 'Tatanagar Junction', 'Jamshedpur', 'Jharkhand'),
    (gen_random_uuid(), 'RNC',  'Ranchi', 'Ranchi', 'Jharkhand'),
    (gen_random_uuid(), 'GHY',  'Guwahati', 'Guwahati', 'Assam'),
    (gen_random_uuid(), 'JAT',  'Jammu Tawi', 'Jammu', 'Jammu and Kashmir');

-- ---- New trains ----

INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12002', 'Bhopal Shatabdi Express', s1.id, s2.id, 'SHATABDI', 700, 2.80, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'BPL';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12452', 'Shram Shakti Express', s1.id, s2.id, 'EXPRESS', 511, 1.70, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'LKO';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12724', 'Andhra Pradesh Express', s1.id, s2.id, 'SUPERFAST', 1667, 1.85, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'SC';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12615', 'Grand Trunk Express', s1.id, s2.id, 'SUPERFAST', 2180, 1.75, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'MAS';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12904', 'Golden Temple Mail', s1.id, s2.id, 'SUPERFAST', 449, 1.55, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'ASR';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12030', 'Swarna Shatabdi Express', s1.id, s2.id, 'SHATABDI', 450, 2.60, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'ASR';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '14311', 'Ganga Gomti Express', s1.id, s2.id, 'EXPRESS', 821, 1.40, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'BSB';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12869', 'Coromandel Express', s1.id, s2.id, 'SUPERFAST', 1660, 1.65, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'HWH' AND s2.code = 'MAS';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12345', 'Saraighat Express', s1.id, s2.id, 'EXPRESS', 1000, 1.50, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'HWH' AND s2.code = 'GHY';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '16022', 'Kaveri Express', s1.id, s2.id, 'EXPRESS', 140, 1.20, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'SBC' AND s2.code = 'MYS';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12695', 'Trivandrum Mail', s1.id, s2.id, 'SUPERFAST', 727, 1.60, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'MAS' AND s2.code = 'TVC';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12635', 'Vaigai Express', s1.id, s2.id, 'EXPRESS', 460, 1.30, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'MAS' AND s2.code = 'MDU';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12933', 'Karnavati Express', s1.id, s2.id, 'SUPERFAST', 1500, 1.70, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'ADI' AND s2.code = 'SBC';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12137', 'Punjab Mail', s1.id, s2.id, 'SUPERFAST', 1600, 1.60, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'BCT' AND s2.code = 'BSB';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12958', 'Swarna Jayanti Express', s1.id, s2.id, 'SUPERFAST', 610, 1.55, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'ADI' AND s2.code = 'JU';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12055', 'Dehradun Shatabdi Express', s1.id, s2.id, 'SHATABDI', 315, 2.50, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'DDN';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12920', 'Malwa Express', s1.id, s2.id, 'EXPRESS', 190, 1.30, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'BPL' AND s2.code = 'INDB';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '18101', 'Tatanagar Express', s1.id, s2.id, 'EXPRESS', 585, 1.35, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'HWH' AND s2.code = 'RNC';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '13151', 'Kanchan Kanya Express', s1.id, s2.id, 'EXPRESS', 565, 1.30, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'SDAH' AND s2.code = 'NJP';
INSERT INTO trains (id, train_number, name, source_station_id, destination_station_id, train_type, total_distance_km, base_fare_per_km, runs_on_days)
SELECT gen_random_uuid(), '12414', 'Jammu Mail', s1.id, s2.id, 'EXPRESS', 585, 1.35, 'MON,TUE,WED,THU,FRI,SAT,SUN' FROM stations s1, stations s2 WHERE s1.code = 'NDLS' AND s2.code = 'JAT';

-- ---- Routes ----

-- 12002 Bhopal Shatabdi: NDLS -> AGC -> GWL -> BPL
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '06:00:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12002' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '08:10:00', '08:12:00', 200, 0 FROM trains t, stations s WHERE t.train_number = '12002' AND s.code = 'AGC';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '09:40:00', '09:42:00', 310, 0 FROM trains t, stations s WHERE t.train_number = '12002' AND s.code = 'GWL';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '14:05:00', NULL, 700, 0 FROM trains t, stations s WHERE t.train_number = '12002' AND s.code = 'BPL';

-- 12452 Shram Shakti Express: NDLS -> CNB -> LKO
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '22:15:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12452' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '03:30:00', '03:35:00', 440, 1 FROM trains t, stations s WHERE t.train_number = '12452' AND s.code = 'CNB';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '06:00:00', NULL, 511, 1 FROM trains t, stations s WHERE t.train_number = '12452' AND s.code = 'LKO';

-- 12724 Andhra Pradesh Express: NDLS -> BPL -> NGP -> SC
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '06:40:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12724' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '14:20:00', '14:25:00', 702, 0 FROM trains t, stations s WHERE t.train_number = '12724' AND s.code = 'BPL';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '21:10:00', '21:15:00', 1093, 0 FROM trains t, stations s WHERE t.train_number = '12724' AND s.code = 'NGP';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '11:30:00', NULL, 1667, 1 FROM trains t, stations s WHERE t.train_number = '12724' AND s.code = 'SC';

-- 12615 Grand Trunk Express: NDLS -> BPL -> NGP -> SC -> MAS
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '18:00:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12615' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '01:40:00', '01:45:00', 702, 1 FROM trains t, stations s WHERE t.train_number = '12615' AND s.code = 'BPL';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '08:30:00', '08:35:00', 1093, 1 FROM trains t, stations s WHERE t.train_number = '12615' AND s.code = 'NGP';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '20:00:00', '20:10:00', 1667, 1 FROM trains t, stations s WHERE t.train_number = '12615' AND s.code = 'SC';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 5, '07:45:00', NULL, 2180, 2 FROM trains t, stations s WHERE t.train_number = '12615' AND s.code = 'MAS';

-- 12904 Golden Temple Mail: NDLS -> ASR
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '22:40:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12904' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '06:10:00', NULL, 449, 1 FROM trains t, stations s WHERE t.train_number = '12904' AND s.code = 'ASR';

-- 12030 Swarna Shatabdi Express: NDLS -> CDG -> LDH -> ASR
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '07:20:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12030' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '09:55:00', '09:57:00', 245, 0 FROM trains t, stations s WHERE t.train_number = '12030' AND s.code = 'CDG';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '10:55:00', '10:57:00', 340, 0 FROM trains t, stations s WHERE t.train_number = '12030' AND s.code = 'LDH';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '12:40:00', NULL, 450, 0 FROM trains t, stations s WHERE t.train_number = '12030' AND s.code = 'ASR';

-- 14311 Ganga Gomti Express: NDLS -> CNB -> BSB
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '19:10:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '14311' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '00:30:00', '00:35:00', 440, 1 FROM trains t, stations s WHERE t.train_number = '14311' AND s.code = 'CNB';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '09:30:00', NULL, 821, 1 FROM trains t, stations s WHERE t.train_number = '14311' AND s.code = 'BSB';

-- 12869 Coromandel Express: HWH -> BBS -> VSKP -> BZA -> MAS
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '11:35:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12869' AND s.code = 'HWH';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '19:20:00', '19:25:00', 440, 0 FROM trains t, stations s WHERE t.train_number = '12869' AND s.code = 'BBS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '03:30:00', '03:35:00', 860, 1 FROM trains t, stations s WHERE t.train_number = '12869' AND s.code = 'VSKP';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '09:10:00', '09:15:00', 1160, 1 FROM trains t, stations s WHERE t.train_number = '12869' AND s.code = 'BZA';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 5, '16:30:00', NULL, 1660, 1 FROM trains t, stations s WHERE t.train_number = '12869' AND s.code = 'MAS';

-- 12345 Saraighat Express: HWH -> PNBE -> GHY
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '20:00:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12345' AND s.code = 'HWH';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '02:30:00', '02:40:00', 535, 1 FROM trains t, stations s WHERE t.train_number = '12345' AND s.code = 'PNBE';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '14:00:00', NULL, 1000, 1 FROM trains t, stations s WHERE t.train_number = '12345' AND s.code = 'GHY';

-- 16022 Kaveri Express: SBC -> MYS
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '07:00:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '16022' AND s.code = 'SBC';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '10:00:00', NULL, 140, 0 FROM trains t, stations s WHERE t.train_number = '16022' AND s.code = 'MYS';

-- 12695 Trivandrum Mail: MAS -> CBE -> ERS -> TVC
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '21:30:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12695' AND s.code = 'MAS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '05:30:00', '05:35:00', 500, 1 FROM trains t, stations s WHERE t.train_number = '12695' AND s.code = 'CBE';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '09:00:00', '09:05:00', 650, 1 FROM trains t, stations s WHERE t.train_number = '12695' AND s.code = 'ERS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '12:00:00', NULL, 727, 1 FROM trains t, stations s WHERE t.train_number = '12695' AND s.code = 'TVC';

-- 12635 Vaigai Express: MAS -> MDU
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '22:00:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12635' AND s.code = 'MAS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '05:30:00', NULL, 460, 1 FROM trains t, stations s WHERE t.train_number = '12635' AND s.code = 'MDU';

-- 12933 Karnavati Express: ADI -> BRC -> ST -> PUNE -> SBC
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '15:00:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12933' AND s.code = 'ADI';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '17:30:00', '17:35:00', 110, 0 FROM trains t, stations s WHERE t.train_number = '12933' AND s.code = 'BRC';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '20:00:00', '20:05:00', 260, 0 FROM trains t, stations s WHERE t.train_number = '12933' AND s.code = 'ST';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '07:00:00', '07:10:00', 740, 1 FROM trains t, stations s WHERE t.train_number = '12933' AND s.code = 'PUNE';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 5, '20:00:00', NULL, 1500, 1 FROM trains t, stations s WHERE t.train_number = '12933' AND s.code = 'SBC';

-- 12137 Punjab Mail: BCT -> NGP -> BPL -> BSB
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '17:20:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12137' AND s.code = 'BCT';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '06:00:00', '06:10:00', 830, 1 FROM trains t, stations s WHERE t.train_number = '12137' AND s.code = 'NGP';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '13:30:00', '13:35:00', 1220, 1 FROM trains t, stations s WHERE t.train_number = '12137' AND s.code = 'BPL';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '23:50:00', NULL, 1600, 1 FROM trains t, stations s WHERE t.train_number = '12137' AND s.code = 'BSB';

-- 12958 Swarna Jayanti Express: ADI -> UDZ -> JU
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '21:15:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12958' AND s.code = 'ADI';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '02:00:00', '02:05:00', 260, 1 FROM trains t, stations s WHERE t.train_number = '12958' AND s.code = 'UDZ';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '07:30:00', NULL, 610, 1 FROM trains t, stations s WHERE t.train_number = '12958' AND s.code = 'JU';

-- 12055 Dehradun Shatabdi Express: NDLS -> HW -> DDN
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '06:45:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12055' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '11:20:00', '11:22:00', 260, 0 FROM trains t, stations s WHERE t.train_number = '12055' AND s.code = 'HW';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '12:25:00', NULL, 315, 0 FROM trains t, stations s WHERE t.train_number = '12055' AND s.code = 'DDN';

-- 12920 Malwa Express: BPL -> INDB (via UJN)
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '23:15:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12920' AND s.code = 'BPL';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '03:40:00', '03:45:00', 150, 1 FROM trains t, stations s WHERE t.train_number = '12920' AND s.code = 'UJN';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '05:10:00', NULL, 190, 1 FROM trains t, stations s WHERE t.train_number = '12920' AND s.code = 'INDB';

-- 18101 Tatanagar Express: HWH -> TATA -> DHN -> RNC
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '22:15:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '18101' AND s.code = 'HWH';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '01:00:00', '01:05:00', 250, 1 FROM trains t, stations s WHERE t.train_number = '18101' AND s.code = 'TATA';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 3, '03:15:00', '03:20:00', 400, 1 FROM trains t, stations s WHERE t.train_number = '18101' AND s.code = 'DHN';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 4, '05:45:00', NULL, 585, 1 FROM trains t, stations s WHERE t.train_number = '18101' AND s.code = 'RNC';

-- 13151 Kanchan Kanya Express: SDAH -> NJP
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '20:35:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '13151' AND s.code = 'SDAH';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '08:30:00', NULL, 565, 1 FROM trains t, stations s WHERE t.train_number = '13151' AND s.code = 'NJP';

-- 12414 Jammu Mail: NDLS -> JAT
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 1, NULL, '21:10:00', 0, 0 FROM trains t, stations s WHERE t.train_number = '12414' AND s.code = 'NDLS';
INSERT INTO train_routes (id, train_id, station_id, sequence_order, arrival_time, departure_time, distance_from_source_km, day_offset)
SELECT gen_random_uuid(), t.id, s.id, 2, '06:25:00', NULL, 585, 1 FROM trains t, stations s WHERE t.train_number = '12414' AND s.code = 'JAT';

-- Coaches + seats for every new train (same mix as V2, skipped for trains that already have coaches)
DO $$
DECLARE
    t RECORD;
    coach_id UUID;
    seat_no INTEGER;
    berth TEXT;
BEGIN
    FOR t IN SELECT id FROM trains WHERE NOT EXISTS (SELECT 1 FROM coaches WHERE coaches.train_id = trains.id) LOOP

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

        coach_id := gen_random_uuid();
        INSERT INTO coaches (id, train_id, coach_number, coach_type, total_seats, fare_multiplier)
        VALUES (coach_id, t.id, 'A1', 'SECOND_AC', 48, 2.2);
        FOR seat_no IN 1..48 LOOP
            berth := CASE MOD(seat_no, 4) WHEN 1 THEN 'LOWER' WHEN 2 THEN 'UPPER' WHEN 3 THEN 'SIDE_LOWER' ELSE 'SIDE_UPPER' END;
            INSERT INTO seats (id, coach_id, seat_number, berth_type) VALUES (gen_random_uuid(), coach_id, seat_no, berth);
        END LOOP;

        coach_id := gen_random_uuid();
        INSERT INTO coaches (id, train_id, coach_number, coach_type, total_seats, fare_multiplier)
        VALUES (coach_id, t.id, 'H1', 'FIRST_AC', 24, 3.5);
        FOR seat_no IN 1..24 LOOP
            berth := CASE MOD(seat_no, 2) WHEN 1 THEN 'LOWER' ELSE 'UPPER' END;
            INSERT INTO seats (id, coach_id, seat_number, berth_type) VALUES (gen_random_uuid(), coach_id, seat_no, berth);
        END LOOP;

    END LOOP;
END $$;
