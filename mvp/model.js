const model = (() => {
  'use strict';
  const key = 'gvn.safestart.mock.v1';
  const payments = Object.freeze(['Not verified', 'Reservation verified', 'Full payment verified', 'Balance settled']);
  const vehicles = ['Own car', 'Rental'];
  const transmissions = ['Automatic', 'Manual'];
  const pending = ['New', 'Needs review', 'Ready to confirm'];
  const live = ['Confirmed', 'Active', 'Reschedule requested'];
  const now = () => new Date().toISOString();

  function requireValid(ok, message) {
    if (!ok) throw new Error(message);
  }

  function text(value, field) {
    requireValid(typeof value === 'string' && value.trim(), `${field} is required.`);
    return value.trim();
  }

  // Treat local lesson times as wall-clock minutes, independent of browser timezone.
  function start({ date, time }) {
    if (typeof date !== 'string' || typeof time !== 'string') return NaN;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) return NaN;
    const ms = Date.parse(`${date}T${time}:00Z`);
    return Number.isFinite(ms) && new Date(ms).toISOString().startsWith(date) ? ms / 60000 : NaN;
  }

  function drafts(id, pkg, date, time) {
    const first = start({ date, time });
    requireValid(Number.isFinite(first), 'Choose a valid date and time.');
    // Consecutive days are editable suggestions, not held slots.
    return Array.from({ length: pkg.count }, (_, i) => ({
      id: `${id}-${i + 1}`, date: new Date((first + i * 1440) * 60000).toISOString().slice(0, 10),
      time, hours: pkg.hours / pkg.count, instructor: '', status: 'Draft'
    }));
  }

  function event(id, from, to, reason, actor = 'Admin', at = now()) {
    return { id, at, from, to, reason, actor };
  }

  function preview(data, request) {
    const student = data.students.find(s => s.id === request.studentId);
    const fields = {
      name: student.name, student: student.name, booker: student.booker, id: request.id,
      status: request.status, schedule: request.sessions.map(s =>
        `${s.date} ${s.time} (${s.hours}h, ${s.instructor || 'unassigned'}, ${s.status})`).join('; ')
    };
    return 'Queued (mock): ' + data.template.replace(/\{(name|student|booker|id|status|schedule)\}/g, (_, k) => fields[k]);
  }

  function seed() {
    const areas = ['Metro Manila', 'Rizal', 'Cavite', 'Laguna'];
    const data = {
      students: [], requests: [], events: [], areas, buffer: 30,
      template: 'Hello {booker}, {id} for {student}: {status}. {schedule}',
      packages: [
        { name: 'O1', hours: 5, count: 1, price: 3500 },
        { name: 'O1+', hours: 10, count: 2, price: 7000 },
        { name: 'O2', hours: 15, count: 3, price: 9900 }
      ],
      instructors: [
        { name: 'Instructor A', areas: areas.slice(0, 2), vehicles: ['Own car'], transmissions: [...transmissions] },
        { name: 'Instructor B', areas: [areas[0]], vehicles: ['Rental'], transmissions: ['Automatic'] },
        ...['Instructor C', 'Instructor D'].map(name => ({ name, areas: [...areas], vehicles: [...vehicles], transmissions: [...transmissions] }))
      ]
    };
    function add(name, booker, area, pickup, pkg, vehicle, transmission, day, time, payment, status, instructor = '') {
      const n = 1001 + data.students.length;
      const id = `R-${n}`;
      const studentId = `S-${n}`;
      data.students.push({ id: studentId, name, booker: booker || name, area, pickup, email: `student${n}@example.com` });
      const submitted = new Date(Date.UTC(2026, 11, 26, 15 - (n - 1001))).toISOString();
      const sessions = drafts(id, data.packages.find(p => p.name === pkg), `2027-01-${day}`, time);
      const r = { id, studentId, area, vehicle, transmission, pkg, payment, status, submitted, sessions, mirror: 'Not ready', notification: 'Not queued' };
      data.requests.push(r);
      const log = (from, to, reason, actor = 'Admin') => data.events.push(event(id, from, to, reason, actor,
        new Date(Date.parse(submitted) + step++ * 60000).toISOString()));
      let step = 0;
      log('', 'New', 'Request received', 'Booking form');
      if (payment !== payments[0]) {
        log(payments[0], payment, 'Payment status recorded');
        log('New', 'Ready to confirm', 'Payment verified');
      }
      if (status === 'Needs review') log('New', status, 'Clarify pickup point');
      if (instructor) {
        sessions.forEach(s => Object.assign(s, { instructor, status: 'Scheduled' }));
        log('Ready to confirm', 'Confirmed', `Schedule approved with ${instructor}`);
        if (status === 'Reschedule requested') log('Confirmed', status, 'Booker requested a later start');
        r.mirror = n === 1007 ? 'Exception' : 'Ready';
        r.notification = preview(data, r);
      }
    }
    add('Maria Santos', '', 'Metro Manila', 'Makati City', 'O1', 'Own car', 'Automatic', '08', '08:00', payments[1], 'Ready to confirm');
    add('Paolo Reyes', 'Ana Reyes', 'Rizal', 'Cainta', 'O1+', 'Rental', 'Manual', '10', '13:00', payments[0], 'Needs review');
    add('Rina Villanueva', '', 'Rizal', 'Antipolo', 'O1', 'Own car', 'Automatic', '09', '08:00', payments[2], 'Confirmed', 'Instructor A');
    add('James Dela Cruz', '', 'Metro Manila', 'Quezon City', 'O1', 'Rental', 'Automatic', '08', '13:15', payments[0], 'New');
    add('Nina Garcia', '', 'Cavite', 'Dasmarinas', 'O2', 'Own car', 'Manual', '12', '09:00', payments[1], 'Ready to confirm');
    add('Leo Bautista', 'Mia Bautista', 'Laguna', 'Santa Rosa', 'O1', 'Own car', 'Automatic', '14', '14:00', payments[0], 'Needs review');
    add('Iris Lim', '', 'Metro Manila', 'Pasig', 'O1', 'Rental', 'Automatic', '08', '08:00', payments[2], 'Confirmed', 'Instructor B');
    add('Carlo Tan', '', 'Rizal', 'Taytay', 'O1+', 'Rental', 'Manual', '10', '13:00', payments[1], 'Reschedule requested', 'Instructor C');
    add('Lara Mendoza', '', 'Laguna', 'Calamba', 'O2', 'Rental', 'Automatic', '12', '08:00', payments[3], 'Confirmed', 'Instructor D');
    data.events.sort((a, b) => b.at.localeCompare(a.at));
    return data;
  }

  const state = JSON.parse(localStorage.getItem(key) || 'null') || seed();

  function save(changes, ...events) {
    const next = { ...state, ...changes };
    if (events.length) next.events = [...events.reverse(), ...state.events];
    localStorage.setItem(key, JSON.stringify(next));
    Object.assign(state, next);
  }

  function addStudent({ name, booker, email, area, pickup }) {
    requireValid(state.areas.includes(area), 'Unknown area.');
    const student = { id: `S-${1001 + state.students.length}`, name: text(name, 'Student'), booker: text(booker, 'Booker'),
      email: text(email, 'Email'), area, pickup: text(pickup, 'Pickup') };
    requireValid(/^[^\s@]+@[^\s@]+$/.test(student.email), 'Invalid email.');
    save({ students: [...state.students, student] });
    return student;
  }

  function create({ studentId, area, vehicle, transmission, pkg, date, time }) {
    const plan = state.packages.find(p => p.name === pkg);
    requireValid(state.students.some(s => s.id === studentId), 'Unknown student.');
    requireValid(plan && state.areas.includes(area) && vehicles.includes(vehicle) && transmissions.includes(transmission), 'Invalid booking details.');
    const id = `R-${1001 + state.requests.length}`;
    const r = { id, studentId, area, vehicle, transmission, pkg, payment: payments[0], status: 'New', submitted: now(),
      sessions: drafts(id, plan, date, time), mirror: 'Not ready', notification: 'Not queued' };
    save({ requests: [r, ...state.requests] }, event(id, '', 'New', 'Request received', 'Booking form', r.submitted));
    return r;
  }

  function check(request, session, candidateName) {
    const candidate = state.instructors.find(i => i.name === candidateName);
    if (!candidate) return ['Select a valid instructor.'];
    const reasons = [];
    if (!candidate.areas.includes(request.area)) reasons.push(`${request.area} not covered`);
    if (!candidate.vehicles.includes(request.vehicle)) reasons.push(`${request.vehicle} not supported`);
    if (!candidate.transmissions.includes(request.transmission)) reasons.push(`${request.transmission} transmission not supported`);
    const a = start(session);
    if (!Number.isFinite(a) || !Number.isFinite(session.hours) || session.hours <= 0) return [...reasons, 'Invalid schedule'];
    const end = a + session.hours * 60;
    // Substitute the entire proposed schedule so sibling edits are checked together.
    for (const r of [request, ...state.requests.filter(r => r.id !== request.id)]) {
      for (const other of r.sessions) {
        if (other.id === session.id || !(other.status === 'Scheduled' || (r === request && other.status === 'Draft'))) continue;
        const sameInstructor = other.instructor === candidateName;
        if (!sameInstructor && r.studentId !== request.studentId) continue;
        const b = start(other);
        const gap = Math.max(b - end, a - (b + other.hours * 60));
        const slot = `${other.id} (${other.date} ${other.time}, ${other.hours} h)`;
        if (gap < 0) reasons.push(`${r.studentId === request.studentId ? 'Student' : 'Instructor'} overlap with ${slot}`);
        else if (sameInstructor && gap < state.buffer) reasons.push(`Travel buffer of ${state.buffer} min required near ${slot}`);
      }
    }
    return reasons;
  }

  function update(id, action, payload = {}) {
    const original = state.requests.find(r => r.id === id);
    requireValid(original, 'Unknown request.');
    const r = { ...original, sessions: original.sessions.map(s => ({ ...s })) };
    const events = [];
    const log = (from, to, reason) => events.push(event(id, from, to, reason));
    const isPending = pending.includes(r.status);
    const isLive = live.includes(r.status);
    const session = r.sessions.find(s => s.id === payload.sessionId);
    const reason = () => text(payload.reason, 'Reason');
    const activeStatus = () => r.sessions.some(s => ['Completed', 'No-show'].includes(s.status)) ? 'Active' : 'Confirmed';
    function approve(s, proposal) {
      const { date, time, instructor } = proposal;
      Object.assign(s, { date, time, instructor, status: 'Scheduled' });
    }
    function validate(s) {
      const reasons = check(r, s, s.instructor);
      requireValid(!reasons.length, `${s.id}: ${reasons.join('; ')}`);
    }
    let detail;
    switch (action) {
      case 'payment':
        requireValid(payments.includes(payload.payment), 'Invalid payment status.');
        log(r.payment, payload.payment, 'Payment status recorded manually');
        r.payment = payload.payment;
        if (isPending && r.payment !== payments[0]) r.status = 'Ready to confirm';
        else if (r.status === 'Ready to confirm') r.status = 'Needs review';
        detail = `Payment: ${r.payment}`;
        break;
      case 'clarify':
        requireValid(isPending, 'Only pending requests can be clarified.');
        r.status = 'Needs review';
        detail = reason();
        r.notification = `Queued (mock): Clarification requested for ${id}: ${detail}`;
        break;
      case 'confirm': {
        requireValid(isPending && r.payment !== payments[0], 'Confirmation requires a pending request and verified payment.');
        const proposals = payload.sessions;
        requireValid(Array.isArray(proposals) && proposals.length === r.sessions.length, 'Approve every session.');
        for (const s of r.sessions) {
          const proposal = proposals.find(p => p.id === s.id);
          requireValid(proposal && (proposal.hours === undefined || proposal.hours === s.hours), 'Invalid session or duration.');
          approve(s, proposal);
        }
        for (const s of r.sessions) {
          validate(s);
          log('Draft', 'Scheduled', `${s.id} approved for ${s.date} ${s.time} with ${s.instructor}`);
        }
        r.status = 'Confirmed';
        detail = 'Schedule approved: ' + r.sessions.map(s => `${s.id} ${s.date} ${s.time} ${s.instructor}`).join('; ');
        break;
      }
      case 'requestChange':
        requireValid(['Confirmed', 'Active'].includes(r.status), 'No confirmed schedule to change.');
        r.status = 'Reschedule requested';
        detail = reason();
        break;
      case 'reschedule':
      case 'complete':
      case 'noShow': {
        requireValid(isLive && session?.status === 'Scheduled', 'Select a scheduled session.');
        const before = `${session.date} ${session.time} ${session.instructor}`;
        if (action === 'reschedule') {
          approve(session, payload);
          validate(session);
          detail = `${session.id}: ${before} to ${session.date} ${session.time} ${session.instructor}. ${reason()}`;
          r.status = activeStatus();
        } else {
          session.status = action === 'complete' ? 'Completed' : 'No-show';
          detail = `${session.id}: ${session.status}. ${reason()}`;
          if (!r.sessions.some(s => s.status === 'Scheduled')) {
            r.status = r.sessions.some(s => s.status === 'No-show') ? 'No-show' : 'Completed';
          } else if (r.status !== 'Reschedule requested') r.status = activeStatus();
        }
        log('Scheduled', session.status, detail);
        break;
      }
      case 'cancel':
        requireValid(isPending || isLive, 'Request already closed.');
        detail = reason();
        r.status = 'Cancelled';
        for (const s of r.sessions) {
          if (['Draft', 'Scheduled'].includes(s.status)) {
            log(s.status, 'Cancelled', `${s.id}: ${detail}`);
            s.status = 'Cancelled';
          }
        }
        break;
      case 'sync':
        requireValid(r.mirror !== 'Not ready', 'No schedule to mirror.');
        log(r.mirror, 'Synced', 'Simulated Calendar and Sheets sync');
        r.mirror = 'Synced';
        break;
      default: throw new Error('Unknown action.');
    }
    if (['confirm', 'reschedule', 'complete', 'noShow', 'cancel'].includes(action)) {
      if (isLive || action === 'confirm') r.mirror = 'Ready';
      r.notification = preview(state, r);
    }
    if (original.status !== r.status || !events.length) log(original.status, r.status, detail);
    save({ requests: state.requests.map(item => item === original ? r : item) }, ...events);
    return r;
  }

  function settings({ buffer, template, packages, areas, instructors }) {
    function list(values, field, allowed) {
      requireValid(Array.isArray(values) && values.length, `Missing ${field}.`);
      const names = values.map(v => text(v, field));
      requireValid(new Set(names).size === names.length && (!allowed || names.every(v => allowed.includes(v))), `Invalid or duplicate ${field}.`);
      return names;
    }
    requireValid(Number.isSafeInteger(buffer) && buffer >= 0, 'Invalid buffer in minutes.');
    template = text(template, 'Template');
    areas = list(areas, 'areas');
    packages = packages.map(({ name, hours, count, price }) => {
      requireValid(Number.isFinite(hours) && hours > 0 && Number.isSafeInteger(count) && count > 0 && count <= 30 && Number.isFinite(price) && price >= 0, 'Check package values. Use 1 to 30 sessions.');
      return { name: text(name, 'Package'), hours, count, price };
    });
    instructors = instructors.map(i => ({ name: text(i.name, 'Instructor'), areas: list(i.areas, 'areas', areas),
      vehicles: list(i.vehicles, 'vehicles', vehicles), transmissions: list(i.transmissions, 'transmissions', transmissions) }));
    list(packages.map(p => p.name), 'packages');
    const names = list(instructors.map(i => i.name), 'instructors');
    requireValid(!state.requests.some(r => r.sessions.some(s => s.status === 'Scheduled' && !names.includes(s.instructor))), 'Reassign scheduled sessions before removing an instructor.');
    save({ buffer, template, packages, areas, instructors }, event('Settings', `${state.buffer} min`, `${buffer} min`, 'Mock settings updated'));
  }

  return { state, payments, addStudent, create, check, update, settings, reset: () => save(seed()) };
})();
