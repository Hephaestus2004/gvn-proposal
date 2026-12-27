function renderSettings() {
  const { areas, packages, instructors, buffer, template } = model.state;

  function numberField(label, name, value, min, step = 1) {
    return `<label>${label}<input type="number" name="${name}" required
      min="${min}" step="${step}" value="${esc(value)}"></label>`;
  }

  function choices(label, key, options, instructor, index) {
    return `<div role="group" aria-label="${label}">
      <strong>${label}</strong>
      <div class="row" data-options="${key}" data-index="${index}">
        ${options.map(option => `<label class="row">
          <input type="checkbox" name="${key}-${index}" value="${esc(option)}"
            ${instructor[key].includes(option) ? 'checked' : ''}>${esc(option)}</label>`).join('')}
      </div>
    </div>`;
  }

  return `<div class="stack" style="overflow-wrap:anywhere">
    <header>
      <p class="eyebrow">SafeStart / Mock workspace</p>
      <h1>Settings</h1>
      <p class="muted">Rates and scheduling rules are provisional. Save changes to apply them to the mock.</p>
    </header>
    <section class="panel stack">
      <h2>Areas and municipalities</h2>
      <ul class="row" data-area-list aria-live="polite">
        ${areas.map(area => `<li>${esc(area)}</li>`).join('')}
      </ul>
      <form class="row" data-add-area>
        <label>New area<input name="area" required></label>
        <button class="secondary" type="submit">Add area</button>
      </form>
      <p class="muted">Add an area, then select the instructors who cover it below.</p>
    </section>
    <form class="stack" data-settings-form>
      <section class="panel stack">
        <h2>Packages and pricing</h2>
        <div class="grid">
          ${packages.map((pkg, i) => `<div class="stack" role="group" aria-labelledby="package-${i}">
            <h3 id="package-${i}">${esc(pkg.name)}</h3>
            ${numberField('Duration (hours)', `hours-${i}`, pkg.hours, 0, 'any')}
            ${numberField('Sessions', `count-${i}`, pkg.count, 1)}
            ${numberField('Package price (PHP)', `price-${i}`, pkg.price, 0, '0.01')}
          </div>`).join('')}
        </div>
      </section>
      <section class="panel stack">
        <h2>Instructor capabilities</h2>
        <p class="muted">These choices guide suggestions. An admin still assigns each instructor.</p>
        ${instructors.map((person, i) => `<details>
          <summary>${esc(person.name)}</summary>
          <div class="stack">
            ${choices('Areas', 'areas', areas, person, i)}
            ${choices('Vehicles', 'vehicles', ['Own car', 'Rental'], person, i)}
            ${choices('Transmissions', 'transmissions', ['Automatic', 'Manual'], person, i)}
          </div>
        </details>`).join('')}
      </section>
      <section class="panel stack">
        <h2>Scheduling and notifications</h2>
        ${numberField('Travel buffer between sessions (minutes)', 'buffer', buffer, 0)}
        <label>Notification template<textarea name="template" rows="5" required>${esc(template)}</textarea></label>
        <p class="muted">Preview only. No messages are sent.</p>
      </section>
      <div class="row"><button type="submit" class="primary">Save changes</button></div>
    </form>
    <div class="grid">
      <section class="panel stack">
        <h2>Payment statuses</h2>
        <p class="muted">Admins record status manually. This mock does not process payments.</p>
        <ul>${model.payments.map(status => `<li>${esc(status)}</li>`).join('')}</ul>
      </section>
      <section class="panel stack">
        <h2>Outbound mirrors</h2>
        <p><strong>Google Calendar</strong><br>Session schedule (mock)</p>
        <p><strong>Google Sheets</strong><br>Booking records (mock)</p>
        <p class="muted">Neither service is connected. No data leaves the mock.</p>
      </section>
    </div>
    <section class="panel stack">
      <h2>Reset mock data</h2>
      <p>Restore all sample records and settings. This discards saved and unsaved changes.</p>
      <div class="row"><button type="button" class="secondary" data-reset-mock>Reset mock data</button></div>
    </section>
  </div>`;
}

document.addEventListener('submit', event => {
  const form = event.target;
  if (!form.matches('#settings-view form:is([data-add-area], [data-settings-form])')) return;
  event.preventDefault();

  const view = form.closest('#settings-view');
  const list = view.querySelector('[data-area-list]');
  const areas = Array.from(list.children, item => item.textContent);
  const input = view.querySelector('[data-add-area] input');
  const area = input.value.trim();

  // Stage coverage in the form so adding an area never clears other edits.
  if (form.matches('[data-add-area]') || area) {
    if (!area || areas.some(value => value.toLowerCase() === area.toLowerCase())) {
      input.focus();
      toast(area ? 'That area is already listed.' : 'Enter an area name.');
      return;
    }
    areas.push(area);
    const item = document.createElement('li');
    item.textContent = area;
    list.append(item);
    view.querySelectorAll('[data-options="areas"]').forEach(group => {
      group.insertAdjacentHTML('beforeend', `<label class="row"><input type="checkbox"
        name="areas-${group.dataset.index}" value="${esc(area)}">${esc(area)}</label>`);
    });
    input.value = '';
    if (form.matches('[data-add-area]')) {
      toast('Area added. Save changes to keep it.');
      return;
    }
  }

  const data = new FormData(form);
  try {
    model.settings({
      areas,
      packages: model.state.packages.map(({ name }, i) => ({
        name,
        hours: Number(data.get(`hours-${i}`)),
        count: Number(data.get(`count-${i}`)),
        price: Number(data.get(`price-${i}`))
      })),
      instructors: model.state.instructors.map(({ name }, i) => ({
        name,
        areas: data.getAll(`areas-${i}`),
        vehicles: data.getAll(`vehicles-${i}`),
        transmissions: data.getAll(`transmissions-${i}`)
      })),
      buffer: Number(data.get('buffer')),
      template: data.get('template')
    });
  } catch (error) {
    toast(error.message);
    return;
  }
  render();
  toast('Settings saved.');
});

document.addEventListener('click', event => {
  if (!event.target.closest('#settings-view [data-reset-mock]')) return;
  if (!window.confirm('Restore all sample records and settings? All mock changes will be lost.')) return;
  model.reset();
  render();
  toast('Mock data restored.');
});
