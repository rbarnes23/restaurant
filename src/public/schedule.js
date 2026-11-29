let currentWeek = null;
let boardFilter = 'All';
let latest = null;

const statsEl = document.getElementById('stats');
const boardEl = document.getElementById('board');
const hoursEl = document.getElementById('hours');
const openEl = document.getElementById('open');
const timeOffEl = document.getElementById('timeOff');
const filtersEl = document.getElementById('filters');
const errorEl = document.getElementById('error');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeColor(value) {
  return /^#[0-9a-fA-F]{6}$/.test(value || '') ? value : '#6b7280';
}

function hoursLabel(value) {
  const rounded = Math.round(Number(value) * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

function money(value) {
  return Number(value || 0).toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}

function dayLabel(iso, days) {
  return days.find((day) => day.date === iso)?.label || iso;
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.classList.remove('hidden');
}

function table(headers, rows) {
  const head = headers.map((header) => `<th class="px-3 py-2 text-left text-xs font-semibold text-gray-600">${escapeHtml(header)}</th>`).join('');
  const body = rows.length
    ? rows.map((row) => `<tr class="border-t ${row.tone || ''}">${row.cells.map((cell) => `<td class="px-3 py-2 text-sm">${cell}</td>`).join('')}</tr>`).join('')
    : `<tr><td class="px-3 py-3 text-sm text-gray-500" colspan="${headers.length}">Nothing in this week.</td></tr>`;
  return `<table class="min-w-full">${`<thead class="bg-gray-50"><tr>${head}</tr></thead><tbody>${body}</tbody>`}</table>`;
}

function render(data) {
  latest = data;
  currentWeek = data.weekStart;
  document.getElementById('weekTitle').textContent = `${dayLabel(data.weekStart, data.days)} – ${dayLabel(data.weekEnd, data.days)}`;
  document.getElementById('weekCaption').textContent =
    `Source: restaurant.shifts, shift_assignments, v_weekly_hours, and time_off_requests for ${data.weekStart} through ${data.weekEnd}.`;

  const summary = data.summary;
  const cards = [
    ['Scheduled hours', hoursLabel(summary.scheduledHours)],
    ['Open slots', String(summary.openSlots)],
    ['People over cap', String(summary.overCap)],
    ['Scheduled labor', money(summary.labor)],
  ];
  statsEl.innerHTML = cards.map(([label, value]) => `
    <div class="bg-white rounded shadow p-3">
      <div class="text-2xl font-semibold">${escapeHtml(value)}</div>
      <div class="text-sm text-gray-600">${escapeHtml(label)}</div>
    </div>
  `).join('');

  const filled = summary.needed ? Math.round((summary.filled / summary.needed) * 100) : 0;
  document.getElementById('coverage').textContent = summary.needed
    ? `${summary.filled} of ${summary.needed} shift slots filled (${filled}%).`
    : 'No shifts are posted for this week. The crew list below is everyone marked active.';

  const names = ['All', ...data.positions.map((position) => position.name)];
  filtersEl.innerHTML = names.map((name) => `
    <button type="button" data-position="${escapeHtml(name)}" class="px-3 py-1 rounded border text-sm ${name === boardFilter ? 'bg-gray-900 text-white' : 'bg-white'}">
      ${escapeHtml(name)}
    </button>
  `).join('');

  const positions = boardFilter === 'All'
    ? data.positions
    : data.positions.filter((position) => position.name === boardFilter);
  const header = `<th class="px-2 py-2 text-left text-xs font-semibold">Station</th>` +
    data.days.map((day) => `<th class="px-2 py-2 text-left text-xs font-semibold min-w-[8.5rem]">${escapeHtml(day.label)}</th>`).join('');
  const body = positions.map((position) => {
    const cells = data.days.map((day) => {
      const items = data.shifts.filter((shift) => shift.position === position.name && shift.shift_date === day.date);
      if (!items.length) {
        return '<td class="align-top px-2 py-2 text-sm text-gray-300">—</td>';
      }
      const inner = items.map((shift) => {
        const namesOnShift = shift.assigned.map((person) => escapeHtml(person.name.split(' ')[0])).join(', ');
        const who = namesOnShift || 'Open';
        const extra = shift.short > 0 && namesOnShift ? ` +${shift.short} open` : '';
        const draft = shift.status === 'draft' ? '<div class="italic text-gray-500">Draft</div>' : '';
        const border = shift.short > 0 ? 'border-red-400' : 'border-gray-200';
        return `<div class="mb-1 border-l-4 ${border} pl-2">
          <div class="font-medium">${escapeHtml(shift.start_time)}–${escapeHtml(shift.end_time)}</div>
          <div>${who}${extra}</div>
          ${draft}
        </div>`;
      }).join('');
      return `<td class="align-top px-2 py-2 text-sm">${inner}</td>`;
    }).join('');
    return `<tr class="border-t">
      <td class="px-2 py-2 text-sm font-medium whitespace-nowrap">
        <span class="inline-block w-2 h-2 rounded-sm mr-1" style="background:${safeColor(position.color)}"></span>
        ${escapeHtml(position.name)}
      </td>
      ${cells}
    </tr>`;
  }).join('');
  boardEl.innerHTML = `<table class="min-w-full"><thead class="bg-gray-50"><tr>${header}</tr></thead><tbody>${body}</tbody></table>`;

  hoursEl.innerHTML = table(
    ['Employee', 'Station', 'Scheduled (h)', 'Cap (h)', 'Versus cap (h)', 'Labor'],
    data.crew.map((person) => {
      const labor = (person.hourly_rate || 0) * person.scheduled_hours;
      const versus = person.versus_cap == null ? '—' : `${person.versus_cap > 0 ? '+' : ''}${hoursLabel(person.versus_cap)}`;
      const tone = person.versus_cap > 0 ? 'bg-red-50' : '';
      return {
        tone,
        cells: [
          escapeHtml(person.name),
          escapeHtml(person.position || ''),
          hoursLabel(person.scheduled_hours),
          person.max_hours_per_week == null ? '—' : hoursLabel(person.max_hours_per_week),
          versus,
          money(labor),
        ],
      };
    })
  );

  const openShifts = data.shifts.filter((shift) => shift.short > 0);
  openEl.innerHTML = table(
    ['Date', 'Time', 'Station', 'Needed', 'Assigned', 'Short', 'Status'],
    openShifts.map((shift) => ({
      tone: shift.status === 'draft' ? 'bg-amber-50' : 'bg-red-50',
      cells: [
        escapeHtml(dayLabel(shift.shift_date, data.days)),
        `${escapeHtml(shift.start_time)}–${escapeHtml(shift.end_time)}`,
        escapeHtml(shift.position),
        String(shift.staff_needed),
        String(shift.assigned.length),
        String(shift.short),
        escapeHtml(shift.status),
      ],
    }))
  );

  timeOffEl.innerHTML = table(
    ['Employee', 'Dates', 'Status', 'Reason', 'Schedule impact'],
    data.timeOff.map((request) => {
      const dates = request.start_date === request.end_date
        ? dayLabel(request.start_date, data.days)
        : `${dayLabel(request.start_date, data.days)} – ${dayLabel(request.end_date, data.days)}`;
      let impact = 'No assignment in this range';
      if (request.conflicts.length) {
        impact = `Still scheduled: ${request.conflicts.map((shift) => `${dayLabel(shift.date, data.days)} ${shift.start}–${shift.end}`).join('; ')}`;
      }
      return {
        tone: request.conflicts.length ? 'bg-amber-50' : '',
        cells: [
          escapeHtml(request.employee),
          escapeHtml(dates),
          escapeHtml(request.status),
          escapeHtml(request.reason || ''),
          escapeHtml(impact),
        ],
      };
    })
  );
}

async function load(week) {
  errorEl.classList.add('hidden');
  const url = week ? `/api/schedule?week=${encodeURIComponent(week)}` : '/api/schedule';
  const response = await fetch(url);
  const body = await response.json();
  if (!response.ok) {
    showError(body.error || 'The schedule could not be loaded.');
    return;
  }
  render(body);
}

function shiftWeek(iso, days) {
  const [year, month, day] = iso.split('-').map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

document.getElementById('prevWeek').addEventListener('click', () => {
  if (!currentWeek) return;
  load(shiftWeek(currentWeek, -7));
});

document.getElementById('nextWeek').addEventListener('click', () => {
  if (!currentWeek) return;
  load(shiftWeek(currentWeek, 7));
});

filtersEl.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-position]');
  if (!button || !latest) return;
  boardFilter = button.dataset.position;
  render(latest);
});

load().catch((err) => showError(err.message));
