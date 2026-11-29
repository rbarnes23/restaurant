-- Example crew for scheduling tests.
-- Already applied to the test database. Safe to run again:
-- existing @example.test logins are left unchanged.
--
-- Depends on restaurant.positions rows named
-- Manager, Cook, Prep, Server, Host, and Dishwasher.
-- Each person gets a restaurant.users row because employees.user_id
-- is required. password_hash is not a real login.

BEGIN;

CREATE TEMP TABLE seed_crew (
    first_name text,
    last_name text,
    phone text,
    position_name text,
    hourly_rate numeric,
    hire_date date,
    max_hours numeric
) ON COMMIT DROP;

INSERT INTO seed_crew (
    first_name, last_name, phone, position_name, hourly_rate, hire_date, max_hours
) VALUES
    ('Alex',     'Rivera',   '555-0101', 'Manager',    22.00, DATE '2024-03-11', 45),
    ('Hayden',   'Cruz',     '555-0116', 'Manager',    19.00, DATE '2024-05-20', 40),
    ('Jordan',   'Lee',      '555-0102', 'Cook',       16.00, DATE '2024-06-03', 40),
    ('Sam',      'Patel',    '555-0103', 'Cook',       15.50, DATE '2024-08-19', 40),
    ('Avery',    'Kim',      '555-0109', 'Cook',       15.00, DATE '2025-07-14', 40),
    ('Skyler',   'Mensah',   '555-0114', 'Cook',       16.50, DATE '2024-09-09', 40),
    ('Riley',    'Chen',     '555-0104', 'Prep',       14.00, DATE '2025-01-06', 32),
    ('Drew',     'Okonkwo',  '555-0111', 'Prep',       14.50, DATE '2024-11-18', 40),
    ('Rowan',    'Blake',    '555-0117', 'Prep',       13.50, DATE '2025-10-06', 20),
    ('Casey',    'Nguyen',   '555-0105', 'Server',     12.00, DATE '2025-02-17', 35),
    ('Morgan',   'Diaz',     '555-0106', 'Server',     12.00, DATE '2025-04-02', 32),
    ('Quinn',    'Alvarez',  '555-0110', 'Server',     12.50, DATE '2025-08-04', 30),
    ('Parker',   'Singh',    '555-0115', 'Server',     13.00, DATE '2025-03-24', 35),
    ('Emerson',  'Cole',     '555-0118', 'Server',     12.00, DATE '2025-10-20', 24),
    ('Taylor',   'Brooks',   '555-0107', 'Host',       13.00, DATE '2025-05-12', 25),
    ('Reese',    'Nakamura', '555-0112', 'Host',       13.00, DATE '2025-09-01', 28),
    ('Finley',   'Grant',    '555-0119', 'Host',       12.50, DATE '2025-11-03', 20),
    ('Jamie',    'Ortiz',    '555-0108', 'Dishwasher', 13.00, DATE '2025-06-23', 30),
    ('Cameron',  'Walsh',    '555-0113', 'Dishwasher', 12.50, DATE '2025-09-15', 25),
    ('Sawyer',   'Bennett',  '555-0120', 'Dishwasher', 13.50, DATE '2025-01-27', 32);

INSERT INTO restaurant.users (username, email, role, password_hash)
SELECT
    first_name || '.' || last_name,
    lower(first_name) || '.' || lower(last_name) || '@example.test',
    'employee',
    'example-not-a-login'
FROM seed_crew
ON CONFLICT (email) DO NOTHING;

INSERT INTO restaurant.employees (
    user_id,
    first_name,
    last_name,
    phone,
    primary_position_id,
    hourly_rate,
    hire_date,
    max_hours_per_week,
    is_active
)
SELECT
    u.user_id,
    s.first_name,
    s.last_name,
    s.phone,
    p.position_id,
    s.hourly_rate,
    s.hire_date,
    s.max_hours,
    true
FROM seed_crew s
JOIN restaurant.users u
    ON u.email = lower(s.first_name) || '.' || lower(s.last_name) || '@example.test'
JOIN restaurant.positions p
    ON p.name = s.position_name
WHERE NOT EXISTS (
    SELECT 1
    FROM restaurant.employees e
    WHERE e.user_id = u.user_id
);

INSERT INTO restaurant.employee_positions (employee_id, position_id)
SELECT e.employee_id, e.primary_position_id
FROM restaurant.employees e
JOIN restaurant.users u ON u.user_id = e.user_id
WHERE u.email LIKE '%@example.test'
  AND e.primary_position_id IS NOT NULL
ON CONFLICT (employee_id, position_id) DO NOTHING;

COMMIT;
