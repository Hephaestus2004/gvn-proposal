function renderSchedule() {
  return scheduleAgenda();
}

const scheduleAgenda = (() => {
  const day = 86400000;
  let cursor = Date.UTC(2027, 0, 8);
  let mode = 'week';
  const filters = { area: '', instructor: '', status: '' };
  const dateFormat = new Intl.DateTimeFormat('en-US', {
    weekday: 'short', month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC'
  });

  function refresh(control) {
    render();
    document.querySelector(`#schedule-view [data-schedule="${control}"]`)?.focus({ preventScroll: true });
  }

  document.addEventListener('click', event => {
    const button = event.target.closest('#schedule-view button[data-schedule]');
    if (!button) return;
    const { schedule, booking, session } = button.dataset;
    switch (schedule) {
      case 'open': return openRequest(booking, session);
      case 'day': case 'week': mode = schedule; break;
      case 'prev': case 'next':
        cursor += (schedule === 'prev' ? -1 : 1) * (mode === 'week' ? 7 : 1) * day;
        break;
      case 'clear':
        filters.area = filters.instructor = filters.status = '';
        return refresh('area');
      default: return;
    }
    refresh(schedule);
  });

  document.addEventListener('change', event => {
    const select = event.target.closest('#schedule-view select[data-schedule]');
    if (!select || !Object.hasOwn(filters, select.dataset.schedule)) return;
    filters[select.dataset.schedule] = select.value;
    refresh(select.dataset.schedule);
  });

  function filter(key, label, values) {
    return `<label>${label}<select data-schedule="${key}">
      <option value="">All ${key === 'status' ? 'statuses' : key + 's'}</option>
      ${values.map(value => `<option value="${esc(value)}"${filters[key] === value ? ' selected' : ''}>${esc(value)}</option>`).join('')}
    </select></label>`;
  }

  function warnings(row) {
    if (!row.session.instructor || row.session.status !== 'Scheduled') return '';
    return model.check(row.request, row.session, row.session.instructor)
      .map(text => `<strong class="sch-alert">${esc(text)}</strong>`).join('');
  }

  return function agenda() {
    const { students, requests, areas, instructors } = model.state;
    const names = new Map(students.map(student => [student.id, student.name]));
    const mondayOffset = (new Date(cursor).getUTCDay() + 6) % 7;
    const first = mode === 'week' ? cursor - mondayOffset * day : cursor;
    const until = first + (mode === 'week' ? 7 : 1) * day;
    const range = dateFormat.formatRange(first, until - day);
    const rows = [];
    for (const request of requests) {
      for (const session of request.sessions) {
        if (session.status === 'Draft') continue;
        const start = Date.parse(`${session.date}T${session.time}:00Z`) / 60000;
        rows.push({ request, session, start, end: start + session.hours * 60 });
      }
    }
    const dates = new Map();
    let count = 0;
    for (const row of rows.sort((a, b) => a.start - b.start)) {
      const { request, session, start } = row;
      if (!(start * 60000 >= first && start * 60000 < until) ||
          (filters.area && filters.area !== request.area) ||
          (filters.instructor && filters.instructor !== session.instructor) ||
          (filters.status && filters.status !== session.status &&
            !(filters.status === 'Reschedule requested' && request.status === filters.status))) continue;
      const instructor = session.instructor || 'Unassigned';
      if (!dates.has(session.date)) dates.set(session.date, new Map());
      const groups = dates.get(session.date);
      if (!groups.has(instructor)) groups.set(instructor, []);
      groups.get(instructor).push(`<button type="button" class="sch-session" data-schedule="open"
          data-booking="${esc(request.id)}" data-session="${esc(session.id)}">
        <span><b>${esc(session.time)}</b><small>${esc(String(session.hours))} h</small></span>
        <span><b>${esc(names.get(request.studentId) || 'Unknown student')}</b>
          <small>${esc(request.area)} &middot; ${esc(request.pkg)} &middot; ${esc(request.id)}</small></span>
        <span class="sch-status">${esc(session.status)}
          ${request.status === 'Reschedule requested' ? '<strong class="sch-alert">Reschedule requested</strong>' : ''}
          ${warnings(row)}</span>
        <span aria-hidden="true">&rsaquo;</span>
      </button>`);
      count++;
    }
    const content = Array.from(dates, ([date, groups]) => `<section class="sch-date">
      <h2><time datetime="${esc(date)}">${dateFormat.format(Date.parse(date))}</time></h2>
      ${Array.from(groups, ([name, cards]) => `<div class="sch-group"><h3>${esc(name)}</h3>
        <div>${cards.join('')}</div></div>`).join('')}
    </section>`).join('');
    const filtered = Object.values(filters).some(Boolean);
    return `<div class="sch-board">
      <div class="sch-heading"><h1>Schedule board</h1>
        <div role="group" aria-label="Schedule view">
          <button type="button" data-schedule="week" aria-pressed="${mode === 'week'}">Week</button>
          <button type="button" data-schedule="day" aria-pressed="${mode === 'day'}">Day</button>
        </div>
      </div>
      <div class="sch-nav">
        <button type="button" data-schedule="prev" aria-label="Previous ${mode}">&lsaquo;</button>
        <div role="status"><b>${range}</b><small>${count} session${count === 1 ? '' : 's'}</small></div>
        <button type="button" data-schedule="next" aria-label="Next ${mode}">&rsaquo;</button>
      </div>
      <div class="sch-filters">
        ${filter('area', 'Area', areas)}
        ${filter('instructor', 'Instructor', instructors.map(person => person.name))}
        ${filter('status', 'Status', ['Scheduled', 'Completed', 'Cancelled', 'No-show', 'Reschedule requested'])}
        ${filtered ? '<button type="button" data-schedule="clear">Clear filters</button>' : ''}
      </div>
      ${content || `<p class="sch-empty">${filtered ? 'No matching sessions. Clear filters or choose another date.' : `No sessions this ${mode}. Choose another date.`}</p>`}
    </div>`;
  };
})();
