'use strict';
const $ = selector => document.querySelector(selector);
const db = model.state;
const dialog = $('dialog');
const student = id => db.students.find(s => s.id === id);
const request = id => db.requests.find(r => r.id === id);
const pending = r => r.sessions.some(s => s.status === 'Draft');
const esc = value => String(value).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const date = iso => new Date(iso).toLocaleDateString('en-GB', {day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const stamp = iso => new Date(iso).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Manila'})+' PHT';
const options = (items, selected) => items.map(v => `<option ${v===selected?'selected':''}>${esc(v)}</option>`).join('');
const select = (label,key,items,value) => `<label>${label}<select name="${key}">${options(items,value)}</select></label>`;
const field = (label,key,type='text',value='') => `<label>${label}<input required name="${key}" type="${type}" value="${esc(value)}"></label>`;
const action = (key,text,id='',cls='secondary') => `<button type="button" class="${cls}" data-act="${key}" data-id="${esc(id)}">${text}</button>`;
const badge = text => `<span class="badge" data-status="${esc(text)}">${esc(text)}</span>`;
const empty = text => `<p class="muted empty">${text}</p>`;
const icons = {
  Home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z', Requests:'M4 4h16v16H4z M8 9h8M8 14h5',
  Schedule:'M3 5h18v16H3z M7 3v4m10-4v4M3 10h18M8 15h2m4 0h2',
  Students:'M3 21v-2a6 6 0 0 1 12 0v2M9 11a4 4 0 1 1 0-8 4 4 0 1 1 0 8M16 4a4 4 0 0 1 0 7m2 3q4 1 3 7',
  Settings:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zM13 14h4v6h-4z',
  Dark:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z', Light:'M12 7a5 5 0 1 0 .01 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
};
const icon = key => `<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${icons[key]}"/></svg>`;
const pages = {Home:home,Requests:queue,Schedule:renderSchedule,Students:students,Settings:renderSettings};
let page = 'Home', filter = 'All requests', query = '', current, toastTimer;
$('nav').innerHTML = Object.keys(pages).map(key => action('page',icon(key)+key,key,'nav-item')).join('');
function themeButton() {
  const next = document.documentElement.dataset.theme === 'dark' ? 'Light' : 'Dark';
  $('#theme').innerHTML = icon(next);
  $('#theme').title = `Switch to ${next.toLowerCase()} mode`;
  $('#theme').setAttribute('aria-label',$('#theme').title);
}
$('#theme').onclick = () => {
  const root = document.documentElement;
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem('gvn.theme',root.dataset.theme);
  themeButton();
};
function toast(message) {
  clearTimeout(toastTimer);
  $('#toast').textContent = message;
  toastTimer = setTimeout(()=>$('#toast').textContent='',3000);
}
function render() {
  $('main').id = page.toLowerCase()+'-view';
  $('main').innerHTML = pages[page]();
  document.querySelectorAll('.nav-item').forEach(b=>b.setAttribute('aria-current',b.dataset.id===page?'page':'false'));
}
function go(key, status='All requests') {
  page=key; filter=status; query='';
  render(); window.scrollTo(0,0);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches) $('main').animate([{opacity:.6,transform:'translateY(5px)'},{opacity:1,transform:'none'}],180);
}
function timeline(events) {
  return events.map(e=>{
    const title=e.from==='Scheduled'&&e.to==='Scheduled'?'Session rescheduled':
      e.from&&e.from!==e.to?`${esc(e.from)} &rarr; ${esc(e.to)}`:esc(e.to);
    return `<article class="event"><strong>${title}</strong><p>${esc(e.reason)}</p><small>${esc(e.id)} &middot; ${esc(e.actor)} &middot; ${stamp(e.at)}</small></article>`;
  }).join('') || empty('No activity yet.');
}
function bookingRow(r,session) {
  const p=student(r.studentId), s=session || r.sessions.find(s=>['Scheduled','Draft'].includes(s.status)) || r.sessions[0];
  return `<button class="booking" data-act="open" data-id="${r.id}" data-session="${session?.id||''}">
    <span class="initials">${esc(p.name.split(/\s+/).slice(0,2).map(x=>x[0]).join(''))}</span>
    <span><strong>${esc(p.name)}</strong> <small>${r.id}</small><small class="block">${esc(r.area)} &middot; ${esc(r.pkg)} &middot; ${s.status==='Draft'?'Proposed: ':''}${date(s.date)}, ${s.time}</small>
    <small class="block">${session?esc(s.instructor):esc(r.payment)+(p.name!==p.booker?' &middot; Booker: '+esc(p.booker):'')}</small></span>
    ${badge(r.status)}<span class="arrow" aria-hidden="true">&rsaquo;</span></button>`;
}
const filters = {
  'All requests':()=>true,'Awaiting review':pending,'Payment pending':r=>pending(r)&&r.payment===model.payments[0],
  'Sync exceptions':r=>r.mirror==='Exception','Scheduling conflict':r=>r.sessions.some(s=>s.status==='Scheduled'?model.check(r,s,s.instructor).length:s.status==='Draft'&&db.instructors.every(i=>model.check(r,s,i.name).length))
};
for(const key of ['New','Needs review','Ready to confirm','Confirmed','Reschedule requested','Active','Completed','Cancelled','No-show']) filters[key]=r=>r.status===key;
function home() {
  const upcoming=db.requests.flatMap(r=>r.sessions.filter(s=>s.status==='Scheduled').map(s=>({r,s}))).sort((a,b)=>(a.s.date+a.s.time).localeCompare(b.s.date+b.s.time));
  const review=db.requests.filter(r=>pending(r)||r.status==='Reschedule requested');
  return `<section class="welcome"><h1>Operations desk</h1><p>Welcome back, Kim. ${review.length} requests need your attention.</p>
    ${action('new','+ New request','','primary')}</section>
    <div class="metrics">${['New','Payment pending','Reschedule requested','Sync exceptions'].map(k=>action('filter',`<b>${db.requests.filter(filters[k]).length}</b>${k}`,k,'metric')).join('')}</div>
    <div class="columns"><div class="stack"><section class="panel"><div class="spread"><h2>Requests to review</h2>${action('page','View all &rarr;','Requests','link')}</div>
    ${review.slice(0,5).map(r=>bookingRow(r)).join('')||empty('All caught up.')}</section>
    <section class="panel"><h2>Recent activity</h2>${timeline(db.events.slice(0,4))}</section></div>
    <section class="panel"><div class="spread"><h2>Upcoming sessions (${upcoming.length})</h2>${action('page','Schedule &rarr;','Schedule','link')}</div>
    ${upcoming.slice(0,6).map(({r,s})=>bookingRow(r,s)).join('')||empty('Confirm a request to schedule a lesson.')}</section></div>`;
}
function matches() {
  return db.requests.filter(r=>filters[filter](r)&&[r.id,r.area,r.pkg,student(r.studentId).name,student(r.studentId).booker].join(' ').toLowerCase().includes(query.toLowerCase()));
}
function results() { return matches().map(r=>bookingRow(r)).join('')||empty('No requests match. Try another status or name.'); }
function queue() {
  return `<div class="stack"><div class="spread"><h1>Request queue</h1><div class="row">${action('export','Export CSV')}${action('new','+ New request','','primary')}</div></div>
    <div class="grid"><label>Search<input id="search" type="search" placeholder="Student, booker, area or ID" value="${esc(query)}"></label>${select('Filter','filter',Object.keys(filters),filter)}</div>
    <section class="panel" id="results">${results()}</section></div>`;
}
function exportView() {
  const rows=matches().map(r=>[r.id,student(r.studentId).name,student(r.studentId).booker,r.area,r.pkg,r.status,r.payment,r.sessions.map(s=>`${s.date} ${s.time}`).join('; ')]);
  if(!rows.length) return toast('No matching requests to export.');
  rows.unshift(['ID','Student','Booker','Area','Package','Status','Payment status','Sessions']);
  const csv=rows.map(row=>row.map(x=>'"'+(/^[\s=+@-]/.test(x)?"'":'')+x.replaceAll('"','""')+'"').join(',')).join('\r\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='mock-requests.csv'; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function students() {
  return `<div class="stack"><div class="spread"><h1>Students</h1>${action('add','+ Add student','','primary')}</div><div class="people">${db.students.map(p=>`<button class="panel person" data-act="profile" data-id="${p.id}"><strong>${esc(p.name)}</strong><small>${esc(p.area)} &middot; ${p.id}</small><span>Booker: ${esc(p.booker)}</span><span class="link">Open record &rarr;</span></button>`).join('')}</div></div>`;
}
function show(title,html) {
  $('#title').textContent=title; $('#content').innerHTML=html; $('#error').textContent='';
  if(!dialog.open) dialog.showModal();
  dialog.scrollTop=0; $('#close').focus({preventScroll:true});
}
$('#close').onclick=()=>dialog.close();
const contact = p=>`<p>Booker: ${esc(p.booker)}<br>${esc(p.email)}<br>Pickup: ${esc(p.pickup)}, ${esc(p.area)}</p>`;
function profile(id) {
  const p=student(id), records=db.requests.filter(r=>r.studentId===id);
  show(p.name,`${contact(p)}${action('new','New request',id,'primary')}<h3>Booking history</h3>${records.map(r=>bookingRow(r)).join('')||empty('No bookings yet.')}<details><summary>Activity</summary>${timeline(db.events.filter(e=>records.some(r=>r.id===e.id)))}</details>`);
}
function addStudent(next) {
  show('Add student',`<form class="stack" data-form="student" data-next="${next}"><p class="muted">Use fictional details only. Saved in this browser.</p>
    ${field('Student name','name')}<label>Booker if different<input name="booker"></label>${field('Email','email','email')}${select('Area','area',db.areas)}${field('Pickup location','pickup')}<button class="primary">Save student</button></form>`);
}
function newRequest(id) {
  show('New request',`<form class="stack" data-form="create"><p class="muted">Mock booking form. A request does not reserve a slot.</p>
    <label>Student<select name="studentId">${db.students.map(p=>`<option value="${p.id}" ${id===p.id?'selected':''}>${esc(p.name)} (${p.id})</option>`).join('')}</select></label>
    ${action('add','+ Add a new student','new','link')}
    <label>Package<select name="pkg">${db.packages.map(p=>`<option value="${esc(p.name)}">${esc(p.name)} · ${p.hours} hours · ${p.count} session(s)</option>`).join('')}</select></label>
    <div class="grid">${select('Vehicle','vehicle',['Own car','Rental'])}${select('Transmission','transmission',['Automatic','Manual'])}</div>
    <div class="grid">${field('Preferred date','date','date','2027-01-08')}${field('Start time','time','time','09:00')}</div><button class="primary">Create request</button></form>`);
}
const labels={clarify:'Request clarification',cancel:'Cancel booking',requestChange:'Log change request',complete:'Complete session',noShow:'Mark no-show',reschedule:'Reschedule'};
function editor(s) {
  return `<fieldset data-slot="${s.id}" class="stack"><legend>${s.id} · ${+s.hours.toFixed(2)} h</legend>
    <div class="grid">${field('Date','date','date',s.date)}${field('Start','time','time',s.time)}</div>
    ${select('Instructor','instructor',['Choose instructor',...db.instructors.map(i=>i.name)],s.instructor)}<div class="checks" aria-live="polite"></div></fieldset>`;
}
function proposals(form) {
  const r=request(current);
  return r.sessions.map(s=>{
    const el=form.querySelector(`[data-slot="${s.id}"]`);
    if(!el) return s;
    const {date,time,instructor}=el.elements;
    return {...s,date:date.value,time:time.value,instructor:instructor.selectedIndex?instructor.value:''};
  });
}
function eligibility(form) {
  const r={...request(current),sessions:proposals(form)};
  form.querySelectorAll('[data-slot]').forEach(el=>{
    const s=r.sessions.find(x=>x.id===el.dataset.slot);
    const checks=el.querySelector('.checks');
    if(!s.date||!s.time) {
      checks.textContent='Enter a date and start time to check availability.';
      return;
    }
    const eligible=[],blocked=[];
    for(const i of db.instructors) {
      const reasons=model.check(r,s,i.name);
      if(!reasons.length) eligible.push(i.name);
      else blocked.push(`<small><strong>${esc(i.name)}:</strong> ${esc(reasons.join('; '))}</small>`);
    }
    const hint=!eligible.length?'No instructor available. Try another date or start time.':
      s.instructor&&!eligible.includes(s.instructor)?'Choose an eligible instructor or change the time.':'';
    checks.innerHTML=`${hint?`<strong>${hint}</strong>`:''}${eligible.length?`<small class="eligible">Eligible: ${esc(eligible.join(', '))}</small>`:''}${blocked.join('')}`;
  });
}
function openRequest(id,sessionId) {
  current=id;
  const r=request(id),p=student(r.studentId),draft=pending(r),live=r.sessions.some(s=>s.status==='Scheduled');
  const selected=r.sessions.find(s=>s.id===sessionId)||r.sessions.find(s=>s.status==='Scheduled')||r.sessions[0];
  const events=db.events.filter(e=>e.id===id);
  const change=r.status==='Reschedule requested'&&events.find(e=>e.to===r.status&&e.from!==r.status);
  show(id,`<div class="spread">${action('profile',esc(p.name),p.id,'link')}${badge(r.status)}</div>
    ${draft?'<p><strong>Request only.</strong> No time is reserved until you approve the schedule.</p>':''}
    ${change?`<p><strong>Change requested:</strong> ${esc(change.reason)}<br>The schedule is unchanged. Select Reschedule on the affected session.</p>`:''}
    <small>Booking form · ${stamp(r.submitted)} · Admin: Kim</small>${contact(p)}
    <p>${esc(r.pkg)} · ${r.vehicle} · ${r.transmission}<br>Permit and proof: mock references only</p>
    <section><h3>Payment: ${esc(r.payment)}</h3><p class="muted">Record verification only. Saving does not collect money or confirm a schedule.</p>
    <form data-form="payment" class="row">${select('Manual payment status','payment',model.payments,r.payment)}<button class="secondary">Save payment status</button></form></section>
    ${draft?`<form class="stack" data-form="confirm"><h3>Proposed schedule</h3><p class="muted">Choose an eligible instructor for each session. Times are in Philippine time (PHT).</p>
      ${r.sessions.map(editor).join('')}${r.payment===model.payments[0]?'<p>Save a verified payment status above to enable confirmation.</p>':''}<button class="primary" ${r.payment===model.payments[0]?'disabled':''}>Approve schedule &amp; confirm</button></form>`:
    r.sessions.map(s=>`<section class="slot ${s===selected?'selected':''}"><small class="block">${s.id} · ${s.status}</small><strong>${date(s.date)} · ${s.time} PHT · ${+s.hours.toFixed(2)} h</strong><p>${esc(s.instructor||'No instructor assigned')}</p>
      ${s.status==='Scheduled'?`${model.check(r,s,s.instructor).map(reason=>`<p><strong>Conflict:</strong> ${esc(reason)}. Use Reschedule to review alternatives.</p>`).join('')}
      <div class="row">${['reschedule','complete','noShow'].map(k=>action(k,labels[k],s.id,'link')).join('')}</div>`:''}</section>`).join('')}
    <div class="row">${draft?action('clarify',labels.clarify):''}${live&&r.status!=='Reschedule requested'?action('requestChange',labels.requestChange):''}${live||draft?action('cancel',labels.cancel,'','danger'):''}</div>
    <section class="stack slot"><h3>Notification preview</h3><p>${esc(r.notification).replace(/^Queued \(mock\): /,'<strong class="block">Queued in demo only</strong>').replaceAll('\n','<br>')}</p>
    <small>No messages are sent. Calendar and Sheets sync is simulated.</small><p>Calendar &amp; Sheets: ${r.mirror}</p>${['Ready','Exception'].includes(r.mirror)?action('sync','Simulate sync'):''}</section>
    <section><h3>Audit timeline</h3>${timeline(events)}</section>`);
  if(draft) eligibility($('[data-form="confirm"]'));
}
function reasonForm(key,id) {
  const s=request(current).sessions.find(x=>x.id===id);
  show(labels[key],`<form class="stack" data-form="${key}" data-session="${id}"><strong>${current} · ${esc(student(request(current).studentId).name)}</strong>
    ${s?`<p>Current session: ${date(s.date)} at ${s.time} PHT · ${esc(s.instructor)}</p>`:''}
    ${key==='requestChange'?'<p>This records the request only. Use Reschedule on a session to change its time or instructor.</p>':''}
    ${key==='reschedule'?`<p>Change the date, start time or instructor below. Saving updates this session and the mock notification.</p>${editor(s)}`:''}
    ${field(key==='reschedule'?'Reason for change':'Reason / notes','reason')}<div class="row">${action('open','Back',current)}<button class="primary">${key==='reschedule'?'Save new schedule':labels[key]}</button></div></form>`);
  if(key==='reschedule') eligibility($('[data-form="reschedule"]'));
}
document.addEventListener('input',e=>{
  if(e.target.id==='search'){query=e.target.value; $('#results').innerHTML=results();}
  if(e.target.name==='filter'){filter=e.target.value; $('#results').innerHTML=results();}
  if(e.target.closest('[data-slot]')) eligibility(e.target.form);
});
document.addEventListener('click',e=>{
  const button=e.target.closest('[data-act]'); if(!button)return;
  const {act,id,session}=button.dataset;
  switch(act){
    case 'page':return go(id);
    case 'filter':return go('Requests',id);
    case 'new':return newRequest(id);
    case 'add':return addStudent(id);
    case 'profile':return profile(id);
    case 'open':return openRequest(id,session);
    case 'export':return exportView();
    case 'sync':model.update(current,'sync'); render(); return openRequest(current);
    default:reasonForm(act,id);
  }
});
dialog.addEventListener('submit',e=>{
  e.preventDefault();
  const form=e.target, key=form.dataset.form, data=Object.fromEntries(new FormData(form));
  try {
    if(key==='student') {
      const p=model.addStudent({...data,booker:data.booker.trim()||data.name}); render();
      return form.dataset.next?newRequest(p.id):profile(p.id);
    }
    const draftForm=dialog.querySelector('[data-form="confirm"]');
    const drafts=key==='payment' && draftForm ? proposals(draftForm) : null;
    if(key==='create') current=model.create({...data,area:student(data.studentId).area}).id;
    else model.update(current,key,{...data,sessionId:form.dataset.session,sessions:key==='confirm'?proposals(form):undefined});
    render(); openRequest(current,form.dataset.session);
    if(drafts) {
      for(const s of drafts) {
        const fields=dialog.querySelector(`[data-slot="${s.id}"]`).elements;
        fields.date.value=s.date;
        fields.time.value=s.time;
        fields.instructor.value=s.instructor||'Choose instructor';
      }
      eligibility(dialog.querySelector('[data-form="confirm"]'));
    }
  } catch(err) { $('#error').textContent=err.message; $('#error').scrollIntoView({block:'nearest'}); }
});
themeButton(); render();
