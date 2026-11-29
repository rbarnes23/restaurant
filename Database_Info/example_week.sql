-- Example schedule for the week of Monday 2026-11-30.
-- Uses the example crew in example_crew.sql. Safe to run again:
-- if any shift is already tagged example-week, this does nothing.
-- Replaces nothing a manager posted by hand.

BEGIN;

CREATE TEMP TABLE seed_shift (
    shift_date date,
    start_time time,
    end_time time,
    position_name text,
    staff_needed smallint,
    status text,
    assignees text[]
) ON COMMIT DROP;

INSERT INTO seed_shift (
    shift_date, start_time, end_time, position_name, staff_needed, status, assignees
) VALUES
    (DATE '2026-11-30', '08:00', '16:00', 'Manager', 1, 'published', ARRAY['alex.rivera@example.test']),
    (DATE '2026-11-30', '06:00', '14:00', 'Cook', 1, 'published', ARRAY['jordan.lee@example.test']),
    (DATE '2026-11-30', '14:00', '22:00', 'Cook', 1, 'published', ARRAY['sam.patel@example.test']),
    (DATE '2026-11-30', '07:00', '13:00', 'Prep', 1, 'published', ARRAY['riley.chen@example.test']),
    (DATE '2026-11-30', '10:00', '16:00', 'Server', 1, 'published', ARRAY['casey.nguyen@example.test']),
    (DATE '2026-11-30', '16:00', '22:00', 'Server', 1, 'published', ARRAY['morgan.diaz@example.test']),
    (DATE '2026-11-30', '11:00', '17:00', 'Host', 1, 'published', ARRAY['taylor.brooks@example.test']),
    (DATE '2026-11-30', '14:00', '20:00', 'Dishwasher', 1, 'published', ARRAY['jamie.ortiz@example.test']),

    (DATE '2026-12-01', '08:00', '16:00', 'Manager', 1, 'published', ARRAY['hayden.cruz@example.test']),
    (DATE '2026-12-01', '06:00', '14:00', 'Cook', 1, 'published', ARRAY['jordan.lee@example.test']),
    (DATE '2026-12-01', '14:00', '22:00', 'Cook', 2, 'published', ARRAY['skyler.mensah@example.test']),
    (DATE '2026-12-01', '07:00', '13:00', 'Prep', 1, 'published', ARRAY['drew.okonkwo@example.test']),
    (DATE '2026-12-01', '13:00', '19:00', 'Prep', 1, 'published', ARRAY['rowan.blake@example.test']),
    (DATE '2026-12-01', '10:00', '16:00', 'Server', 1, 'published', ARRAY['quinn.alvarez@example.test']),
    (DATE '2026-12-01', '16:00', '22:00', 'Server', 1, 'published', ARRAY['parker.singh@example.test']),
    (DATE '2026-12-01', '11:00', '17:00', 'Host', 1, 'published', ARRAY['reese.nakamura@example.test']),
    (DATE '2026-12-01', '14:00', '20:00', 'Dishwasher', 1, 'draft', ARRAY['cameron.walsh@example.test']),

    (DATE '2026-12-02', '08:00', '16:00', 'Manager', 1, 'published', ARRAY['alex.rivera@example.test']),
    (DATE '2026-12-02', '06:00', '14:00', 'Cook', 1, 'published', ARRAY['jordan.lee@example.test']),
    (DATE '2026-12-02', '14:00', '22:00', 'Cook', 1, 'published', ARRAY['sam.patel@example.test']),
    (DATE '2026-12-02', '07:00', '15:00', 'Prep', 1, 'published', ARRAY['drew.okonkwo@example.test']),
    (DATE '2026-12-02', '10:00', '16:00', 'Server', 1, 'published', ARRAY['casey.nguyen@example.test']),
    (DATE '2026-12-02', '16:00', '22:00', 'Server', 1, 'published', ARRAY['emerson.cole@example.test']),
    (DATE '2026-12-02', '11:00', '17:00', 'Host', 1, 'published', ARRAY['finley.grant@example.test']),
    (DATE '2026-12-02', '14:00', '20:00', 'Dishwasher', 1, 'published', ARRAY['sawyer.bennett@example.test']),

    (DATE '2026-12-03', '08:00', '16:00', 'Manager', 1, 'published', ARRAY['hayden.cruz@example.test']),
    (DATE '2026-12-03', '06:00', '14:00', 'Cook', 1, 'published', ARRAY['jordan.lee@example.test']),
    (DATE '2026-12-03', '14:00', '22:00', 'Cook', 1, 'published', ARRAY['sam.patel@example.test']),
    (DATE '2026-12-03', '07:00', '13:00', 'Prep', 1, 'published', ARRAY['riley.chen@example.test']),
    (DATE '2026-12-03', '10:00', '16:00', 'Server', 1, 'published', ARRAY['quinn.alvarez@example.test']),
    (DATE '2026-12-03', '16:00', '22:00', 'Server', 2, 'published', ARRAY['parker.singh@example.test']),
    (DATE '2026-12-03', '11:00', '17:00', 'Host', 1, 'published', ARRAY['taylor.brooks@example.test']),
    (DATE '2026-12-03', '14:00', '20:00', 'Dishwasher', 1, 'published', ARRAY['jamie.ortiz@example.test']),

    (DATE '2026-12-04', '08:00', '17:00', 'Manager', 1, 'published', ARRAY['alex.rivera@example.test']),
    (DATE '2026-12-04', '06:00', '14:00', 'Cook', 1, 'published', ARRAY['jordan.lee@example.test']),
    (DATE '2026-12-04', '11:00', '19:00', 'Cook', 1, 'published', NULL),
    (DATE '2026-12-04', '14:00', '22:00', 'Cook', 1, 'published', ARRAY['sam.patel@example.test']),
    (DATE '2026-12-04', '07:00', '14:00', 'Prep', 1, 'published', ARRAY['riley.chen@example.test']),
    (DATE '2026-12-04', '10:00', '18:00', 'Server', 1, 'published', ARRAY['casey.nguyen@example.test']),
    (DATE '2026-12-04', '16:00', '23:00', 'Server', 1, 'published', ARRAY['morgan.diaz@example.test']),
    (DATE '2026-12-04', '11:00', '19:00', 'Host', 1, 'published', ARRAY['reese.nakamura@example.test']),
    (DATE '2026-12-04', '14:00', '22:00', 'Dishwasher', 1, 'published', ARRAY['sawyer.bennett@example.test']),

    (DATE '2026-12-05', '08:00', '16:00', 'Manager', 1, 'published', ARRAY['hayden.cruz@example.test']),
    (DATE '2026-12-05', '06:00', '12:00', 'Cook', 1, 'published', ARRAY['jordan.lee@example.test']),
    (DATE '2026-12-05', '14:00', '22:00', 'Cook', 1, 'published', ARRAY['sam.patel@example.test']),
    (DATE '2026-12-05', '07:00', '13:00', 'Prep', 1, 'published', ARRAY['riley.chen@example.test']),
    (DATE '2026-12-05', '10:00', '16:00', 'Server', 1, 'published', NULL),
    (DATE '2026-12-05', '16:00', '22:00', 'Server', 1, 'published', NULL),
    (DATE '2026-12-05', '11:00', '17:00', 'Host', 1, 'published', NULL),
    (DATE '2026-12-05', '12:00', '18:00', 'Dishwasher', 1, 'published', NULL),

    (DATE '2026-12-06', '08:00', '16:00', 'Manager', 1, 'published', NULL),
    (DATE '2026-12-06', '08:00', '16:00', 'Cook', 1, 'published', ARRAY['avery.kim@example.test']),
    (DATE '2026-12-06', '16:00', '22:00', 'Cook', 1, 'published', ARRAY['sam.patel@example.test']),
    (DATE '2026-12-06', '08:00', '14:00', 'Prep', 1, 'published', ARRAY['rowan.blake@example.test']),
    (DATE '2026-12-06', '11:00', '17:00', 'Server', 1, 'published', NULL),
    (DATE '2026-12-06', '16:00', '22:00', 'Server', 1, 'published', ARRAY['morgan.diaz@example.test']),
    (DATE '2026-12-06', '11:00', '16:00', 'Host', 1, 'published', NULL),
    (DATE '2026-12-06', '14:00', '20:00', 'Dishwasher', 1, 'published', ARRAY['jamie.ortiz@example.test']);

