const express = require('express');
const router = express.Router();
const pool = require('../db');

const WEEK_PARAM = /^\d{4}-\d{2}-\d{2}$/;

router.get('/', async (req, res, next) => {
  try {
    const requested = req.query.week;
    if (requested && !WEEK_PARAM.test(requested)) {
      return res.status(400).json({ error: 'week must be YYYY-MM-DD' });
    }

    const { rows: weekRows } = await pool.query(
      `
      SELECT to_char(week_start, 'YYYY-MM-DD') AS week_start,
             to_char(week_start + 6, 'YYYY-MM-DD') AS week_end
      FROM (
        SELECT CASE
          WHEN $1::date IS NOT NULL THEN date_trunc('week', $1::date)::date
          ELSE COALESCE(
            (
              SELECT date_trunc('week', min(shift_date))::date
              FROM restaurant.shifts
              WHERE shift_date >= date_trunc('week', CURRENT_DATE)::date
                AND status <> 'cancelled'
            ),
            date_trunc('week', CURRENT_DATE)::date
          )
        END AS week_start
      ) weeks
      `,
      [requested || null]
    );
    const { week_start: weekStart, week_end: weekEnd } = weekRows[0];

    const [days, positions, shifts, crew, timeOff, summary] = await Promise.all([
      pool.query(
        `
        SELECT to_char(d::date, 'YYYY-MM-DD') AS date,
               trim(to_char(d::date, 'Dy MM/DD')) AS label
        FROM generate_series($1::date, $1::date + 6, interval '1 day') AS d
        `,
        [weekStart]
      ),
      pool.query(
        `
        SELECT position_id, name, color
        FROM restaurant.positions
        ORDER BY position_id
        `
      ),
      pool.query(
        `
        SELECT s.shift_id,
               to_char(s.shift_date, 'YYYY-MM-DD') AS shift_date,
               to_char(s.start_time, 'HH24:MI') AS start_time,
               to_char(s.end_time, 'HH24:MI') AS end_time,
               s.staff_needed,
               s.status,
               s.notes,
               p.name AS position,
               p.color,
               COALESCE(
                 json_agg(
                   json_build_object(
                     'employeeId', e.employee_id,
                     'name', e.first_name || ' ' || e.last_name,
                     'status', sa.status,
                     'rate', e.hourly_rate
                   )
                   ORDER BY e.last_name, e.first_name
                 ) FILTER (WHERE e.employee_id IS NOT NULL),
                 '[]'
               ) AS assigned
        FROM restaurant.shifts s
        JOIN restaurant.positions p ON p.position_id = s.position_id
        LEFT JOIN restaurant.shift_assignments sa
          ON sa.shift_id = s.shift_id
         AND sa.status <> 'dropped'
        LEFT JOIN restaurant.employees e ON e.employee_id = sa.employee_id
        WHERE s.shift_date BETWEEN $1::date AND $2::date
          AND s.status <> 'cancelled'
        GROUP BY s.shift_id, p.name, p.color
        ORDER BY s.shift_date, s.start_time, p.name
        `,
        [weekStart, weekEnd]
      ),
      pool.query(
        `
        SELECT e.employee_id,
               e.first_name || ' ' || e.last_name AS name,
               p.name AS position,
               p.color,
               e.hourly_rate,
               e.max_hours_per_week,
               e.phone,
               COALESCE(h.scheduled_hours, 0) AS scheduled_hours
        FROM restaurant.employees e
        LEFT JOIN restaurant.positions p ON p.position_id = e.primary_position_id
        LEFT JOIN restaurant.v_weekly_hours h
          ON h.employee_id = e.employee_id
         AND h.week_start = $1::date
        WHERE e.is_active
        ORDER BY p.position_id NULLS LAST, e.last_name, e.first_name
        `,
        [weekStart]
      ),
      pool.query(
        `
        SELECT t.request_id,
               e.first_name || ' ' || e.last_name AS employee,
               p.name AS position,
               to_char(t.start_date, 'YYYY-MM-DD') AS start_date,
               to_char(t.end_date, 'YYYY-MM-DD') AS end_date,
               t.status,
               t.reason,
               COALESCE(
                 json_agg(
                   json_build_object(
                     'date', to_char(s.shift_date, 'YYYY-MM-DD'),
                     'start', to_char(s.start_time, 'HH24:MI'),
                     'end', to_char(s.end_time, 'HH24:MI'),
                     'position', sp.name
                   )
                   ORDER BY s.shift_date, s.start_time
                 ) FILTER (WHERE s.shift_id IS NOT NULL),
                 '[]'
               ) AS conflicts
        FROM restaurant.time_off_requests t
        JOIN restaurant.employees e ON e.employee_id = t.employee_id
        LEFT JOIN restaurant.positions p ON p.position_id = e.primary_position_id
        LEFT JOIN restaurant.shift_assignments sa
          ON sa.employee_id = t.employee_id
         AND sa.status <> 'dropped'
        LEFT JOIN restaurant.shifts s
          ON s.shift_id = sa.shift_id
         AND s.status <> 'cancelled'
         AND s.shift_date BETWEEN t.start_date AND t.end_date
         AND s.shift_date BETWEEN $1::date AND $2::date
        LEFT JOIN restaurant.positions sp ON sp.position_id = s.position_id
        WHERE t.status <> 'cancelled'
          AND t.end_date >= $1::date
          AND t.start_date <= $2::date
        GROUP BY t.request_id, e.first_name, e.last_name, p.name
        ORDER BY t.start_date, e.last_name
        `,
        [weekStart, weekEnd]
      ),
      pool.query(
        `
        SELECT COALESCE(round(sum(
          EXTRACT(EPOCH FROM upper(restaurant.shift_period(s.shift_date, s.start_time, s.end_time))
                           - lower(restaurant.shift_period(s.shift_date, s.start_time, s.end_time)))
          / 3600 * e.hourly_rate
        )::numeric, 2), 0) AS labor,
        COALESCE(round(sum(
          EXTRACT(EPOCH FROM upper(restaurant.shift_period(s.shift_date, s.start_time, s.end_time))
                           - lower(restaurant.shift_period(s.shift_date, s.start_time, s.end_time)))
          / 3600
        )::numeric, 1), 0) AS scheduled_hours
        FROM restaurant.shift_assignments sa
        JOIN restaurant.shifts s ON s.shift_id = sa.shift_id
        JOIN restaurant.employees e ON e.employee_id = sa.employee_id
        WHERE sa.status <> 'dropped'
          AND s.status <> 'cancelled'
          AND s.shift_date BETWEEN $1::date AND $2::date
        `,
        [weekStart, weekEnd]
      ),
    ]);

    const shiftRows = shifts.rows.map((shift) => ({
      ...shift,
      staff_needed: Number(shift.staff_needed),
      assigned: shift.assigned || [],
      short: Number(shift.staff_needed) - (shift.assigned || []).length,
    }));
    const needed = shiftRows.reduce((sum, shift) => sum + shift.staff_needed, 0);
    const filled = shiftRows.reduce((sum, shift) => sum + shift.assigned.length, 0);
    const crewRows = crew.rows.map((person) => {
      const scheduled = Number(person.scheduled_hours);
      const cap = person.max_hours_per_week == null ? null : Number(person.max_hours_per_week);
      return {
        ...person,
        hourly_rate: person.hourly_rate == null ? null : Number(person.hourly_rate),
        max_hours_per_week: cap,
        scheduled_hours: scheduled,
        versus_cap: cap == null ? null : Math.round((scheduled - cap) * 10) / 10,
      };
    });

    res.json({
      weekStart,
      weekEnd,
      days: days.rows,
      positions: positions.rows,
      shifts: shiftRows,
      crew: crewRows,
      timeOff: timeOff.rows,
      summary: {
        scheduledHours: Number(summary.rows[0].scheduled_hours),
        labor: Number(summary.rows[0].labor),
        needed,
        filled,
        openSlots: needed - filled,
        overCap: crewRows.filter((person) => person.versus_cap > 0).length,
      },
    });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