DO $$
DECLARE
    rec record;
    new_id integer;
    assignee_email text;
    emp integer;
BEGIN
    IF EXISTS (SELECT 1 FROM restaurant.shifts WHERE notes = 'example-week') THEN
        RAISE NOTICE 'example week already loaded';
        RETURN;
    END IF;

    FOR rec IN
        SELECT * FROM seed_shift ORDER BY shift_date, start_time, position_name
    LOOP
        new_id := NULL;
        INSERT INTO restaurant.shifts (
            shift_date, start_time, end_time, position_id, staff_needed, status, notes
        )
        SELECT rec.shift_date, rec.start_time, rec.end_time, p.position_id,
               rec.staff_needed, rec.status, 'example-week'
        FROM restaurant.positions p
        WHERE p.name = rec.position_name
        RETURNING shift_id INTO new_id;

        IF new_id IS NULL THEN
            RAISE EXCEPTION 'No position named %', rec.position_name;
        END IF;

        IF rec.assignees IS NOT NULL THEN
            FOREACH assignee_email IN ARRAY rec.assignees LOOP
                SELECT e.employee_id INTO emp
                FROM restaurant.employees e
                JOIN restaurant.users u ON u.user_id = e.user_id
                WHERE u.email = assignee_email;

                IF emp IS NULL THEN
                    RAISE EXCEPTION 'No employee for %', assignee_email;
                END IF;

                INSERT INTO restaurant.shift_assignments (shift_id, employee_id, status)
                VALUES (new_id, emp, 'assigned');
            END LOOP;
        END IF;
    END LOOP;
END $$;

INSERT INTO restaurant.time_off_requests (employee_id, start_date, end_date, reason, status)
SELECT e.employee_id, seed.start_date, seed.end_date, seed.reason, seed.status
FROM (
    VALUES
        ('riley.chen@example.test', DATE '2026-12-05', DATE '2026-12-06', 'Family visit', 'pending'),
        ('finley.grant@example.test', DATE '2026-12-06', DATE '2026-12-06', 'Day off', 'approved'),
        ('emerson.cole@example.test', DATE '2026-12-02', DATE '2026-12-02', 'Appointment', 'denied')
) AS seed(email, start_date, end_date, reason, status)
JOIN restaurant.users u ON u.email = seed.email
JOIN restaurant.employees e ON e.user_id = u.user_id
WHERE NOT EXISTS (
    SELECT 1
    FROM restaurant.time_off_requests t
    WHERE t.employee_id = e.employee_id
      AND t.start_date = seed.start_date
      AND t.reason = seed.reason
);

COMMIT;
