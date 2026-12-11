/* MYFutureJobs Caseworker mobile – Talent & Counselling demo.
   Plain JavaScript, no build step: open index.html straight from disk. */
(function () {
  'use strict';

  const D = window.MFJ_DATA;
  const DB_KEY = 'mfj-talent-mobile-db-v2';
  const SESSION_KEY = 'mfj-talent-mobile-session';

  const TODAY_KL = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kuala_Lumpur', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());

  // ---------- State ----------
  let db = loadDb();
  let session = loadSession();
  const ui = {};
  resetUi();
  let lastRoute = '';

  function loadDb() {
    try {
      const raw = localStorage.getItem(DB_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        const fresh = D.seed();
        if (!Array.isArray(saved.events)) saved.events = fresh.events;
        if (!saved.cmState) saved.cmState = fresh.cmState;
        seedHqApprovalExample(saved);
        D.CM_CASES.forEach((c) => {
          if (!saved.cmState[c.id]) saved.cmState[c.id] = fresh.cmState[c.id];
        });
        if (Array.isArray(saved.engagements)) {
          saved.engagements.forEach((e) => {
            if (e.scans === undefined) e.scans = e.registered ? e.registered * 3 : 0;
            if (!e.partnerCategory) e.partnerCategory = 'University / IPT';
            if (!e.audience) e.audience = 'Both';
          });
        }
        if (Array.isArray(saved.requests) && !saved.requests.some((r) => r.status !== 'Pending')) {
          saved.requests.push(...fresh.requests.filter((r) => r.status !== 'Pending'));
        }
        if (Array.isArray(saved.slots) && saved.slots.length <= 16) {
          fresh.slots.forEach((s) => {
            if (!saved.slots.some((x) => x.counsellor === s.counsellor && x.at === s.at)) saved.slots.push(s);
          });
        }
        seedCounsellingParity(saved);
        return saved;
      }
    } catch { /* fall back to fresh data */ }
    const database = D.seed();
    seedHqApprovalExample(database);
    return seedCounsellingParity(database);
  }
  function seedHqApprovalExample(database) {
    if (!Array.isArray(database.uploads) || database.uploads.some(x=>x.id==='UP-DEMO-HQ-JOHOR')) return;
    database.uploads.push({id:'UP-DEMO-HQ-JOHOR',file:'johor_students_demo.csv',owner:'Johor Demo Training Partner',by:'faizal',
      at:'2026-12-01T10:00',state:'Johor',consent:true,status:'Waiting for approval',
      rows:[{name:'Johor Sample Candidate',ic:'991231010007',email:'johor-sample@example.test'}]});
  }
  function seedCounsellingParity(database) {
    if (!Array.isArray(database.cases) || database.cases.some(c=>c.id==='CC-DEMO-MOBILE')) return database;
    const day = (offset) => {
      const date = new Date();
      date.setDate(date.getDate()+offset);
      const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA', {timeZone:'Asia/Kuala_Lumpur',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date).map(p=>[p.type,p.value]));
      return parts.year+'-'+parts.month+'-'+parts.day+'T10:00';
    };
    database.cases.push({id:'CC-DEMO-MOBILE',jobseeker:'Counselling Test Jobseeker',ic:'000000000000',state:'Selangor',
      counsellor:'sharifah',status:'Open',type:'Face-to-face',opened:day(-18),eis:false,noShows:0,cancelledAppts:1,
      sessions:[],actions:[],history:[],appointment:null,
      pastAppointments:[{id:'demo-attended',at:day(-4),type:'Face-to-face',status:'Scheduled'},
        {id:'demo-dna-notice',at:day(-3),type:'Face-to-face',status:'Scheduled'},
        {id:'demo-dna-no-notice',at:day(-2),type:'Face-to-face',status:'Scheduled'},
        {id:'demo-cancellation',at:day(-1),type:'Online',status:'Cancelled',cancelledBy:'Jobseeker',cancelReason:'Job interview clash (sample)'}]});
    return database;
  }
  function save() { localStorage.setItem(DB_KEY, JSON.stringify(db)); }
  function loadSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || sessionStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
  }
  function saveSession() {
    localStorage.removeItem(SESSION_KEY); sessionStorage.removeItem(SESSION_KEY);
    if (session) (session.keep ? localStorage : sessionStorage).setItem(SESSION_KEY, JSON.stringify(session));
  }
  function resetUi() {
    Object.assign(ui, {
      query: '', filter: 'all', alertFilter: 'All', cTab: 'requests', day: 0,
      upFilter: 'all', engFilter: 'all',
      calMonth: TODAY_KL.slice(0, 7), calDay: TODAY_KL,
      slotMonth: TODAY_KL.slice(0, 7), slotDay: TODAY_KL,
      refChannel: '', refMfj: '', refInc: '',
      cmQuery: '', cmStage: '', cmMonth: '', cmStatus: '',
      tmhState: 'Selangor', tmhQual: '', tmhSkill: '', tmhExp: '', tmhEmp: '', tmhPick: [],
      trReport: 'engagement', trFrom: '', trTo: '', trState: '',
      crPeriod: '2026-11', crState: '',
    });
  }

  // ---------- Helpers ----------
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const d = (iso) => new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
  const fmtDate = (iso) => (iso ? `${d(iso).getDate()} ${MONTHS[d(iso).getMonth()]} ${d(iso).getFullYear()}` : '—');
  const fmtDM = (iso) => (iso ? `${d(iso).getDate()} ${MONTHS[d(iso).getMonth()]}` : '—');
  const fmtTime = (iso) => { const t = d(iso); const h = t.getHours(); return `${h % 12 || 12}:${String(t.getMinutes()).padStart(2, '0')} ${h < 12 ? 'am' : 'pm'}`; };
  const fmtDT = (iso) => (iso ? `${fmtDate(iso)}, ${fmtTime(iso)}` : '—');
  const fmtDay = (iso) => `${DAYS[d(iso).getDay()]}, ${fmtDM(iso)}`;
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  const isToday = (iso) => sameDay(d(iso), new Date());
  const fmtWhen = (iso) => (isToday(iso) ? `today, ${fmtTime(iso)}` : `${fmtDM(iso)}, ${fmtTime(iso)}`);
  const pad = (n) => String(n).padStart(2, '0');
  const isoOf = (t) => `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}T${pad(t.getHours())}:${pad(t.getMinutes())}`;
  const nowISO = () => isoOf(new Date());
  const todayDate = () => TODAY_KL;
  const maskIC = (ic) => `••••••••${String(ic).slice(-4)}`;
  const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const fmtNum = (n) => Number(n).toLocaleString('en-MY');
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Selamat pagi' : h < 15 ? 'Selamat tengah hari' : h < 19 ? 'Selamat petang' : 'Selamat malam'; };
  const nextId = (kind, prefix) => `${prefix}-2026-${String(db.next[kind]++).padStart(5, '0')}`;

  // Calendar helpers (UTC-based YYYY-MM-DD math)
  const utcDay = (day) => new Date(`${day}T00:00:00Z`);
  const addDaysIso = (day, n) => new Date(utcDay(day).getTime() + n * 86400000).toISOString().slice(0, 10);
  const addMonthIso = (ym, n) => {
    const dt = utcDay(`${ym}-01`);
    dt.setUTCMonth(dt.getUTCMonth() + n);
    return dt.toISOString().slice(0, 7);
  };
  const fmtMonthYear = (ym) => {
    const dt = utcDay(`${ym}-01`);
    return `${LONG_MONTHS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
  };
  const fmtLongDay = (day) => {
    const dt = utcDay(day);
    return `${LONG_DAYS[dt.getUTCDay()]}, ${dt.getUTCDate()} ${LONG_MONTHS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}`;
  };
  function weeksOfMonth(ym) {
    const lead = utcDay(`${ym}-01`).getUTCDay();
    const len = new Date(utcDay(`${addMonthIso(ym, 1)}-01`).getTime() - 86400000).getUTCDate();
    const cells = [...Array(lead).fill(null), ...Array.from({ length: len }, (_, i) => `${ym}-${pad(i + 1)}`)];
    while (cells.length % 7) cells.push(null);
    return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
  }

  function icon(name, size = 20, extra = '') {
    const P = {
      home: '<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-5v-6h-4v6H5a1 1 0 0 1-1-1z"/>',
      folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
      bell: '<path d="M6 16v-5a6 6 0 1 1 12 0v5l1.5 2h-15z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
      user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
      back: '<path d="m15 5-7 7 7 7"/>', chev: '<path d="m9 6 6 6-6 6"/>', down: '<path d="m6 9 6 6 6-6"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      sla: '<circle cx="12" cy="12" r="9"/><path d="M12 7.5v5.5M12 16.2v.3"/>',
      form: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4M9 13h6M9 17h4"/>',
      people: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
      talent: '<circle cx="10" cy="8" r="3.5"/><path d="M3.5 20a6.5 6.5 0 0 1 13 0"/><path d="M19 8v6M16 11h6"/>',
      chat: '<path d="M4 5h11v8H8l-4 3z"/><path d="M15 9h5v8l-3-2h-6v-2"/>',
      check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>', ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 3 3 5-6"/>',
      calendar: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
      calcheck: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M9 15l2 2 4-4"/>',
      upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3"/>',
      send: '<path d="M21 3 10 14"/><path d="m21 3-7 18-4-7-7-4z"/>',
      shuffle: '<path d="M16 4h4v4M4 20 20 4M20 16v4h-4M15 15l5 5M4 4l5 5"/>',
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
      help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17v.4"/>',
      download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 20h16"/>',
      info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.4"/>',
      shield: '<path d="M12 3 5 6v6c0 4.5 3 7.5 7 9 4-1.5 7-4.5 7-9V6z"/>',
      reset: '<path d="M4 4v6h6"/><path d="M5.5 15a8 8 0 1 0 1-8.5L4 10"/>',
      undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>',
      file: '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4"/>',
      chart: '<path d="M5 20V11M11 20V5M17 20v-7M3 20h18"/>',
      video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
      pin: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
      copy: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
      star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
      qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 14h2M14 18v2M18 18h2v2"/>',
      noshow: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 11-4.7"/><path d="m16 15 5 5M21 15l-5 5"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      monitor: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
      event: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/><path d="m12 12.5.9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3z"/>',
      match: '<circle cx="9" cy="9" r="5"/><path d="m13 13 7 7M9 6v6M6 9h6"/>',
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[name] || ''}</svg>`;
  }

  const AI_SPARKLE = '<svg class="ai-sparkle" viewBox="0 0 20 20" width="15" height="15" fill="currentColor" aria-hidden="true"><path d="M9.5 1.75c.22 0 .41.15.47.36l1.08 3.92a2.5 2.5 0 0 0 1.73 1.73l3.92 1.08a.49.49 0 0 1 0 .94l-3.92 1.08a2.5 2.5 0 0 0-1.73 1.73l-1.08 3.92a.49.49 0 0 1-.94 0l-1.08-3.92a2.5 2.5 0 0 0-1.73-1.73L2.3 9.78a.49.49 0 0 1 0-.94l3.92-1.08a2.5 2.5 0 0 0 1.73-1.73L9.03 2.11c.06-.21.25-.36.47-.36Zm6.25 10.5c.15 0 .28.1.33.24l.42 1.38c.12.38.41.67.79.79l1.38.42a.34.34 0 0 1 0 .66l-1.38.42c-.38.12-.67.41-.79.79l-.42 1.38a.34.34 0 0 1-.66 0l-.42-1.38a1.25 1.25 0 0 0-.79-.79l-1.38-.42a.34.34 0 0 1 0-.66l1.38-.42c.38-.12.67-.41.79-.79l.42-1.38c.05-.14.18-.24.33-.24Z"/></svg>';

  // ---------- Who is signed in ----------
  const me = () => D.USERS.find((u) => u.id === session?.user);
  const access = () => me()?.access.find((a) => a.dept === session.dept);
  const role = () => access()?.role;
  const deptLabel = (dept) => (dept === 'counselling' ? 'Counselling' : 'Talent');
  const userName = (id) => D.USERS.find((u) => u.id === id)?.name || D.TAS[id]?.name || id;
  const youOr = (id) => (id === session.user ? 'You' : userName(id));
  const counsellor = (id) => D.COUNSELLORS[id] || { name: id, short: id, office: '—' };

  const inTalentScope = (state) => {
    const a = access();
    if (!a) return false;
    return a.scopeType === 'national' || a.state === state;
  };
  const scopedStates = () => {
    const a = access();
    if (!a || a.scopeType === 'national') return D.ALL_STATES;
    return a.state ? [a.state] : ['Selangor'];
  };

  // ---------- Talent rules ----------
  const myTalent = () => (role() === 'ta' ? db.talent.filter((t) => t.ta === session.user) : db.talent.filter((t) => inTalentScope(t.state)));
  const myUploads = () => (role() === 'ta' ? db.uploads.filter((u) => u.by === session.user) : db.uploads.filter((u) => inTalentScope(u.state)));
  const mayDecideUpload = (u) => u && session?.dept === 'talent' && role() === 'sup' &&
    myUploads().includes(u) && u.status === 'Waiting for approval';
  const myEngagements = () => (role() === 'ta' ? db.engagements.filter((e) => e.ta === session.user) : db.engagements.filter((e) => inTalentScope(e.state)));
  const myEvents = () => db.events.filter((e) => inTalentScope(e.state));
  const talentByIc = (ic) => db.talent.find((t) => t.ic === ic);
  const UP_TONE = { 'Waiting for approval': 'amber', Approved: 'green', Rejected: 'red', Withdrawn: '' };
  const ENG_TONE = { Active: 'blue', Cancelled: 'red' };
  const audienceLabel = (aud) => (aud === 'Both' ? 'Student or Jobseeker' : aud || 'Student or Jobseeker');

  // ---------- Counselling rules ----------
  const apptOwner = (c) => c.appointment?.by || c.counsellor;
  function myCases() {
    const r = role();
    if (r === 'counsellor') return db.cases.filter((c) => c.counsellor === session.user || (c.appointment && apptOwner(c) === session.user) || (c.cover || []).includes(session.user));
    if (r === 'sup') return db.cases.filter((c) => c.state === 'Selangor');
    return [];
  }
  const caseById = (id) => db.cases.find((c) => c.id === id);
  const canAct = (c) => role() === 'counsellor' && c.status === 'Open' && (c.counsellor === session.user || apptOwner(c) === session.user);
  const myRequests = () => db.requests.filter((r) => r.counsellor === session.user && r.status === 'Pending');
  const ratingOf = (cases) => { const r = cases.filter((c) => c.rating); return { n: r.length, avg: r.length ? r.reduce((s, c) => s + c.rating.stars, 0) / r.length : 0 }; };
  const upcoming = (c) => c.appointment && c.appointment.status === 'Scheduled' ? c.appointment : null;
  const ATTENDANCE = ['Attended','DNA without notice','DNA with earlier notice'];
  const FINAL_OUTCOMES = ['Career Objective Established','Improved Job Readiness','Able to Proceed Independently','Employment Secured',
    'Jobseeker Withdrawn','Unable to Contact','Did Not Attend Without Notice'];
  const assignedCounsellor = (c) => c && session?.dept==='counselling' && role()==='counsellor' && c.counsellor===session.user;
  const pendingCancellation = (a) => a.status==='Cancelled' && a.cancelledBy==='Jobseeker' && !a.cancellationReviewedAt;
  const cancellationPending = (c) => (c.pastAppointments||[]).some(pendingCancellation);
  function archiveAppointment(c,a) {
    const items=c.pastAppointments ||= [];
    if (!a.id) a.id=crypto.randomUUID();
    if (!items.some(row=>row.id===a.id)) items.push(a);
    if (c.appointment===a) c.appointment=null;
  }
  function finishCounsellingCase(c,outcome,note) {
    const scheduled=[...new Set([upcoming(c),...(c.pastAppointments||[]).filter(a=>a.status==='Scheduled')].filter(Boolean))];
    for (const a of scheduled) {
      freeSlot(a.by||c.counsellor,a.at);
      a.status='Cancelled'; a.cancelledBy='Counsellor'; a.cancelReason='Case closed';
      archiveAppointment(c,a);
    }
    c.cancelledAppts=(c.cancelledAppts||0)+scheduled.length;
    Object.assign(c,{status:'Closed',closedAt:nowISO(),finalOutcome:outcome,closeReason:outcome,closingNotes:note||''});
  }
  function counsellingAppointmentRows(c) {
    const items=[...new Set([upcoming(c),...(c.pastAppointments||[])].filter(Boolean))].sort((a,b)=>b.at.localeCompare(a.at));
    return items.map(a=>{
      const label=pendingCancellation(a)?'Cancellation to review':a.cancellationReviewedAt?'Cancellation reviewed':a.attendance||a.status;
      const row=esc(a.id||'current');
      const can=assignedCounsellor(c)&&c.status==='Open';
      return `<section class="card"><div class="card__head"><h3 class="card__title">${esc(fmtDT(a.at))}</h3>${pill(label,pendingCancellation(a)?'amber':a.attendance==='Attended'?'green':'blue')}</div>
        <p class="sub">${esc(a.type)}</p>
        ${a.cancelReason ? `<p>${esc(a.cancelReason)}</p>` : ''}
        ${a.nextActionPlan ? `<p><strong>Shared next action:</strong> ${esc(a.nextActionPlan)}</p>` : ''}
        ${a.sessionNote && assignedCounsellor(c) ? `<details><summary>Private counsellor note</summary><p>${esc(a.sessionNote)}</p></details>` : ''}
        ${can&&pendingCancellation(a)?`<button class="btn btn--ghost btn--sm" type="button" data-act="review-cancellation" data-id="${esc(c.id)}" data-appointment="${row}">Review cancellation</button>`:''}
        ${can&&a.status==='Scheduled'?`<button class="btn btn--ghost btn--sm" type="button" data-act="record-attendance" data-id="${esc(c.id)}" data-appointment="${row}">Record attendance</button>`:''}</section>`;
    }).join('') || empty('No appointments recorded.');
  }

  // ---------- Alerts ----------
  function addAlert(user, dept, iconName, title, body, link, kind) {
    db.alerts.unshift({ id: `a${Date.now()}${Math.random().toString(36).slice(2, 6)}`, user, dept, at: nowISO(), icon: iconName, title, body, link, kind, read: false });
  }
  const myAlerts = () => db.alerts.filter((a) => a.user === session.user && a.dept === session.dept);
  const unread = () => (db.settings.notifications ? myAlerts().filter((a) => !a.read).length : 0);

  // ---------- Layout & Material Icons ----------
  const pill = (text, tone = '') => `<span class="pill${tone ? ` pill--${tone}` : ''}">${esc(text)}</span>`;
  function bell() {
    const n = unread();
    return `<a class="icon-btn" href="#/alerts" aria-label="Alerts${n ? `, ${n} unread` : ''}">${icon('bell', 22)}${n ? '<span class="icon-btn__dot"></span>' : ''}</a>`;
  }
  const topTitle = (title) => `<header class="topbar"><h1 class="topbar__title" tabindex="-1">${esc(title)}</h1>${bell()}</header>`;
  const topBack = (title, href) => `<header class="topbar topbar--back"><a class="icon-btn" href="${esc(href)}" aria-label="Back">${icon('back', 22)}</a><h1 class="topbar__title" tabindex="-1">${esc(title)}</h1></header>`;
  const topHello = () => { const u = me(); return `<header class="topbar hello"><span class="avatar avatar--navy">${esc(u.initials)}</span><div class="hello__text"><p class="hello__greet">${greet()}</p><h1 class="hello__name" tabindex="-1">${esc(u.name)}</h1></div>${bell()}</header>`; };
  function tabbar(active) {
    const n = unread();
    const isCounsellor = session?.dept === 'counselling' && role() === 'counsellor';
    const item = (key, href, label, ic) => `<a href="${href}"${active === key ? ' aria-current="page"' : ''}>${icon(ic, 22)}<span>${label}</span>${key === 'alerts' && n ? `<span class="tabbar__badge">${n}</span>` : ''}</a>`;
    const isTalentOfficer = session?.dept === 'talent' && (role() === 'ta' || role() === 'sup');
    const third = isCounsellor ? item('slots', '#/slots', 'My Slots', 'calendar') : isTalentOfficer ? item('referrals', '#/referrals', 'TA Referrals', 'people') : item('alerts', '#/alerts', 'Alerts', 'bell');
    return `<nav class="tabbar" aria-label="Main">${item('home', '#/home', 'Home', 'home')}${item('basket', '#/basket', 'Work basket', 'folder')}${third}${item('profile', '#/profile', 'Profile', 'user')}</nav>`;
  }
  const layout = ({ top = '', body = '', footer = '', nav = '' }) => `${top}<main class="view" id="view">${body}</main>${footer ? `<div class="footer">${footer}</div>` : ''}${nav ? tabbar(nav) : ''}`;
  const chips = (list) => `<div class="chips">${list.map((t, i) => `<span class="tag${i === 0 ? ' tag--blue' : ''}">${esc(t)}</span>`).join('')}</div>`;

  // Material Icons (24x24) matching mfj-recruitment-roles-html & mfj-talent-roles-html
  const MAT_ICONS = {
    assignment_turned_in: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="m18 9-1.41-1.42L10 14.17l-2.59-2.58L6 13l4 4zm1-6h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-.14 0-.27.01-.4.04a2.008 2.008 0 0 0-1.44 1.19c-.1.23-.16.49-.16.77v14c0 .27.06.54.16.78s.25.45.43.64c2.7.27.62.47 1.01.55.13.02.26.03.4.03h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7-.25c.41 0 .75.34.75.75s-.34.75-.75.75-.75-.34-.75-.75.34-.75.75-.75zM19 19H5V5h14v14z"/></svg>',
    badge: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M14 12h4v1.5h-4zm0 3h4v1.5h-4z"/><path d="M20 7h-5V4c0-1.1-.9-2-2-2h-2c-1.1 0-2 .9-2 2v3H4c-1.1 0-2 .9-2 2v11c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V9c0-1.1-.9-2-2-2zm-9 0V4h2v5h-2V7zm9 13H4V9h5c0 1.1.9 2 2 2h2c1.1 0 2-.9 2-2h5v11z"/><circle cx="9" cy="13.5" r="1.5"/><path d="M11.08 16.18c-.64-.28-1.34-.43-2.08-.43s-1.44.15-2.08.43c-.56.24-.92.78-.92 1.39V18h6v-.43c0-.61-.36-1.15-.92-1.39z"/></svg>',
    calendar_month: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zM9 14H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2zm-8 4H7v-2h2v2zm4 0h-2v-2h2v2zm4 0h-2v-2h2v2z"/></svg>',
    cancel: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm3.59-13L12 10.59 8.41 7 7 8.41 10.59 12 7 15.59 8.41 17 12 13.41 15.59 17 17 15.59 13.41 12 17 8.41z"/></svg>',
    cases: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M3 9H1v11c0 1.11.89 2 2 2h17v-2H3V9z"/><path d="M18 5V3c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H5v11c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5h-5zm-6-2h4v2h-4V3zm9 13H7V7h14v9z"/></svg>',
    event: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5z"/></svg>',
    event_busy: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V9h14v10zM5 7V5h14v2H5zm3.23 9.41 1.06 1.06 2.44-2.44 2.44 2.44 1.06-1.06-2.44-2.44 2.44-2.44-1.06-1.06-2.44 2.44-2.44-2.44-1.06 1.06 2.44 2.44-2.44 2.44z"/></svg>',
    fact_check: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><g fill-rule="evenodd"><path d="M20 3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H4V5h16v14z"/><path d="M19.41 10.42 17.99 9l-3.17 3.17-1.41-1.42L12 12.16 14.82 15zM5 7h5v2H5zm0 4h5v2H5zm0 4h5v2H5z"/></g></svg>',
    group: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M9 13.75c-2.34 0-7 1.17-7 3.5V19h14v-1.75c0-2.33-4.66-3.5-7-3.5zM4.34 17c.84-.58 2.87-1.25 4.66-1.25s3.82.67 4.66 1.25H4.34zM9 12c1.93 0 3.5-1.57 3.5-3.5S10.93 5 9 5 5.5 6.57 5.5 8.5 7.07 12 9 12zm0-5c.83 0 1.5.67 1.5 1.5S9.83 10 9 10s-1.5-.67-1.5-1.5S8.17 7 9 7zm7.04 6.81c1.16.84 1.96 1.96 1.96 3.44V19h4v-1.75c0-2.02-3.5-3.17-5.96-3.44zM15 12c1.93 0 3.5-1.57 3.5-3.5S16.93 5 15 5c-.54 0-1.04.13-1.5.35.63.89 1 1.98 1 3.15s-.37 2.26-1 3.15c.46.22.96.35 1.5.35z"/></svg>',
    groups: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M4 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm1.13 1.1c-.37-.06-.74-.1-1.13-.1-.99 0-1.93.21-2.78.58A2.01 2.01 0 0 0 0 16.43V18h4.5v-1.61c0-.83.23-1.61.63-2.29zM20 13c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm4 3.43c0-.81-.48-1.53-1.22-1.85A6.95 6.95 0 0 0 20 14c-.39 0-.76.04-1.13.1.4.68.63 1.46.63 2.29V18H24v-1.57zm-7.76-2.78c-1.17-.52-2.61-.9-4.24-.9-1.63 0-3.07.39-4.24.9A2.988 2.988 0 0 0 6 16.39V18h12v-1.61c0-1.18-.68-2.26-1.76-2.74zM8.07 16c.09-.23.13-.39.91-.69.97-.38 1.99-.56 3.02-.56s2.05.18 3.02.56c.77.3.81.46.91.69H8.07zM12 8c.55 0 1 .45 1 1s-.45 1-1 1-1-.45-1-1 .45-1 1-1m0-2c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z"/></svg>',
    handshake: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12.22 19.85c-.18.18-.5.21-.71 0a.504.504 0 0 1 0-.71l3.39-3.39-1.41-1.41-3.39 3.39c-.19.2-.51.19-.71 0a.504.504 0 0 1 0-.71l3.39-3.39-1.41-1.41-3.39 3.39c-.18.18-.5.21-.71 0a.513.513 0 0 1 0-.71l3.39-3.39-1.42-1.41-3.39 3.39c-.18.18-.5.21-.71 0a.513.513 0 0 1 0-.71L9.52 8.4l1.87 1.86c.95.95 2.59.94 3.54 0 .98-.98.98-2.56 0-3.54l-1.86-1.86.28-.28c.78-.78 2.05-.78 2.83 0l4.24 4.24c.78.78.78 2.05 0 2.83l-8.2 8.2zm9.61-6.78a4.008 4.008 0 0 0 0-5.66l-4.24-4.24a4.008 4.008 0 0 0-5.66 0l-.28.28-.28-.28a4.008 4.008 0 0 0-5.66 0L2.17 6.71a3.992 3.992 0 0 0-.4 5.19l1.45-1.45a2 2 0 0 1 .37-2.33l3.54-3.54c.78-.78 2.05-.78 2.83 0l3.56 3.56c.18.18.21.5 0 .71-.21.21-.53.18-.71 0L9.52 5.57l-5.8 5.79c-.98.97-.98 2.56 0 3.54.39.39.89.63 1.42.7a2.458 2.458 0 0 0 2.12 2.12 2.458 2.458 0 0 0 2.12 2.12c.07.54.31 1.03.7 1.42.47.47 1.1.73 1.77.73.67 0 1.3-.26 1.77-.73l8.21-8.19z"/></svg>',
    how_to_reg: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M11 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0-6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zM5 18c.2-.63 2.57-1.68 4.96-1.94l2.04-2a9.34 9.34 0 0 0-1-.06c-2.67 0-8 1.34-8 4v2h9l-2-2H5zm15.6-5.5-5.13 5.17-2.07-2.08L12 17l3.47 3.5L22 13.91z"/></svg>',
    pending_actions: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M17 12c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm1.65 7.35L16.5 17.2V14h1v2.79l1.85 1.85-.7.71zM18 3h-3.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H6c-1.1 0-2 .9-2 2v15c0 1.1.9 2 2 2h6.11a6.743 6.743 0 0 1-1.42-2H6V5h2v3h8V5h2v5.08c.71.1 1.38.31 2 .6V5c0-1.1-.9-2-2-2zm-6 2c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/></svg>',
    person_outline: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 5.9a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2m0 9c2.97 0 6.1 1.46 6.1 2.1v1.1H5.9V17c0-.64 3.13-2.1 6.1-2.1M12 4C9.79 4 8 5.79 8 8s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 9c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4z"/></svg>',
    qr_code_2: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M15 21h-2v-2h2v2zm-2-7h-2v5h2v-5zm8-2h-2v4h2v-4zm-2-2h-2v2h2v-2zM7 12H5v2h2v-2zm-2-2H3v2h2v-2zm7-5h2V3h-2v2zm-7.5-.5v3h3v-3h-3zM9 9H3V3h6v6zm-4.5 7.5v3h3v-3h-3zM9 21H3v-6h6v6zm7.5-16.5v3h3v-3h-3zM21 9h-6V3h6v6zm-2 10v-3h-4v2h2v3h4v-2h-2zm-2-7h-4v2h4v-2zm-4-2H7v2h2v2h2v-2h2v-2zm1-1V7h-2V5h-2v4h4zM6.75 5.25h-1.5v1.5h1.5v-1.5zm0 12h-1.5v1.5h1.5v-1.5zm12-12h-1.5v1.5h1.5v-1.5z"/></svg>',
    schedule: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>',
    send: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="m4.01 6.03 7.51 3.22-7.52-1 .01-2.22m7.5 8.72L4 17.97v-2.22l7.51-1M2.01 3 2 10l15 2-15 2 .01 7L23 12 2.01 3z"/></svg>',
    star: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="m22 9.24-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>',
    support_agent: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M21 12.22C21 6.73 16.74 3 12 3c-4.69 0-9 3.65-9 9.28-.6.34-1 .98-1 1.72v2c0 1.1.9 2 2 2h1v-6.1c0-3.87 3.13-7 7-7s7 3.13 7 7V19h-8v2h8c1.1 0 2-.9 2-2v-1.22c.59-.31 1-.92 1-1.64v-2.3c0-.7-.41-1.31-1-1.62z"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/><path d="M18 11.03A6.04 6.04 0 0 0 12.05 6c-3.03 0-6.29 2.51-6.03 6.45a8.075 8.075 0 0 0 4.86-5.89c1.31 2.63 4 4.44 7.12 4.47z"/></svg>',
    task_alt: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M22 5.18 10.59 16.6l-4.24-4.24 1.41-1.41 2.83 2.83 10-10L22 5.18zm-2.21 5.04c.13.57.21 1.17.21 1.78 0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8c1.58 0 3.04.46 4.28 1.25l1.44-1.44A9.9 9.9 0 0 0 12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-1.19-.22-2.33-.6-3.39l-1.61 1.61z"/></svg>',
    upload_file: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11zM8 15.01l1.41 1.41L11 14.84V19h2v-4.16l1.59 1.59L16 15.01 12.01 11z"/></svg>',
    work: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H4c-1.11 0-1.99.89-1.99 2L2 19c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zm-6 0h-4V4h4v2z"/></svg>',
  };

  const STAT_META = {
    'Talent Acquired': ['groups', 'blue'],
    'Active Events': ['calendar_month', 'green'],
    'Referral Cases': ['handshake', 'blue'],
    'Pending Actions': ['pending_actions', 'amber'],
    'Total Programmes': ['calendar_month', 'blue'],
    'Total Registrations': ['how_to_reg', 'green'],
    'Case Referrals': ['handshake', 'blue'],
    'Referred Status': ['badge', 'blue'],
    'TA Monitoring Targets': ['fact_check', 'green'],
    'EIS Interviews': ['fact_check', 'blue'],
    'TA Monitoring': ['calendar_month', 'blue'],
    'TA Interviews': ['fact_check', 'green'],
    'Employability Sessions': ['fact_check', 'green'],
    'Job openings': ['work', 'blue'],
    'Potential matches': ['groups', 'blue'],
    'Selected talents': ['how_to_reg', 'green'],
    'Talent under your code': ['group', 'blue'],
    'Became jobseekers': ['how_to_reg', 'green'],
    'Not registered yet': ['person_outline', 'blue'],
    'Uploads waiting': ['upload_file', 'amber'],
    'Rows uploaded': ['upload_file', 'blue'],
    'New talent': ['how_to_reg', 'green'],
    'Already talent': ['person_outline', 'amber'],
    'Already a jobseeker': ['task_alt', 'blue'],
    'Talent in scope': ['group', 'blue'],
    'Active engagements': ['qr_code_2', 'blue'],
    'Booking requests': ['pending_actions', 'amber'],
    'Open cases': ['cases', 'blue'],
    'Appointments today': ['event', 'blue'],
    'Average rating': ['star', 'amber'],
    Counsellors: ['support_agent', 'blue'],
    'Jobseekers in your cases': ['group', 'blue'],
    Referred: ['send', 'blue'],
    'EIS results': ['assignment_turned_in', 'green'],
    'Booking inactive': ['event_busy', 'amber'],
  };

  function inferMatIcon(label) {
    const l = String(label).toLowerCase();
    if (l.includes('pending')) return 'pending_actions';
    if (l.includes('rating') || l.includes('review')) return 'star';
    if (l.includes('registration') || l.includes('selected')) return 'how_to_reg';
    if (l.includes('referral') || l.includes('referred')) return 'handshake';
    if (l.includes('event') || l.includes('programme') || l.includes('monitoring') && !l.includes('target')) return 'calendar_month';
    if (l.includes('opening') || l.includes('job')) return 'work';
    if (l.includes('interview') || l.includes('session') || l.includes('target')) return 'fact_check';
    if (l.includes('talent') || l.includes('match')) return 'groups';
    return 'task_alt';
  }

  const stat = (label, value, hint = '', href = '', tone, ic, hintCls = '') => {
    const [defIc, defTone] = STAT_META[label] || [inferMatIcon(label), 'blue'];
    const useIc = ic || defIc;
    const rawTone = tone === undefined || tone === '' ? defTone : tone;
    const useTone = rawTone === 'neutral' ? '' : rawTone;
    const badge = useIc && MAT_ICONS[useIc] ? `<span class="stat__icon" data-icon="${useIc}" aria-hidden="true">${MAT_ICONS[useIc]}</span>` : '';
    const inner = `${badge}<span class="stat__label">${esc(label)}</span><span class="stat__value">${esc(value)}</span>${hint ? `<span class="stat__hint${hintCls ? ` ${hintCls}` : ''}">${esc(hint)}</span>` : ''}`;
    return href ? `<a class="stat${useTone ? ` stat--${useTone}` : ''}" href="${esc(href)}">${inner}</a>` : `<div class="stat${useTone ? ` stat--${useTone}` : ''}">${inner}</div>`;
  };
  const detail = (label, value, wide = false, rawHtml = false) => `<div class="${wide ? 'detail--wide' : ''}"><p class="detail__label">${esc(label)}</p><p class="detail__value">${value === undefined || value === null || value === '' ? '—' : rawHtml ? value : esc(value)}</p></div>`;
  const notice = (tone, ic, html) => `<div class="notice notice--${tone}" role="status">${icon(ic, 18)}<div>${html}</div></div>`;
  const empty = (text) => `<p class="empty">${esc(text)}</p>`;
  const activityList = (items) => `<ul class="timeline">${items.map((a) => `<li><p class="timeline__when">${esc(fmtDM(a.at))}, ${esc(fmtTime(a.at))}</p><p class="timeline__what"><b>${esc(a.by)}</b> — ${esc(a.text)}</p></li>`).join('')}</ul>`;
  const menu = (items) => `<div class="menu">${items.map(([href, ic, label, value]) => `<a class="menu__item" href="${href}">${icon(ic, 18)}<span class="menu__label">${esc(label)}</span>${value !== undefined ? `<span class="menu__value">${esc(value)}</span>` : ''}${icon('chev', 18)}</a>`).join('')}</div>`;
  const card = (href, ref, tone, title, ...lines) => `<a class="case-card" href="${esc(href)}"><span class="case-card__top"><span class="case-card__ref">${esc(ref)}</span>${tone}</span><p class="case-card__title">${esc(title)}</p>${lines.filter(Boolean).map((l) => `<p class="case-card__meta">${esc(l)}</p>`).join('')}</a>`;
  const filterBtns = (key, defs) => `<div class="filters" role="group" aria-label="Filter">${defs.map(([k, label, n]) => `<button type="button" class="filter" data-act="set-filter" data-key="${key}" data-f="${k}" aria-pressed="${ui[key] === k}">${esc(label)}${n !== undefined ? ` · ${n}` : ''}</button>`).join('')}</div>`;
  const search = (placeholder, key = 'query', val = ui.query) => `<label class="search__box">${icon('search', 18)}<span class="sr-only">Search</span><input id="f-search-${key}" type="search" data-input="${key}" value="${esc(val)}" placeholder="${esc(placeholder)}" autocomplete="off"></label>`;
  const matches = (...fields) => { const q = ui.query.trim().toLowerCase(); return !q || fields.some((x) => String(x || '').toLowerCase().includes(q)); };

  function companyLogoSvg(name) {
    const cfg = D.COMPANY_STYLES[name] || { bg: '#1f4e9c', fg: '#ffffff', text: String(name).slice(0, 2).toUpperCase() };
    const fs = cfg.text.length >= 4 ? 11 : cfg.text.length === 3 ? 12 : 14;
    return `<svg class="m-logo" viewBox="0 0 40 40" width="40" height="40" role="img" aria-label="${esc(name)} logo">
      <rect width="40" height="40" rx="8" fill="${cfg.bg}"/>
      ${cfg.accent ? `<rect x="0" y="33" width="40" height="7" rx="2" fill="${cfg.accent}"/>` : ''}
      <text x="20" y="${cfg.accent ? 22 : 25}" text-anchor="middle" fill="${cfg.fg}" font-size="${fs}" font-weight="800" font-family="system-ui, -apple-system, sans-serif" letter-spacing="-0.03em">${esc(cfg.text)}</text>
    </svg>`;
  }

  // ---------- Routing ----------
  function parse() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [path, qs] = raw.split('?');
    return { parts: path.split('/').filter(Boolean).map(decodeURIComponent), q: new URLSearchParams(qs || ''), key: raw };
  }
  const go = (hash) => { if (location.hash === hash) render(); else location.hash = hash; };

  function render() {
    const r = parse();
    const name = r.parts[0] || '';
    if (!session || !me()) { if (name !== 'signin') return void go('#/signin'); }
    else if (!session.dept) { if (name !== 'dept') return void go('#/dept'); }
    else if (!name || name === 'signin' || name === 'dept') return void go('#/home');
    const screen = SCREENS[name] || SCREENS.home;
    const routeChanged = r.key !== lastRoute;
    if (routeChanged && lastRoute.split('/')[0] !== r.key.split('/')[0]) ui.query = '';
    const app = document.getElementById('app');
    const scroll = routeChanged ? 0 : document.getElementById('view')?.scrollTop || 0;
    const tabsScroll = app.querySelector('.tabs')?.scrollLeft || 0;
    const active = document.activeElement?.id; const caret = document.activeElement?.selectionStart;
    const out = screen(r);
    app.innerHTML = typeof out === 'string' ? out : out.html;
    const view = document.getElementById('view'); if (view) view.scrollTop = scroll;
    const tabsEl = app.querySelector('.tabs');
    if (tabsEl) {
      tabsEl.scrollLeft = tabsScroll;
      const selTab = tabsEl.querySelector('[aria-selected="true"]');
      if (selTab) {
        const left = selTab.offsetLeft;
        const right = left + selTab.offsetWidth;
        if (left < tabsEl.scrollLeft) tabsEl.scrollLeft = Math.max(0, left - 16);
        else if (right > tabsEl.scrollLeft + tabsEl.clientWidth) tabsEl.scrollLeft = right - tabsEl.clientWidth + 16;
      }
    }
    if (!routeChanged && active && document.getElementById(active)) {
      const el = document.getElementById(active); el.focus({ preventScroll: true });
      if (caret != null && el.setSelectionRange) el.setSelectionRange(caret, caret);
    } else if (routeChanged && lastRoute) app.querySelector('h1')?.focus({ preventScroll: true });
    lastRoute = r.key;
    if (out.after) out.after();
    document.title = `${app.querySelector('h1')?.textContent || 'Sign in'} · MYFutureJobs Caseworker`;
  }

  const SCREENS = {};
  function noAccess(title, text, back) {
    return layout({ top: topBack(title, back), body: `<div class="empty">${icon('shield', 34)}<p class="h2" style="margin-block:10px 6px">You can’t open this</p><p>${esc(text)}</p></div>` });
  }

  // ---------- Sign in, department, alerts, profile ----------
  SCREENS.signin = () => layout({
    body: `<div class="signin">
      <p class="logo"><span class="logo__my">MYFuture</span><span class="logo__jobs">Jobs</span></p>
      <p class="sub" style="margin-block-start:4px">Caseworker</p>
      <h1 class="h1" style="margin-block-start:34px" tabindex="-1">Sign in to the Officer Portal</h1>
      <p class="sub">For PERKESO officers. Use your work email and password.</p>
      <form id="signin-form" class="stack" novalidate>
        <div class="field"><label class="field__label" for="f-email">Work email</label><input class="input" id="f-email" name="email" type="email" autocomplete="username" inputmode="email" placeholder="name@perkeso.gov.my"></div>
        <div class="field"><label class="field__label" for="f-password">Password</label><input class="input" id="f-password" name="password" type="password" autocomplete="current-password"></div>
        <p id="signin-error" class="field__error" role="alert" hidden></p>
        <div class="row row--between"><label class="checkbox"><input type="checkbox" name="keep" checked> Keep me signed in</label>
          <button type="button" class="link-btn" data-act="toast" data-msg="Password reset goes through PERKESO single sign-on. Not part of this demo.">Forgot password?</button></div>
        <button class="btn btn--primary btn--block" type="submit">Sign in</button>
      </form>
      <p class="sub row" style="justify-content:center">${icon('shield', 15)} Protected by PERKESO single sign-on</p>
      <button type="button" class="btn btn--soft btn--block" data-act="demo-accounts">Demo accounts</button></div>`,
  });

  SCREENS.dept = () => {
    const u = me(); const chosen = session.pick || u.access[0].dept;
    const BLURB = {
      talent: 'Bring talent into MYFutureJobs: Talent Match Hub, events, engagements, TA referrals, and reports.',
      counselling: 'Supervise counsellors: appointments, counselling cases, reviews, and counselling reports.',
    };
    const opt = (a) => `<button type="button" class="dept" data-act="pick-dept" data-dept="${a.dept}" aria-pressed="${a.dept === chosen}">
      <span class="dept__head"><span class="dept__icon">${icon(a.dept === 'talent' ? 'talent' : 'chat', 18)}</span><span><span class="dept__name">${deptLabel(a.dept)}</span>
      <span class="dept__blurb" style="display:block">${BLURB[a.dept]}</span></span></span><span style="display:block;margin-block-start:10px">${chips(a.chips)}</span></button>`;
    return layout({
      body: `<div class="hello" style="padding-block:10px 4px"><span class="avatar avatar--navy">${esc(u.initials)}</span><div class="hello__text"><p class="hello__greet">${greet()}</p><p class="hello__name">${esc(u.name)}</p></div></div>
        <h1 class="h1" tabindex="-1">Choose your department</h1><p class="sub">You have access to ${u.access.length} departments. You can switch later from your profile.</p>
        <div class="list">${u.access.map(opt).join('')}</div>`,
      footer: `<button class="btn btn--primary" type="button" data-act="enter-dept">Continue to ${deptLabel(chosen)}</button>`,
    });
  };

  SCREENS.alerts = () => {
    const TONE = { upload: 'amber', calendar: '', people: 'green', ok: 'green', form: 'amber', sla: 'red' };
    const all = myAlerts();
    const kinds = ['All', 'Unread', ...new Set(all.map((a) => a.kind))];
    if (!kinds.includes(ui.alertFilter)) ui.alertFilter = 'All';
    const list = all.filter((a) => ui.alertFilter === 'All' || (ui.alertFilter === 'Unread' ? !a.read : a.kind === ui.alertFilter));
    const item = (a) => `<a class="alert${a.read ? '' : ' alert--unread'}" href="${esc(a.link)}" data-act="read-alert" data-id="${esc(a.id)}">
      <span class="alert__icon${TONE[a.icon] ? ` alert__icon--${TONE[a.icon]}` : ''}">${icon(a.icon, 18)}</span>
      <span><span class="alert__title" style="display:block">${esc(a.title)}</span><span class="alert__body" style="display:block">${esc(a.body)}</span>
      <span class="alert__when" style="display:block">${isToday(a.at) ? fmtTime(a.at) : `${DAYS[d(a.at).getDay()]}, ${fmtDM(a.at)}`}</span></span>${a.read ? '' : '<span class="alert__dot" aria-label="Unread"></span>'}</a>`;
    const today = list.filter((a) => isToday(a.at)); const earlier = list.filter((a) => !isToday(a.at));
    const body = `${db.settings.notifications ? '' : notice('amber', 'bell', 'Notifications are off. Turn them on in your profile to get push alerts.')}
      <div class="filters">${kinds.map((k) => `<button type="button" class="filter" data-act="alert-filter" data-f="${esc(k)}" aria-pressed="${ui.alertFilter === k}">${esc(k)}</button>`).join('')}</div>
      ${all.some((a) => !a.read) ? '<div class="row" style="justify-content:flex-end"><button type="button" class="link-btn" data-act="read-all">Mark all as read</button></div>' : ''}
      ${today.length ? `<p class="group-label">Today</p><div>${today.map(item).join('')}</div>` : ''}${earlier.length ? `<p class="group-label">Earlier</p><div>${earlier.map(item).join('')}</div>` : ''}${list.length ? '' : empty('No alerts here.')}`;
    return layout({ top: topTitle('Alerts'), body, nav: 'alerts' });
  };

  SCREENS.profile = () => {
    const u = me(); const a = access();
    const body = `<div class="card"><div class="row" style="gap:12px"><span class="avatar avatar--lg avatar--navy">${esc(u.initials)}</span><div><p class="h2" style="font-size:16px">${esc(u.name)}</p><p class="sub">${esc(u.email)}</p></div></div>
      <div class="details details--one">${detail('Role', a.roleLabel)}${detail(a.dept === 'talent' ? 'Data scope' : 'Work area', a.scope)}${detail('Office', u.office)}</div></div>
      <div class="menu">
        ${u.access.length > 1 ? `<a class="menu__item" href="#/dept" data-act="switch-dept">${icon('shuffle', 18)}<span class="menu__label">Switch department</span><span class="menu__value">${deptLabel(a.dept)}</span>${icon('chev', 18)}</a>` : ''}
        <button type="button" class="menu__item" role="switch" aria-checked="${db.settings.notifications}" data-act="toggle-notif">${icon('bell', 18)}<span class="menu__label">Notifications</span><span class="menu__value">${db.settings.notifications ? 'On' : 'Off'}</span>${icon('chev', 18)}</button>
        <button type="button" class="menu__item" data-act="toast" data-msg="Bahasa Melayu is available in the app. This demo is in English only.">${icon('globe', 18)}<span class="menu__label">Language</span><span class="menu__value">English</span>${icon('chev', 18)}</button>
        <button type="button" class="menu__item" data-act="toast" data-msg="Help and support opens the MYFutureJobs help centre. Not part of this demo.">${icon('help', 18)}<span class="menu__label">Help and support</span>${icon('chev', 18)}</button>
      </div>
      <button type="button" class="btn btn--danger btn--block" data-act="logout">Log out</button>
      <p class="sub" style="text-align:center">Version 2.0.0</p>
      <p style="text-align:center"><button type="button" class="link-btn" data-act="reset">Reset demo data</button></p>`;
    return layout({ top: topTitle('Profile'), body, nav: 'profile' });
  };

  // ---------- Charts ----------
  const VIZ = { blue: '#2a78d6', orange: '#eb6834', aqua: '#1baf7a', yellow: '#eda100', green: '#2d7a46', navyBlue: '#1f4e9c', grey: '#8a94a6' };
  const sumVals = (arr) => arr.reduce((n, v) => n + v, 0);

  const numbers = (heads, rows) => `<details class="numbers"><summary>View the numbers</summary><div class="numbers__wrap"><table><thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((v, i) => (i ? `<td>${esc(v)}</td>` : `<th scope="row">${esc(v)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></details>`;

  function donutChart(category, unit, slices, { centerValue, hideCounts = false, hideTable = false } = {}) {
    const total = sumVals(slices.map((s) => s.value));
    if (!total) return '<p class="sub">Nothing to chart yet.</p>';
    const R = 34; const C = 2 * Math.PI * R;
    const nonZero = slices.filter((s) => s.value > 0);
    const gap = nonZero.length > 1 ? 1.5 : 0;
    let start = 0;
    const arcs = nonZero.map((s) => {
      const len = (s.value / total) * C;
      const arc = `<circle cx="45" cy="45" r="${R}" fill="none" stroke="${s.color}" stroke-width="13" stroke-dasharray="${Math.max(0, len - gap)} ${C}" stroke-dashoffset="${-start}" transform="rotate(-90 45 45)"><title>${esc(s.label)}: ${s.value} of ${total}</title></circle>`;
      start += len;
      return arc;
    }).join('');
    const legendItems = slices.map((s) => {
      const pct = Math.round((s.value / total) * 100);
      const inner = hideCounts
        ? `<i style="background:${s.color}"></i><span>${esc(s.label)}</span><b>${pct}%</b>`
        : `<i style="background:${s.color}"></i><span>${esc(s.label)}</span><b>${s.value}</b><em>${pct}%</em>`;
      return `<li>${s.href ? `<a href="${esc(s.href)}">${inner}</a>` : `<span class="legend__item">${inner}</span>`}</li>`;
    }).join('');
    return `<div class="donut-row"><svg viewBox="0 0 90 90" class="donut" role="img" aria-label="${esc(`${centerValue ?? total} ${unit}. ${slices.map((s) => `${s.label}: ${s.value}`).join(', ')}`)}">
      <circle cx="45" cy="45" r="${R}" fill="none" stroke="var(--grey-soft)" stroke-width="13"/>${arcs}
      <text x="45" y="47" text-anchor="middle" class="donut__total">${esc(centerValue ?? total)}</text><text x="45" y="60" text-anchor="middle" class="donut__label">${esc(unit)}</text></svg>
      <ul class="legend${hideCounts ? ' legend--pct' : ''}">${legendItems}</ul></div>${hideTable ? '' : numbers([category, 'Count'], slices.map((s) => [s.label, s.value]))}`;
  }

  function vizBars(category, series, rows, { stacked = false, max = null, ticks = null, hideTable = false, emptyText = 'Nothing to chart yet.' } = {}) {
    if (!rows.length) return `<p class="sub">${esc(emptyText)}</p>`;
    const top = max ?? Math.max(1, ...rows.map((r) => (stacked ? sumVals(r.values) : Math.max(...r.values))));
    const w = (v) => `${Math.min(100, (v / top) * 100)}%`;
    const legend = series.length > 1
      ? `<ul class="viz-legend">${series.map((s) => `<li><span class="viz-key" style="background:${s.color}" aria-hidden="true"></span>${esc(s.name)}</li>`).join('')}</ul>`
      : '';
    const list = `<ul class="viz-bars">${rows.map((r) => {
      if (stacked) {
        const tot = sumVals(r.values);
        const segs = r.values.map((v, i) => (v > 0 ? `<span class="viz-bar__fill" style="inline-size:${w(v)};background:${series[i].color}" title="${esc(`${r.label} – ${series[i].name}: ${v}`)}">${v}</span>` : '')).join('');
        return `<li><span class="viz-bars__label">${esc(r.label)}</span><span class="viz-bar" title="${esc(`${r.label}: ${series.map((s, i) => `${s.name} ${r.values[i]}`).join(', ')}`)}">
          <span class="viz-bar__track viz-bar__track--stack">${segs}</span><span class="viz-bar__value">${tot}</span></span></li>`;
      }
      return `<li><span class="viz-bars__label">${esc(r.label)}</span>${r.values.map((v, i) => `<span class="viz-bar" title="${esc(`${r.label} – ${series[i].name}: ${v}`)}">
        <span class="viz-bar__track"><span class="viz-bar__fill" style="inline-size:${w(v)};background:${series[i].color}"></span></span>
        <span class="viz-bar__value">${v}</span></span>`).join('')}</li>`;
    }).join('')}</ul>`;
    const tickBar = ticks && ticks.length
      ? `<div class="m-rating-ticks" aria-hidden="true">${ticks.map((t) => `<span style="inset-inline-start:${(t / top) * 100}%">${t}</span>`).join('')}</div>`
      : '';
    return `${legend}${list}${tickBar}${hideTable ? '' : numbers([category, ...series.map((s) => s.name)], rows.map((r) => [r.label, ...r.values]))}`;
  }

  // ---------- Talent Acquisition Dashboard (Home for TA & TA Supervisor) ----------
  function dashActiveEvents() {
    return [
      { name: 'Graduate IT Hiring Fair', date: fmtDate(addDaysIso(TODAY_KL, 0)), state: 'Kuala Lumpur', status: 'Ongoing', tone: 'green' },
      { name: 'Engineering Career Connect', date: fmtDate(addDaysIso(TODAY_KL, 2)), state: 'Selangor', status: 'Upcoming', tone: 'blue' },
      { name: 'Jobs & Skills Expo', date: fmtDate(addDaysIso(TODAY_KL, 6)), state: 'Penang', status: 'Upcoming', tone: 'blue' },
      { name: 'Career Discovery Day', date: fmtDate(addDaysIso(TODAY_KL, 9)), state: 'Johor', status: 'Planned', tone: '' },
      { name: 'Industry Talent Meetup (Manufacturing)', date: fmtDate(addDaysIso(TODAY_KL, 14)), state: 'Perak', status: 'Planned', tone: '' },
    ];
  }

  function dashReferralCases() {
    return [
      { name: 'Ahmad Firdaus', state: 'Selangor', status: 'In Progress', tone: 'blue', nextAction: 'Confirm referral with employer' },
      { name: 'Nur Aisyah Ramli', state: 'Kuala Lumpur', status: 'Pending', tone: 'amber', nextAction: 'Update jobseeker documents' },
      { name: 'Tan Wei Jian', state: 'Penang', status: 'Matched', tone: 'green', nextAction: 'Schedule interview' },
      { name: 'Siti Nur Hidayah', state: 'Johor', status: 'In Progress', tone: 'blue', nextAction: 'Follow up with employer' },
      { name: 'Muhammad Arif', state: 'Perak', status: 'Pending', tone: 'amber', nextAction: 'Verify jobseeker eligibility' },
    ];
  }

  function dashCalendarEvents() {
    return [
      { date: addDaysIso(TODAY_KL, 0), title: 'Graduate IT Hiring Fair', location: 'Kuala Lumpur', status: 'Ongoing', dot: 'open', tone: 'green' },
      { date: addDaysIso(TODAY_KL, 2), title: 'Engineering Career Connect', location: 'Selangor', status: 'Upcoming', dot: 'booked', tone: 'blue' },
      { date: addDaysIso(TODAY_KL, 6), title: 'Jobs & Skills Expo', location: 'Penang', status: 'Upcoming', dot: 'booked', tone: 'blue' },
      { date: addDaysIso(TODAY_KL, 6), title: 'Talent Engagement (Session)', location: 'Penang', status: 'Upcoming', dot: 'booked', tone: 'blue' },
      { date: addDaysIso(TODAY_KL, 9), title: 'Career Discovery Day', location: 'Johor', status: 'Planned', dot: 'closed', tone: '' },
      { date: addDaysIso(TODAY_KL, 14), title: 'Industry Talent Meetup (Manufacturing)', location: 'Perak', status: 'Planned', dot: 'closed', tone: '' },
    ];
  }

  function renderTalentEventCalendar() {
    const calEvents = dashCalendarEvents();
    const byDay = new Map();
    calEvents.forEach((ev) => {
      const list = byDay.get(ev.date) || [];
      list.push(ev);
      byDay.set(ev.date, list);
    });
    const month = ui.calMonth;
    const selected = ui.calDay;
    const inMonth = calEvents.filter((e) => e.date.startsWith(month));
    const countSt = (st) => inMonth.filter((e) => e.status === st).length;
    const dayEvents = byDay.get(selected) || [];
    const end7 = addDaysIso(TODAY_KL, 7);
    const next7 = calEvents.filter((e) => e.date >= TODAY_KL && e.date <= end7);

    const gridRows = weeksOfMonth(month).map((week) => `<tr>${week.map((day, idx) => {
      const weekend = idx === 0 || idx === 6;
      if (!day) return `<td class="${weekend ? 'is-weekend' : ''}"></td>`;
      const list = byDay.get(day) || [];
      const cls = [weekend && 'is-weekend', day < TODAY_KL && 'is-past', day === TODAY_KL && 'is-today'].filter(Boolean).join(' ');
      return `<td class="${cls}"><button type="button" class="m-cal__day" data-act="cal-day" data-day="${day}" aria-pressed="${day === selected}" aria-label="${esc(fmtLongDay(day))}">
        <span class="m-cal__num">${Number(day.slice(8))}</span>
        <span class="m-cal__dots">${list.map((e) => `<span class="m-cal__dot m-cal__dot--${e.dot}"></span>`).join('')}</span>
      </button></td>`;
    }).join('')}</tr>`).join('');

    return `<section class="card m-cal">
      <h2 class="card__title">Event &amp; Engagement Calendar</h2>
      <div class="m-cal__bar">
        <div class="m-cal__nav">
          <button type="button" class="m-cal__step" data-act="cal-month" data-step="-1" aria-label="Previous month">‹</button>
          <span class="m-cal__month">${esc(fmtMonthYear(month))}</span>
          <button type="button" class="m-cal__step" data-act="cal-month" data-step="1" aria-label="Next month">›</button>
        </div>
        <button type="button" class="m-cal__today" data-act="cal-today">Today</button>
      </div>
      <ul class="m-cal__legend">
        <li><span class="m-cal__dot m-cal__dot--open"></span>Ongoing <b>${countSt('Ongoing')}</b></li>
        <li><span class="m-cal__dot m-cal__dot--booked"></span>Upcoming <b>${countSt('Upcoming')}</b></li>
        <li><span class="m-cal__dot m-cal__dot--closed"></span>Planned <b>${countSt('Planned')}</b></li>
      </ul>
      <table class="m-cal__grid" aria-label="Events in ${esc(fmtMonthYear(month))}">
        <thead><tr>${DAYS.map((dn, i) => `<th scope="col" class="${i === 0 || i === 6 ? 'is-weekend' : ''}">${dn}</th>`).join('')}</tr></thead>
        <tbody>${gridRows}</tbody>
      </table>
      <div class="m-cal__day-panel">
        <p class="h2" style="font-size:13.5px">${esc(fmtLongDay(selected))}</p>
        ${dayEvents.length
          ? dayEvents.map((e) => `<div class="m-cal__ev"><div><strong style="font-size:13px;color:var(--navy);display:block">${esc(e.title)}</strong><span class="small muted">${esc(e.location)}</span></div>${pill(e.status, e.tone)}</div>`).join('')
          : `<p class="small muted">${selected < TODAY_KL ? 'This day has passed.' : 'No events on this day.'}</p>`}
        <p class="h2" style="font-size:13px;margin-block-start:4px">Upcoming (Next 7 Days)</p>
        ${next7.map((e) => `<div class="m-cal__ev"><div><strong style="font-size:12.5px;color:var(--navy);display:block">${esc(fmtDM(e.date))} · ${esc(e.title)}</strong><span class="small muted">${esc(e.location)}</span></div>${pill(e.status, e.tone)}</div>`).join('')}
      </div>
    </section>`;
  }

  function renderTalentDashboardOverview() {
    const activeEv = dashActiveEvents();
    const refCases = dashReferralCases();
    const activeEngCount = myEngagements().filter((e) => e.status === 'Active').length;
    const waitingUploads = myUploads().filter((u) => u.status === 'Waiting for approval');

    const supApprovalBlock = role() === 'sup' && waitingUploads.length
      ? `<div class="row row--between"><h2 class="h2">Waiting for your approval</h2><a class="link-btn" href="#/uploads">See all</a></div>
         <div class="list">${waitingUploads.map(uploadCard).join('')}</div>`
      : '';

    return `<div class="stats">
        ${stat('Talent Acquired', 48, '▲ +8% vs. last month', '#/referrals', 'blue', 'groups', 'stat__hint--up')}
        ${stat('Active Events', 5, '▲ +20% vs. last month', '#/events', 'green', 'calendar_month', 'stat__hint--up')}
        ${stat('Referral Cases', 5, '▲ +12% vs. last month', '#/cm-referrals', 'blue', 'handshake', 'stat__hint--up')}
        ${stat('Pending Actions', 2, '▼ -15% vs. last month', '#/cm-referrals', 'amber', 'pending_actions', 'stat__hint--down')}
      </div>
      ${supApprovalBlock}
      ${renderTalentEventCalendar()}
      <section class="card"><h2 class="card__title">Events by Status</h2>
        ${donutChart('Status', 'events', [
          { label: 'Ongoing', value: activeEv.filter((e) => e.status === 'Ongoing').length, color: VIZ.aqua },
          { label: 'Upcoming', value: activeEv.filter((e) => e.status === 'Upcoming').length, color: VIZ.blue },
          { label: 'Planned', value: activeEv.filter((e) => e.status === 'Planned').length, color: VIZ.yellow },
        ])}</section>
      <section class="card"><h2 class="card__title">Referral Cases by Status</h2>
        ${donutChart('Status', 'referral cases', [
          { label: 'In Progress', value: refCases.filter((r) => r.status === 'In Progress').length, color: VIZ.blue },
          { label: 'Pending', value: refCases.filter((r) => r.status === 'Pending').length, color: VIZ.orange },
          { label: 'Matched', value: refCases.filter((r) => r.status === 'Matched').length, color: VIZ.aqua },
        ])}</section>
      <section class="card">
        <div class="card__head"><h2 class="card__title">Active Events (5)</h2><a class="link-btn" href="#/events">View all</a></div>
        <div class="people">${activeEv.map((ev) => `<a class="person" href="#/events" style="text-decoration:none;color:inherit">
          <span class="person__text"><span class="person__name" style="display:block">${esc(ev.name)}</span><span class="person__meta">${esc(ev.date)} · ${esc(ev.state)}</span></span>
          ${pill(ev.status, ev.tone)}
        </a>`).join('')}</div>
      </section>
      <section class="card">
        <div class="card__head"><h2 class="card__title">Referral Cases &amp; Pending Actions (5)</h2><a class="link-btn" href="#/referrals">View all</a></div>
        <div class="people">${refCases.map((rc) => `<a class="person" href="#/referrals" style="text-decoration:none;color:inherit;align-items:flex-start">
          <span class="person__text"><span class="person__name" style="display:block">${esc(rc.name)}</span><span class="person__meta" style="display:block">${esc(rc.state)}</span><span class="person__meta">${esc(rc.nextAction)}</span></span>
          ${pill(rc.status, rc.tone)}
        </a>`).join('')}</div>
      </section>
      <h2 class="h2">Talent Acquisition</h2>
      ${menu([
        ['#/events', 'event', 'Event', `${myEvents().length}`],
        ['#/engagements', 'qr', 'Engagement', `${activeEngCount} active`],
        ['#/referrals', 'people', 'TA Referrals', `${D.REFERRAL_RECORDS.length}`],
        ['#/cm-referrals', 'folder', 'Case Management Referrals', `${obVisible().length}`],
        ['#/talent-match', 'match', 'Talent Match Hub', '4 sectors'],
        ['#/uploads', 'upload', 'Talent Uploads', waitingUploads.length ? `${waitingUploads.length} waiting` : `${myUploads().length}`],
        ['#/reports', 'chart', 'Reports'],
      ])}`;
  }

  function homeTA() {
    const a = access();
    const body = `${chips(a.chips)}
      <p class="sub">A summary of your Talent Acquisition work.</p>
      ${renderTalentDashboardOverview()}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  function homeTalentSup() {
    const a = access();
    const body = `${chips(a.chips)}
      <p class="sub">Talent Acquisition overview in your data scope (${esc(a.scope)}).</p>
      ${renderTalentDashboardOverview()}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  // ---------- Counselling Charts ----------
  function weekStartMs(iso) {
    const t = d(iso);
    const utc = Date.UTC(t.getFullYear(), t.getMonth(), t.getDate());
    return utc - new Date(utc).getUTCDay() * 86400000;
  }
  function fmtUtcDM(ms) {
    const t = new Date(ms);
    return `${t.getUTCDate()} ${MONTHS[t.getUTCMonth()]}`;
  }

  function counsellingCharts(counsellorIds, ownerLabel) {
    const inScope = (id) => counsellorIds.includes(id);
    const cases = db.cases.filter((c) => inScope(c.counsellor) || (c.appointment && inScope(apptOwner(c))));
    const heldCount = cases.reduce((n, c) => n + (c.sessions?.length || 0), 0);
    const schedCount = cases.filter((c) => c.appointment?.status === 'Scheduled').length;
    const noShowCount = cases.reduce((n, c) => n + (c.noShows || 0), 0);
    const cancelCount = cases.reduce((n, c) => n + (c.cancelledAppts || 0), 0);

    const now = nowISO();
    const upcomingSlots = db.slots.filter((s) => inScope(s.counsellor) && s.at >= now);
    const weeks = [...new Set(upcomingSlots.map((s) => weekStartMs(s.at)))].sort((a, b) => a - b).slice(0, 5);
    const slotRows = weeks.map((wk) => {
      const ws = upcomingSlots.filter((s) => weekStartMs(s.at) === wk);
      return {
        label: `${fmtUtcDM(wk)} – ${fmtUtcDM(wk + 6 * 86400000)}`,
        values: [
          ws.filter((s) => s.status === 'Open').length,
          ws.filter((s) => s.status === 'Booked').length,
          ws.filter((s) => s.status === 'Closed').length,
        ],
      };
    });

    const planCases = cases.filter((c) => c.actions?.length);
    return `<section class="card"><h2 class="card__title">Appointments by Status</h2>
        ${donutChart('Status', 'appointments', [
          { label: 'Attended', value: heldCount, color: VIZ.blue },
          { label: 'Scheduled', value: schedCount, color: VIZ.orange },
          { label: 'DNA without notice', value: noShowCount, color: VIZ.aqua },
          { label: 'DNA with earlier notice', value: cases.reduce((n,c)=>n+(c.pastAppointments||[]).filter(a=>a.attendance==='DNA with earlier notice').length,0), color: VIZ.grey },
          { label: 'Cancelled', value: cancelCount, color: VIZ.yellow },
        ])}</section>
      <section class="card"><h2 class="card__title">Career Action Plan Progress</h2>
        ${vizBars('Case', [{ name: 'Done', color: VIZ.blue }, { name: 'To Do', color: VIZ.orange }],
          planCases.map((c) => ({ label: `${c.jobseeker} (${c.id})`, values: [c.actions.filter((a) => a.status === 'Done').length, c.actions.filter((a) => a.status !== 'Done').length] })),
          { stacked: true, emptyText: 'No career action plan yet.' })}</section>
      <section class="card"><h2 class="card__title">Upcoming Slots by Week</h2>
        <p class="sub">Weeks start on Sunday, Malaysia time. ${esc(ownerLabel)} slots from now on.</p>
        ${vizBars('Week', [{ name: 'Open', color: VIZ.green }, { name: 'Booked', color: VIZ.navyBlue }, { name: 'Closed', color: VIZ.grey }],
          slotRows, { stacked: true, emptyText: 'No upcoming slot.' })}</section>`;
  }

  // ---------- Home and work basket dispatcher ----------
  SCREENS.home = () => {
    const key = `${session.dept}:${role()}`;
    return ({ 'talent:ta': homeTA, 'talent:sup': homeTalentSup, 'counselling:counsellor': homeCounsellor, 'counselling:sup': homeCounselSup, 'counselling:caseworker': homeCaseworker })[key]();
  };
  SCREENS.basket = () => {
    const key = `${session.dept}:${role()}`;
    return ({ 'talent:ta': () => referralsScreen(true), 'talent:sup': () => uploadsScreen(true), 'counselling:counsellor': basketCounsellor, 'counselling:sup': appointmentsScreen, 'counselling:caseworker': referScreen })[key]();
  };

  // ---------- Event Screen (#/events) ----------
  SCREENS.events = () => {
    if (session.dept !== 'talent') return SCREENS.home();
    const list = [...myEvents()].sort((a, b) => a.date.localeCompare(b.date));
    const body = `<p class="sub">Events created from the high-demand jobs in your data scope. Full event details are managed in the Event Management module.</p>
      <div class="list">${list.map((ev) => `<section class="case-card">
        <span class="case-card__top"><span class="case-card__ref">${esc(ev.id)}</span>${pill(ev.state, 'blue')}</span>
        <p class="case-card__title">${esc(ev.name)}</p>
        <p class="case-card__meta">${esc(fmtDate(ev.date))} · ${esc(ev.venue)}</p>
        <p class="case-card__meta">Created by ${esc(ev.by || 'Event Management')}</p>
      </section>`).join('') || empty('No event yet. Create one below or from Talent Match Hub.')}</div>`;
    return layout({
      top: topBack('Event', '#/home'),
      body,
      footer: '<button type="button" class="btn btn--primary" data-act="create-event">Create Event</button>',
    });
  };

  // ---------- Engagements (#/engagements & #/engagement/:id) ----------
  function engCard(e) {
    const code = D.TAS[e.ta]?.referral || '—';
    const officerLine = role() === 'ta' ? `Code ${code}` : `${userName(e.ta)} (${code})`;
    return card(
      `#/engagement/${encodeURIComponent(e.id)}`,
      e.id,
      pill(e.status, ENG_TONE[e.status]),
      e.name,
      `${e.org}${e.partnerCategory ? ` · ${e.partnerCategory}` : ''}`,
      `${e.demandIndustry || 'General engagement'} · ${audienceLabel(e.audience)}`,
      `${fmtDate(e.date)} · ${e.state} · ${officerLine}`,
    );
  }

  SCREENS.engagements = () => {
    if (session.dept !== 'talent') return SCREENS.home();
    const all = myEngagements();
    const list = all.filter((e) => ui.engFilter === 'all' || e.status === ui.engFilter).sort((a, b) => b.date.localeCompare(a.date));
    const desc = role() === 'ta'
      ? 'For strategic engagements that do not require creating an event. Record the partner and generate a referral link and QR code.'
      : `Engagements in your data scope (${access().scope}).`;
    const body = `<p class="sub">${esc(desc)}</p>
      ${filterBtns('engFilter', [['all', 'All', all.length], ['Active', 'Active', all.filter((e) => e.status === 'Active').length], ['Cancelled', 'Cancelled', all.filter((e) => e.status === 'Cancelled').length]])}
      <div class="list">${list.map(engCard).join('') || empty('No engagements yet.')}</div>`;
    return layout({
      top: topBack('Engagements', '#/home'),
      body,
      footer: '<button type="button" class="btn btn--primary" data-act="register-eng">Register Engagement</button>',
    });
  };

  const engUrl = (e) => `https://myfuturejobs.gov.my/e/${e.id}`;
  const qrSvg = (value) => (window.QRCode ? window.QRCode.toString(value, { type: 'svg', margin: 1, color: { dark: '#13235b', light: '#ffffff' } }) : Promise.resolve(''));
  SCREENS.engagement = (r) => {
    const e = db.engagements.find((x) => x.id === r.parts[1]);
    if (!e || !myEngagements().includes(e)) return noAccess('Engagement', 'This engagement is not in your data scope.', '#/engagements');
    const own = e.ta === session.user;
    const code = D.TAS[e.ta]?.referral || '—';
    const body = `<div class="case-head"><p class="h1">${esc(e.name)}</p><p class="sub">${esc(e.org)}${e.partnerCategory ? ` (${esc(e.partnerCategory)})` : ''}</p><div class="chips">${pill(e.status, ENG_TONE[e.status])}${e.demandIndustry ? pill(e.demandIndustry, 'blue') : ''}</div></div>
      ${e.status === 'Active' ? `<section class="card" style="text-align:center"><div id="qr" style="inline-size:176px;margin-inline:auto" aria-label="QR code for ${esc(e.id)}" role="img"></div>
        <p><a href="${esc(engUrl(e))}" target="_blank" rel="noreferrer" class="small">${esc(engUrl(e).replace('https://', ''))}</a></p>
        <p class="sub">Scanning opens MYFutureJobs to sign in or register. The QR code stays the same when details change.</p>
        <div class="grid-2"><button type="button" class="btn btn--soft" data-act="share-eng" data-id="${esc(e.id)}">Share</button><button type="button" class="btn btn--soft" data-act="download-qr" data-id="${esc(e.id)}">Download</button></div></section>`
        : notice('red', 'info', 'This engagement was cancelled. Its QR code is no longer promoted.')}
      <section class="card"><h2 class="card__title">Details</h2><div class="details">
        ${detail('Engagement Reference', e.id)}
        ${detail('Strategic Partner', e.org)}
        ${detail('Partner Category', e.partnerCategory || 'University / IPT')}
        ${detail('Target Audience', audienceLabel(e.audience))}
        ${detail('AI Demand Industry', e.demandIndustry || 'General engagement')}
        ${detail('Engagement Date', fmtDate(e.date))}
        ${detail('State', e.state)}
        ${detail('Talent Officer', youOr(e.ta))}
        ${detail('TA Referral Code', code)}
        ${detail('Registered from QR', plural(e.registered || 0, 'person', 'people'))}
        ${detail('Engagement Remarks', e.remarks || '—', true)}
      </div></section>`;
    const footer = own && e.status === 'Active'
      ? `<button type="button" class="btn btn--danger" data-act="cancel-eng" data-id="${esc(e.id)}">Cancel</button><button type="button" class="btn btn--primary" data-act="change-eng" data-id="${esc(e.id)}">Change Details</button>`
      : '';
    return { html: layout({ top: topBack(e.id, '#/engagements'), body, footer }), after: () => e.status === 'Active' && qrSvg(engUrl(e)).then((s) => { const el = document.getElementById('qr'); if (el) el.innerHTML = s; }) };
  };

  // ---------- TA Referrals Sub-Tabs (TA Referral Records, Case Management Referrals, Talent Uploads) ----------
  function referralSubTabs(activeKey) {
    const items = [
      ['records', '#/referrals', 'TA Referral Records'],
      ['cm', '#/cm-referrals', 'Case Management Referrals'],
      ['ob', '#/ob-monitoring', 'OB Monitoring'],
      ['uploads', '#/uploads', 'Talent Uploads'],
    ];
    return `<nav class="tabs" role="tablist" aria-label="TA Referrals" style="margin-block-start:0">${items.map(([k, href, label]) => `<a role="tab" href="${href}" aria-selected="${activeKey === k}">${esc(label)}</a>`).join('')}</nav>`;
  }

  const INC_TONE = { OKU: 'blue', Inmates: 'amber', 'Warga Emas': 'red', Veteran: 'green' };

  function referralsScreen(asBasket = false) {
    if (session.dept !== 'talent') return SCREENS.home();
    const displayCode = access().referral || 'TA-SGR-0012';
    const term = ui.query.trim().toLowerCase();
    const rows = D.REFERRAL_RECORDS.filter((r) =>
      (!ui.refChannel || r.channel === ui.refChannel) &&
      (!ui.refMfj || r.mfjStatus === ui.refMfj) &&
      (!ui.refInc || (ui.refInc === 'General Talent' ? r.inclusiveTags.length === 0 : r.inclusiveTags.includes(ui.refInc))) &&
      (!term || [r.name, displayCode, r.source, r.email, ...r.inclusiveTags].join(' ').toLowerCase().includes(term)),
    );

    const body = `${referralSubTabs('records')}
      <p class="sub">View jobseekers attributed to your Talent Officer account and their MFJ profile completion status. Tap a name to open Talent Match Hub.</p>
      <div class="m-filter-card">
        ${search('Search name / referral code')}
        <div class="grid-2">
          <div class="field">
            <label class="field__label" for="f-ref-ch">Channel</label>
            <select class="select" id="f-ref-ch" data-change="refChannel">
              <option value="">All Channels</option>
              <option value="Event"${ui.refChannel === 'Event' ? ' selected' : ''}>Event</option>
              <option value="Engagement"${ui.refChannel === 'Engagement' ? ' selected' : ''}>Engagement</option>
              <option value="Strategic Partner Data Submission"${ui.refChannel === 'Strategic Partner Data Submission' ? ' selected' : ''}>Strategic Partner Data Submission</option>
            </select>
          </div>
          <div class="field">
            <label class="field__label" for="f-ref-mfj">MFJ Status</label>
            <select class="select" id="f-ref-mfj" data-change="refMfj">
              <option value="">All MFJ Status</option>
              <option value="Complete"${ui.refMfj === 'Complete' ? ' selected' : ''}>Complete</option>
              <option value="Incomplete"${ui.refMfj === 'Incomplete' ? ' selected' : ''}>Incomplete</option>
            </select>
          </div>
        </div>
        <div class="field">
          <label class="field__label" for="f-ref-inc">Inclusive Categories</label>
          <select class="select" id="f-ref-inc" data-change="refInc">
            <option value="">All Inclusive Categories</option>
            <option value="OKU"${ui.refInc === 'OKU' ? ' selected' : ''}>OKU</option>
            <option value="Veteran"${ui.refInc === 'Veteran' ? ' selected' : ''}>Veteran</option>
            <option value="Inmates"${ui.refInc === 'Inmates' ? ' selected' : ''}>Inmates</option>
            <option value="Warga Emas"${ui.refInc === 'Warga Emas' ? ' selected' : ''}>Warga Emas</option>
            <option value="General Talent"${ui.refInc === 'General Talent' ? ' selected' : ''}>General Talent (No Tag)</option>
          </select>
        </div>
      </div>
      <div class="list">${rows.map((r) => `<section class="card" style="padding:12px 14px">
        <div class="row row--between" style="align-items:flex-start">
          <a href="#/talent-match" class="link-btn" style="font-size:14px;text-align:start">${esc(r.name)}</a>
          ${pill(r.mfjStatus, r.mfjStatus === 'Complete' ? 'green' : 'amber')}
        </div>
        <div class="chips" style="margin-block-start:6px">
          ${pill(`Jobseeker: ${r.jobseekerStatus}`, r.jobseekerStatus === 'New' ? 'blue' : '')}
          ${r.inclusiveTags.map((t) => pill(t, INC_TONE[t])).join('')}
        </div>
        <div class="details" style="margin-block-start:10px;gap:8px 12px">
          ${detail('NRIC', r.nric)}
          ${detail('Referral Code', displayCode)}
          ${detail('Channel', r.channel)}
          ${detail('Name of Channel', r.source)}
          ${detail('Registered', r.registrationDate)}
          ${detail('Last Updated', r.lastUpdatedDate)}
          ${detail('Email', r.email, true)}
        </div>
      </section>`).join('') || empty('No matching referral records found.')}</div>`;

    return asBasket
      ? layout({ top: topTitle('TA Referral Tracking'), body, nav: 'basket' })
      : layout({ top: topTitle('TA Referrals'), body, nav: 'referrals' });
  }
  SCREENS.referrals = () => referralsScreen(false);

  // ---------- Case Management Referrals (#/cm-referrals) ----------
  const OB_STAGES = { IM: ['Initial Monitoring', 6], E1: ['Extension 1', 3], E2: ['Extension 2', 3] };
  const obStage = (record) => Object.hasOwn(OB_STAGES, record?.stage) ? record.stage : 'IM';
  const obLength = (record) => OB_STAGES[obStage(record)][1];
  const obMonthLabel = (record) => obStage(record) === 'IM' ? 'Month ' + record.month : obStage(record) + '-M' + record.month;
  function obVisible() {
    if (session?.dept !== 'talent' || !['ta', 'sup'].includes(role())) return [];
    return D.CM_CASES.filter((c) => inTalentScope(c.state) && (role() === 'sup' || c.owner === session.user));
  }
  const scopedObById = (id) => obVisible().find((item) => item.id === id);
  function cmStatusOf(record) {
    if (record.recommendation === 'Recommend Case Closure') return { label: 'Closure Recommended', tone: 'green' };
    if (record.recommendation === 'Continue Follow-Up') return { label: 'Follow-Up Continued', tone: 'blue' };
    if (record.month >= obLength(record)) return { label: 'Assessment Due', tone: 'amber' };
    return { label: obStage(record) === 'IM' ? 'Active Monitoring' : 'Extended Monitoring', tone: 'blue' };
  }
  function cmBar(lbl, val, goal, display) {
    return `<div class="m-cm-bar"><div class="row row--between"><span class="small">${esc(lbl)}</span><strong>${esc(display)}</strong></div>
      <progress aria-label="${esc(lbl)}" max="${goal}" value="${Math.min(goal,val)}" style="width:100%"></progress></div>`;
  }
  function obScreen(dedicated) {
    if (session.dept !== 'talent') return SCREENS.home();
    const all = obVisible();
    const stage = ui.cmStage;
    const rows = all.filter((c) => {
      const p = db.cmState[c.id];
      const q = ui.cmQuery.trim().toLowerCase();
      return (!q || [c.id,c.name,c.occupation,c.state].some((x) => String(x).toLowerCase().includes(q)))
        && (!stage || obStage(p) === stage)
        && (!ui.cmMonth || Number(ui.cmMonth) === p.month)
        && (!ui.cmStatus || cmStatusOf(p).label === ui.cmStatus);
    }).sort((a,b) => b.receivedOn.localeCompare(a.receivedOn));
    const cards = rows.map((c) => {
      const p = db.cmState[c.id]; const st = cmStatusOf(p);
      return `<section class="m-cm-card"><div class="row row--between"><span class="case-card__ref">${esc(c.id)}</span>${pill(st.label,st.tone)}</div>
        <p class="h2">${esc(c.name)}</p><p class="small muted">${esc(c.occupation)} · ${esc(c.state)} · Received ${esc(fmtDate(c.receivedOn))}</p>
        <div class="chips">${pill(OB_STAGES[obStage(p)][0],'blue')}${pill(obMonthLabel(p))}</div>
        <div class="m-cm-bars">${cmBar('TA Monitoring',p.month,obLength(p),`${p.month}/${obLength(p)}`)}
        ${cmBar('Interviews',p.interviews,2,`${p.interviews}/2`)}${cmBar('Sessions',p.sessions,2,`${p.sessions}/2`)}</div>
        <p class="small muted">${plural((p.recommended || []).length,'vacancy recommendation')}</p>
        <div class="m-vac-card__actions"><button type="button" class="btn btn--primary btn--sm" data-act="review-cm" data-id="${esc(c.id)}">Review Case</button>
        <button type="button" class="btn btn--ghost btn--sm" data-act="find-job-cm" data-id="${esc(c.id)}">Find Jobs</button></div></section>`;
    });
    const filter = (key,label,options) => `<label class="field"><span class="field__label">${label}</span>${select(key, options,ui[key],`data-change="${key}"`)}</label>`;
    const max = stage ? OB_STAGES[stage][1] : 6;
    const statuses = [...new Set(all.map((c) => cmStatusOf(db.cmState[c.id]).label))];
    const body = referralSubTabs(dedicated ? 'ob' : 'cm') + `<h2 class="h2">${dedicated ? 'OB Monitoring' : 'Case Management Referrals'}</h2>
      <p class="sub">Initial monitoring is six months. Extension 1 and Extension 2 are three months each. Assessment is available at the end of each stage.</p>
      <div class="stats">${stat('Case referrals',all.length)}${stat('Assessment due',all.filter(c=>cmStatusOf(db.cmState[c.id]).label==='Assessment Due').length)}</div>
      <div class="m-filter-card">${search('Search case reference, name or occupation', 'cmQuery', ui.cmQuery)}
        <div class="grid-2">${filter('cmStage','Monitoring stage',[['','All stages'],...Object.entries(OB_STAGES).map(([code,v])=>[code,v[0]])])}
        ${filter('cmMonth','Monitoring month',[['','All months'],...Array.from({length:max},(_,i)=>[String(i+1),stage && stage !== 'IM' ? stage+'-M'+(i+1) : 'Month '+(i+1)])])}</div>
        ${filter('cmStatus','Case status',[['','All statuses'],...statuses.map(x=>[x,x])])}</div>
      <div class="list">${cards.join('') || empty('No referred cases match these filters in your scope.')}</div>`;
    return layout({ top: topTitle(dedicated ? 'OB Monitoring' : 'TA Referrals'), body, nav:'referrals' });
  }
  SCREENS['cm-referrals'] = () => obScreen(false);
  SCREENS['ob-monitoring'] = () => obScreen(true);

  // ---------- Talent Uploads & Talent Detail ----------
  function uploadCard(u) {
    const line3 = u.status === 'Approved' ? `Approved ${fmtDate(u.decidedAt)} · ${plural(u.result.newTalent, 'new talent', 'new talent')}` : u.status === 'Rejected' ? `Rejected ${fmtDate(u.decidedAt)}` : u.status === 'Withdrawn' ? `Withdrawn ${fmtDate(u.decidedAt)}` : `Uploaded ${fmtDT(u.at)}`;
    return card(`#/upload/${encodeURIComponent(u.id)}`, u.id, pill(u.status, UP_TONE[u.status]), u.file, `${role() === 'sup' ? `${userName(u.by)} · ` : ''}${u.owner} · ${plural(u.rows.length, 'valid row')}`, line3);
  }
  function uploadsScreen(asBasket) {
    if (session.dept !== 'talent') return SCREENS.home();
    const all = myUploads();
    const list = all.filter((u) => ui.upFilter === 'all' || u.status === ui.upFilter).sort((a, b) => b.at.localeCompare(a.at));
    const body = `${referralSubTabs('uploads')}
      ${notice('blue', 'monitor', role() === 'ta' ? 'Upload a talent file on the web (Officer Portal). Here you can follow each upload and withdraw one that is waiting.' : 'Approve or reject each upload before the data is processed. Uploading the file stays on the web.')}
      ${filterBtns('upFilter', [['all', 'All', all.length], ['Waiting for approval', 'Waiting', all.filter((u) => u.status === 'Waiting for approval').length], ['Approved', 'Approved'], ['Rejected', 'Rejected']])}
      <div class="list">${list.map(uploadCard).join('') || empty('No uploads.')}</div>`;
    return asBasket ? layout({ top: topTitle('TA Referrals & Uploads'), body, nav: 'basket' }) : layout({ top: topTitle('TA Referrals'), body, nav: 'referrals' });
  }
  SCREENS.uploads = () => uploadsScreen(false);

  SCREENS.upload = (r) => {
    const u = db.uploads.find((x) => x.id === r.parts[1]);
    const back = role() === 'sup' ? '#/basket' : '#/uploads';
    if (session.dept !== 'talent' || !u || !myUploads().includes(u)) return noAccess('Upload', 'This upload is not in your data scope.', back);
    const OUT = { 'New talent': 'green', 'Already talent': 'amber', 'Already a jobseeker': '' };
    const rows = u.rows.map((x, i) => `<div class="person"><span class="muted small" style="inline-size:14px">${i + 1}</span><span class="person__text"><span class="person__name" style="display:block">${esc(x.name)}</span><span class="person__meta">IC ${esc(x.ic)}</span></span>${x.outcome ? pill(x.outcome, OUT[x.outcome]) : pill('Valid', 'green')}</div>`).join('')
      + (u.errors || []).map((x) => `<div class="person"><span class="muted small" style="inline-size:14px">${x.row}</span><span class="person__text"><span class="person__name" style="display:block">${esc(x.name)}</span><span class="person__meta">IC ${esc(x.ic)}</span></span>${pill(x.error, 'red')}</div>`).join('');
    const res = u.result;
    let body = `<div class="case-head"><p class="h1">${esc(u.file)}</p><p class="sub">Uploaded by ${esc(youOr(u.by))} · ${esc(fmtDT(u.at))}</p><div class="chips">${pill(u.status, UP_TONE[u.status])}</div></div>`;
    if (u.status === 'Approved') {
      body += `${r.q.get('done') ? notice('green', 'ok', 'Approved. Invitations were emailed to the new talent.') : ''}<h2 class="h2">Check result</h2>
        <div class="stats">${stat('Rows uploaded', u.rows.length)}${stat('New talent', res.newTalent, 'Invitation emailed')}${stat('Already talent', res.alreadyTalent, 'Not overwritten')}${stat('Already a jobseeker', res.jobseeker, 'Skipped')}</div>`;
    }
    if (u.status === 'Rejected') body += notice('red', 'info', `<strong>Rejected by ${esc(u.decidedBy)}.</strong> ${esc(u.reason)}`);
    if (u.status === 'Withdrawn') body += notice('amber', 'undo', 'Withdrawn. It left the TA Supervisor’s approval list and no talent record was created from it.');
    body += `<section class="card"><h2 class="card__title">Upload</h2><div class="details">${detail('Valid rows', u.rows.length)}${detail('State', u.state)}${detail('Data owner', u.owner)}${detail('Consent confirmed', u.consent ? 'Yes' : 'No')}
        ${u.decidedBy ? detail('Decided by', u.decidedBy === me().name ? 'You' : u.decidedBy) + detail('Decision date', fmtDT(u.decidedAt)) : ''}</div></section>
      <section class="card" style="padding-block-end:4px"><h2 class="card__title">Rows</h2><div class="people">${rows}</div>${u.errors ? '<p class="field__hint" style="padding-block-end:10px">Rows with errors were returned to the TA to fix and upload again.</p>' : ''}</section>`;
    let footer = '';
    if (u.status === 'Waiting for approval' && role() === 'ta') footer = `<button type="button" class="btn btn--danger" data-act="withdraw" data-id="${esc(u.id)}">Withdraw upload</button>`;
    if (u.status === 'Waiting for approval' && role() === 'sup') footer = `<button type="button" class="btn btn--danger" data-act="reject-upload" data-id="${esc(u.id)}">Reject</button><button type="button" class="btn btn--primary" data-act="approve-upload" data-id="${esc(u.id)}">Approve</button>`;
    return layout({ top: topBack(u.id, back), body, footer });
  };

  SCREENS.talent = (r) => {
    const t = talentByIc(r.parts[1]);
    if (!t || !myTalent().includes(t)) return noAccess('Talent', 'This talent record is not in your data scope.', '#/referrals');
    const body = `<div class="case-head"><p class="h1">${esc(t.name)}</p><div class="chips">${t.status === 'Jobseeker' ? pill('Jobseeker', 'green') + pill('Registered') : pill('Talent', 'blue') + pill('Not registered yet')}</div></div>
      <section class="card"><h2 class="card__title">Details</h2><div class="details">${detail('IC number', t.ic)}${detail('Referral code', D.TAS[t.ta]?.referral)}${detail('Source', `${t.source} · ${t.ref}`)}${detail('State', t.state)}${detail('Email', t.email, true)}</div></section>
      <section class="card"><h2 class="card__title">${t.status === 'Jobseeker' ? 'Registration' : 'Invitation'}</h2><div class="details">
        ${detail('Invitation emailed', t.invited ? fmtDT(t.invited) : 'Not needed (QR code)')}${detail('Reminders sent', `${t.reminders} of ${D.RULES.reminders}`)}
        ${detail('Data kept until', t.keptUntil ? fmtDate(t.keptUntil) : '—')}${detail('Registered', t.registered ? fmtDT(t.registered) : '—')}
        ${t.status === 'Jobseeker' ? detail('Profile completeness', `${t.completeness}%`) : ''}</div></section>
      <section class="card"><h2 class="card__title">History</h2>${activityList(t.history)}</section>`;
    const footer = role() === 'ta' && t.status === 'Talent' ? `<button type="button" class="btn btn--ghost" data-act="correct-talent" data-ic="${t.ic}">Correct name or email</button>` : '';
    return layout({ top: topBack('Talent', '#/referrals'), body, footer });
  };

  // ---------- Talent Match Hub (#/talent-match & sub-views) ----------
  SCREENS.supply = () => { go('#/talent-match'); return ''; };
  SCREENS.invite = () => { go('#/talent-match'); return ''; };
  SCREENS.invitations = () => { go('#/talent-match'); return ''; };

  function renderMatchedVacancyCard(mv, state, detailAct, extraAttrs = '', obCase = null) {
    const recommended = obCase && db.cmState[obCase.id].recommended?.includes(mv.id);
    return `<div class="m-vac-card">
      <div class="m-vac-card__top">
        ${companyLogoSvg(mv.company)}
        <div class="m-vac-card__info">
          <strong style="font-size:14px;color:var(--navy)">${esc(mv.title)}</strong>
          <span class="small muted">${esc(mv.company)} · ${esc(state)}</span>
          <span style="font-size:13px;font-weight:600;color:var(--text)">${esc(mv.salary)}</span>
        </div>
        <div class="m-vac-card__score">
          <span class="small muted" style="font-size:10.5px">Matching Score</span>
          <strong class="m-vac-card__score-val">${mv.matchScore}%</strong>
        </div>
      </div>
      <div>${pill(`✓ ${mv.matchReason}`, 'green')}</div>
      <div class="m-vac-card__actions">
        <button type="button" class="btn btn--ghost btn--sm" data-act="${detailAct}" data-title="${esc(mv.title)}" data-company="${esc(mv.company)}" data-salary="${esc(mv.salary)}" data-score="${mv.matchScore}" data-reason="${esc(mv.matchReason)}" data-state="${esc(state)}" ${extraAttrs}>View Job Detail</button>
        <button type="button" class="btn btn--primary btn--sm" data-act="recommend-vacancy" data-title="${esc(mv.title)}" data-company="${esc(mv.company)}"
          ${obCase ? `data-ob-case="${esc(obCase.id)}" data-ob-vacancy="${esc(mv.id)}"` : ''}${recommended ? ' disabled' : ''}>${recommended ? 'Recommended' : 'Recommend Vacancy'}</button>
      </div>
    </div>`;
  }

  SCREENS['talent-match'] = (r) => {
    if (session.dept !== 'talent') return SCREENS.home();
    const states = scopedStates();
    if (!states.includes(ui.tmhState)) ui.tmhState = states[0];
    const state = ui.tmhState;
    const sub = r.parts[1] || '';

    // Sub-view 1: Talent List for a Sector
    if (sub === 'talents') {
      const sector = D.SECTORS.find((s) => s.id === r.parts[2]) || D.SECTORS[0];
      const skills = [...new Set(sector.talents.flatMap((t) => t.skills))];
      const exps = [...new Set(sector.talents.map((t) => t.experience))];
      const q = ui.query.trim().toLowerCase();
      const filtered = sector.talents.filter((t) =>
        (!q || t.name.toLowerCase().includes(q) || t.occupation.toLowerCase().includes(q)) &&
        (!ui.tmhQual || t.qualificationLevel === ui.tmhQual) &&
        (!ui.tmhSkill || t.skills.includes(ui.tmhSkill)) &&
        (!ui.tmhExp || t.experience === ui.tmhExp) &&
        (!ui.tmhEmp || t.employmentStatus === ui.tmhEmp),
      );

      const body = `<p class="sub">${esc(state)} · ${sector.supply} Eligible Talents</p>
        <div class="m-filter-card">
          ${search('Search talent name')}
          <div class="grid-2">
            <div class="field"><label class="field__label" for="f-tq">Qualification</label>
              <select class="select" id="f-tq" data-change="tmhQual">
                <option value="">All</option>
                ${['Certificate', 'Diploma', 'Degree'].map((lv) => `<option value="${lv}"${ui.tmhQual === lv ? ' selected' : ''}>${lv}</option>`).join('')}
              </select></div>
            <div class="field"><label class="field__label" for="f-tsk">Skills</label>
              <select class="select" id="f-tsk" data-change="tmhSkill">
                <option value="">All skills</option>
                ${skills.map((sk) => `<option value="${esc(sk)}"${ui.tmhSkill === sk ? ' selected' : ''}>${esc(sk)}</option>`).join('')}
              </select></div>
          </div>
          <div class="grid-2">
            <div class="field"><label class="field__label" for="f-tex">Experience</label>
              <select class="select" id="f-tex" data-change="tmhExp">
                <option value="">All</option>
                ${exps.map((ex) => `<option value="${esc(ex)}"${ui.tmhExp === ex ? ' selected' : ''}>${esc(ex)}</option>`).join('')}
              </select></div>
            <div class="field"><label class="field__label" for="f-tem">Status</label>
              <select class="select" id="f-tem" data-change="tmhEmp">
                <option value="">All statuses</option>
                ${['Fresh Graduate', 'Unemployed', 'Employed (Seeking)'].map((st) => `<option value="${st}"${ui.tmhEmp === st ? ' selected' : ''}>${st}</option>`).join('')}
              </select></div>
          </div>
        </div>
        <div class="list">${filtered.map((t) => `<section class="card" style="padding:13px 14px">
          <div class="row row--between">
            <strong style="font-size:15px;color:var(--navy)">${esc(t.name)}</strong>
            ${pill(t.employmentStatus, t.employmentStatus === 'Unemployed' ? 'amber' : t.employmentStatus === 'Fresh Graduate' ? 'blue' : 'green')}
          </div>
          <p class="small muted">${esc(t.qualification)} · ${esc(t.experience)}</p>
          <p style="font-size:13px;color:var(--navy)"><b>${esc(t.occupation)}</b> · <span class="muted">${esc(t.skills.join(', '))}</span></p>
          <div class="row row--between" style="padding-block-start:4px">
            ${t.resume ? `<button type="button" class="m-resume-btn" data-act="open-resume" data-sector="${sector.id}" data-id="${t.id}">${esc(t.resume)}</button>` : '<span class="small muted">No resume uploaded</span>'}
            <a class="btn btn--primary btn--sm" href="#/talent-match/matched-vacancies/${sector.id}/${t.id}">Find Jobs</a>
          </div>
        </section>`).join('') || empty('No talent matches the selected filters.')}</div>`;

      return layout({ top: topBack(`Talent List – ${sector.name}`, '#/talent-match'), body });
    }

    // Sub-view 2: Matched Vacancies for a Talent
    if (sub === 'matched-vacancies') {
      const sector = D.SECTORS.find((s) => s.id === r.parts[2]) || D.SECTORS[0];
      const talent = sector.talents.find((t) => t.id === r.parts[3]) || sector.talents[0];
      const body = `<div class="case-head"><p class="h1">Matched Vacancies – ${esc(talent.name)}</p><p class="sub">Desired occupation: ${esc(talent.occupation)} · ${esc(state)}</p></div>
        <div class="list">${talent.matchedVacancies.map((mv) => renderMatchedVacancyCard(mv, state, 'tmh-job-detail')).join('')}</div>`;
      return layout({ top: topBack(talent.name, `#/talent-match/talents/${sector.id}`), body });
    }

    // Sub-view 3: Vacancy List for a Sector
    if (sub === 'vacancies') {
      const sector = D.SECTORS.find((s) => s.id === r.parts[2]) || D.SECTORS[0];
      const body = `<p class="sub">${esc(state)} · ${sector.demand} Job Openings</p>
        <div class="list">${sector.vacancies.map((v) => `<div class="m-vac-card">
          <div class="m-vac-card__top">
            ${companyLogoSvg(v.employer)}
            <div class="m-vac-card__info">
              <strong style="font-size:14px;color:var(--navy)">${esc(v.title)}</strong>
              <span class="small muted">${esc(v.employer)} · ${esc(state)}</span>
              <span style="font-size:13px;font-weight:600">${esc(v.salary)}</span>
              <span class="small muted">${v.openings} openings</span>
            </div>
          </div>
          <div class="m-vac-card__actions">
            <button type="button" class="btn btn--ghost btn--sm" data-act="tmh-job-detail" data-title="${esc(v.title)}" data-company="${esc(v.employer)}" data-salary="${esc(v.salary)}" data-openings="${v.openings}" data-state="${esc(state)}">View Job Detail</button>
            <a class="btn btn--primary btn--sm" href="#/talent-match/matched-talents/${sector.id}/${v.id}" data-act="init-vacancy-matches" data-sector="${sector.id}" data-vacancy="${v.id}">Find Talents</a>
          </div>
        </div>`).join('')}</div>`;
      return layout({ top: topBack(`Vacancies – ${sector.name}`, '#/talent-match'), body });
    }

    // Sub-view 4: Matched Talents for a Vacancy
    if (sub === 'matched-talents') {
      const sector = D.SECTORS.find((s) => s.id === r.parts[2]) || D.SECTORS[0];
      const vacancy = sector.vacancies.find((v) => v.id === r.parts[3]) || sector.vacancies[0];
      const isTa = role() === 'ta';
      const validIds = vacancy.matches.map((m) => m.id);
      const selected = ui.tmhPick.filter((id) => validIds.includes(id));

      const body = `<div class="case-head"><p class="h1">${esc(vacancy.title)}</p><p class="sub">${esc(vacancy.employer)} · ${esc(state)}</p></div>
        <div class="stats">
          ${stat('Job openings', vacancy.openings, '', '', 'blue', 'work')}
          ${stat('Potential matches', vacancy.matches.length, '', '', 'blue', 'groups')}
          ${stat('Selected talents', selected.length, '', '', 'green', 'how_to_reg')}
        </div>
        <h2 class="h2">Matched Talents</h2>
        <div class="list">${vacancy.matches.map((m) => {
          const checked = selected.includes(m.id);
          const fitPill = pill(m.fit, m.fit === 'Meets requirements' ? 'green' : 'amber');
          return isTa
            ? `<label class="cand${checked ? ' cand--on' : ''}" style="cursor:pointer">
                <input class="check" type="checkbox" data-act="toggle-tmh-pick" value="${esc(m.id)}"${checked ? ' checked' : ''}>
                <span style="flex:1"><span class="cand__name" style="display:block">${esc(m.name)}</span><span class="cand__meta" style="display:block">${esc(m.qualification)} · ${esc(m.occupation)}</span>${fitPill}</span>
              </label>`
            : `<div class="cand"><span style="flex:1"><span class="cand__name" style="display:block">${esc(m.name)}</span><span class="cand__meta" style="display:block">${esc(m.qualification)} · ${esc(m.occupation)}</span>${fitPill}</span></div>`;
        }).join('')}</div>`;

      const footer = isTa
        ? `<button type="button" class="btn btn--primary" data-act="invite-matched-talents" data-sector="${sector.id}" data-vacancy="${vacancy.id}"${selected.length ? '' : ' disabled'}>Invite ${selected.length} ${selected.length === 1 ? 'Talent' : 'Talents'} to Apply</button>`
        : '';
      return layout({ top: topBack('Matched Talents', `#/talent-match/vacancies/${sector.id}`), body, footer });
    }

    // Overview
    const body = `<p class="sub">Compare TA talent supply against vacancy demand by sector, match eligible talents and vacancies, or plan acquisition.</p>
      <div class="m-filter-card">
        <div class="field">
          <label class="field__label" for="f-tmh-state">State</label>
          <select class="select" id="f-tmh-state" data-change="tmhState"${states.length === 1 ? ' disabled' : ''}>
            ${states.map((s) => `<option value="${esc(s)}"${s === state ? ' selected' : ''}>${esc(s)}</option>`).join('')}
          </select>
          <p class="field__hint">${states.length === 1 ? 'Your data scope is one state.' : 'Your national scope lets you choose any state.'}</p>
        </div>
      </div>
      <section class="card">
        <h2 class="card__title">Supply–Demand Overview</h2>
        <p class="sub">Illustrative data only · ${esc(state)}</p>
        ${vizBars('Sector', [{ name: 'TA Supply', color: VIZ.blue }, { name: 'Vacancy Demand', color: VIZ.orange }], D.SECTORS.map((s) => ({ label: s.name, values: [s.supply, s.demand] })))}
      </section>
      <h2 class="h2">Sector Supply &amp; Demand</h2>
      <div class="list">${D.SECTORS.map((s) => {
        const gap = s.supply - s.demand;
        const shortage = gap < 0;
        return `<section class="m-sector">
          <div class="row row--between">
            <h3 class="h2">${esc(s.name)}</h3>
            ${pill(shortage ? 'Shortage' : 'Surplus', shortage ? 'red' : 'green')}
          </div>
          <div class="m-sector__metrics">
            <div><span class="small muted">Supply</span><strong>${s.supply}</strong></div>
            <div><span class="small muted">Demand</span><strong>${s.demand}</strong></div>
            <div><span class="small muted">Gap</span><strong class="${shortage ? 'm-gap--neg' : 'm-gap--pos'}">${gap > 0 ? `+${gap}` : gap}</strong></div>
          </div>
          <div class="m-ai-box">
            <span class="m-label-row" style="font-weight:700;color:var(--navy)">${AI_SPARKLE}<span>AI Supply–Demand Insights</span></span>
            <div><h4>1. Demand Analysis</h4><p>${esc(s.insight.analysis)}</p></div>
            <div><h4>2. Recommended Actions</h4><ul>${s.insight.actions.map((ac) => `<li>${esc(ac)}</li>`).join('')}</ul></div>
          </div>
          <div class="m-sector__actions">
            <a class="btn btn--ghost btn--sm" href="#/talent-match/talents/${s.id}">View Talents</a>
            <a class="btn btn--ghost btn--sm" href="#/talent-match/vacancies/${s.id}">View Vacancies</a>
            <button type="button" class="btn btn--primary btn--sm" data-act="plan-acq" data-sector="${s.id}">Plan Acquisition</button>
          </div>
        </section>`;
      }).join('')}</div>`;

    return layout({ top: topBack('Talent Match Hub', '#/home'), body });
  };

  // ---------- Reports (#/reports: Talent Reports & Counselling Reports) ----------
  SCREENS.reports = () => {
    if (session.dept === 'talent') return talentReportsScreen();
    if (session.dept === 'counselling' && (role() === 'counsellor' || role() === 'sup')) return counsellingReportsScreen();
    return SCREENS.home();
  };

  const TA_REPORT_OPTIONS = [['engagement','Engagement Programme Performance'],['event','Event Programme Performance'],['cm','Case Management Referrals']];
  const stateMatches = (state) => !ui.trState || state === ui.trState;
  const dateMatches = (value) => {
    const date = String(value || '').slice(0,10);
    return (!ui.trFrom && !ui.trTo) || !!date && (!ui.trFrom || date >= ui.trFrom) && (!ui.trTo || date <= ui.trTo);
  };
  const reportCsv = (rows) => '\uFEFF' + rows.map(row=>row.map(value=>{
    let text=String(value ?? '');
    if (/^[=+\-@\t\r]/.test(text)) text="'"+text;
    return '"'+text.replaceAll('"','""')+'"';
  }).join(',')).join('\n');
  function talentReportRows() {
    if (session?.dept !== 'talent' || !['ta','sup'].includes(role())) return [];
    if (ui.trFrom && ui.trTo && ui.trFrom > ui.trTo) return [];
    if (ui.trReport === 'cm') return obVisible().filter(x=>stateMatches(x.state)&&dateMatches(x.receivedOn)).map(x=>{
      const s=db.cmState[x.id];
      return [x.id,x.name,x.state,x.receivedOn,OB_STAGES[obStage(s)][0],obMonthLabel(s),cmStatusOf(s).label,(s.recommended||[]).length,x.snapshot?.apps ?? null,
        s.recommendation === 'Recommend Case Closure' ? 'Yes':'No'];
    });
    const engagements=ui.trReport === 'engagement';
    const records=engagements ? myEngagements().filter(x=>x.status !== 'Cancelled') : myEvents();
    return records.filter(x=>stateMatches(x.state)&&dateMatches(x.date)).map(x=>[x.name,x.date,x.state,x.partnerCategory??null,x.audience??null,
      Number.isFinite(x.registered) ? x.registered : null]);
  }
  const TA_CM_HEADERS=['Case','Jobseeker','State','Received Date','Stage','Monitoring Month','Case Status','Vacancies Recommended','Applications','Closure Recommended'];
  const TA_PROGRAMME_HEADERS=['Programme','Date','State','Partner Category','Audience','Registrations'];
  function talentReportsScreen() {
    const cm=ui.trReport==='cm';
    const invalid=ui.trFrom && ui.trTo && ui.trFrom > ui.trTo;
    const rows=talentReportRows();
    const table=(heads,data)=>`<div class="parity-table-scroll" tabindex="0" role="region" aria-label="Report data"><table class="parity-table"><thead><tr>
      ${heads.map(x=>`<th scope="col">${esc(x)}</th>`).join('')}</tr></thead><tbody>${data.map(r=>`<tr>${r.map(x=>`<td>${esc(x??'Not recorded')}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    const rollup=(index,label)=>{
      const count=new Map();
      for (const row of rows) { const key=row[index]||'Not recorded'; count.set(key,(count.get(key)||0)+1); }
      return `<section class="card"><h2 class="card__title">${label}</h2>${vizBars(label,[{name:'Programmes',color:VIZ.blue}],
        Array.from(count,([label,value])=>({label,values:[value]})))}</section>`;
    };
    const body=`<p class="sub">View records stored in this mobile demo. Date, state and scope filters also apply to CSV export.</p>
      <div class="m-filter-card">
      ${field('trReport','Report',select('trReport',TA_REPORT_OPTIONS,ui.trReport,'data-change="trReport"'))}
      <div class="grid-2">
      ${field('trFrom','From Date',`<input class="input" id="f-trFrom" type="date" value="${esc(ui.trFrom)}" data-change="trFrom">`)}
      ${field('trTo','To Date',`<input class="input" id="f-trTo" type="date" value="${esc(ui.trTo)}" data-change="trTo">`)}</div>
      ${field('trState','State',select('trState',[['','All states in my scope'],...scopedStates().map(x=>[x,x])],ui.trState,'data-change="trState"'))}
      <button class="btn btn--primary btn--block" type="button" data-act="export-talent-report"${invalid ? ' disabled' : ''}>Export Report</button></div>
      ${invalid ? notice('amber','info','From Date must be on or before To Date.') : !rows.length ? empty('No records match these filters.') : cm ?
        `<div class="stats">${stat('Received',rows.length)}${stat('Vacancies Recommended',rows.reduce((n,r)=>n+r[7],0))}
          ${stat('Recorded Applications',rows.reduce((n,r)=>n+(r[8]??0),0))}${stat('Closure Recommended',rows.filter(r=>r[9]==='Yes').length)}</div>
        <section class="card"><h2 class="card__title">Case Management Referrals</h2>${table(TA_CM_HEADERS,rows)}</section>` :
        `<div class="stats">${stat('Total Programmes',rows.length)}${stat('Recorded Registrations',rows.some(x=>x[5]!=null)?rows.reduce((n,r)=>n+(r[5]??0),0):'—')}</div>
        ${rollup(2,'Programmes by State')}${ui.trReport==='engagement'?rollup(3,'By Partner Category')+rollup(4,'By Target Audience'):''}
        <section class="card"><h2 class="card__title">Registrations by Programme</h2>${table(TA_PROGRAMME_HEADERS,rows)}</section>`}`;
    return layout({top:topBack('Talent Reports','#/home'),body});
  }

  function counsellingReportMetrics() {
    const availStates = access().scopeType === 'state' ? scopedStates() : D.ALL_STATES;
    const state = availStates.includes(ui.crState) ? ui.crState : '';
    const base = D.COUNSELLING_PERIODS.find((p) => p.id === ui.crPeriod) || D.COUNSELLING_PERIODS[0];
    const scale = state ? (D.COUNSELLING_STATE_WEIGHTS[state] || 0.15) : 1;
    const sc = (n) => Math.max(1, Math.round(n * scale));

    const bookingReq = state ? sc(base.bookingRequests) : base.bookingRequests;
    const accepted = state ? Math.round(bookingReq * (base.accepted / base.bookingRequests)) : base.accepted;
    const unable = Math.max(0, bookingReq - accepted);
    const accPct = Math.round((accepted / bookingReq) * 100);
    const unPct = 100 - accPct;

    const attended = state ? sc(base.attended) : base.attended;
    const cancellations = state ? sc(base.cancellations) : base.cancellations;
    const closedLim = state ? sc(base.closedAtLimit) : base.closedAtLimit;
    const totalSess = state ? sc(base.totalSessions) : base.totalSessions;
    const followUps = state ? sc(base.followUps) : base.followUps;
    const ratings = state ? base.counsellorRatings.filter(row=>D.USERS.some(user=>user.name===row.name &&
      user.access.some(a=>a.dept==='counselling' && a.role==='counsellor' && a.state===state))) : base.counsellorRatings;
    return {availStates,state,base,bookingReq,accepted,unable,accPct,unPct,attended,cancellations,closedLim,totalSess,followUps,ratings};
  }

  function counsellingReportsScreen() {
    const {availStates,state,base,bookingReq,accepted,unable,accPct,unPct,attended,cancellations,closedLim,totalSess,followUps,ratings}=counsellingReportMetrics();

    const cardHead = (icName, tone, title, sub) => `<div class="m-cr-head">
      <span class="m-cr-icon${tone === 'green' ? ' m-cr-icon--green' : ''}" aria-hidden="true">${MAT_ICONS[icName]}</span>
      <div><h2 class="card__title">${esc(title)}</h2><p class="small muted">${esc(sub)}</p></div>
    </div>`;

    const body = `<p class="sub">${state ? 'State counts are demo estimates. Rates and overall rating are period reference values.' : 'Counselling performance and key metrics from the demo snapshot.'}</p>
      <div class="m-filter-card">
        <div class="field">
          <label class="field__label" for="f-cr-per">Date Range</label>
          <select class="select" id="f-cr-per" data-change="crPeriod">
            ${D.COUNSELLING_PERIODS.map((p) => `<option value="${p.id}"${p.id === base.id ? ' selected' : ''}>${esc(p.label)}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field__label" for="f-cr-st">State</label>
          <select class="select" id="f-cr-st" data-change="crState">
            <option value="">All States</option>
            ${availStates.map((s) => `<option value="${esc(s)}"${state === s ? ' selected' : ''}>${esc(s)}</option>`).join('')}
          </select>
        </div>
        <button type="button" class="btn btn--primary btn--sm btn--block" data-act="export-counselling-report">${icon('download', 16)} Export Report</button>
      </div>

      <section class="card">
        ${cardHead('calendar_month', 'blue', '1. Booking', 'Booking requests and response time')}
        <div>
          <div class="m-cr-kpi">
            <div><strong class="m-cr-kpi__val">${fmtNum(bookingReq)}</strong><span class="small" style="display:block;font-weight:600;color:var(--navy)">Booking Requests</span></div>
            <span class="m-cr-kpi__trend">▲ ${esc(base.bookingTrend)}</span>
          </div>
        </div>
        <div class="m-cr-splits">
          <div class="m-cr-split">
            <span class="m-cr-mini m-cr-mini--green">${MAT_ICONS.task_alt}</span>
            <strong>${fmtNum(accepted)}</strong>
            <span class="small">Accepted</span>
            <span class="small muted">(${accPct}%)</span>
          </div>
          <div class="m-cr-split">
            <span class="m-cr-mini m-cr-mini--red">${MAT_ICONS.cancel}</span>
            <strong>${fmtNum(unable)}</strong>
            <span class="small">Unable to Accept</span>
            <span class="small muted">(${unPct}%)</span>
          </div>
          <div class="m-cr-split">
            <span class="m-cr-mini m-cr-mini--blue">${MAT_ICONS.schedule}</span>
            <strong>${esc(base.avgResponseHrs)}</strong>
            <span class="small muted">Avg. Response</span>
          </div>
        </div>
      </section>

      <section class="card">
        ${cardHead('groups', 'green', '2. Attendance and Cancellation', 'Appointment attendance and cancellations')}
        <div class="m-cr-kpi">
          <div><strong class="m-cr-kpi__val">${fmtNum(attended)}</strong><span class="small" style="display:block;font-weight:600;color:var(--navy)">Attended</span></div>
          <span class="m-cr-kpi__trend">▲ ${esc(base.attendedTrend)}</span>
        </div>
        ${donutChart('Attendance', 'Attendance Rate', [
          { label: 'Attended', value: base.attendanceSlices.attended, color: VIZ.aqua },
          { label: 'Did Not Attend (Without Notice)', value: base.attendanceSlices.noNotice, color: VIZ.orange },
          { label: 'Did Not Attend (With Earlier Notice)', value: base.attendanceSlices.earlierNotice, color: VIZ.blue },
        ], { centerValue: `${base.attendanceSlices.attended}%`, hideCounts: true, hideTable: true })}
        <div class="m-cr-side-pair">
          <div><strong>${fmtNum(cancellations)}</strong><span class="small muted">Cancellations</span></div>
          <div><strong>${fmtNum(closedLim)}</strong><span class="small muted">Closed at Cancellation Limit</span></div>
        </div>
      </section>

      <section class="card">
        ${cardHead('group', 'blue', '3. Sessions', 'Counselling sessions and follow-ups')}
        <div class="m-cr-kpi">
          <div><strong class="m-cr-kpi__val">${fmtNum(totalSess)}</strong><span class="small" style="display:block;font-weight:600;color:var(--navy)">Total Sessions</span></div>
          <span class="m-cr-kpi__trend">▲ ${esc(base.sessionsTrend)}</span>
        </div>
        ${donutChart('Session Type', 'Online', [
          { label: 'Online', value: base.onlinePct, color: VIZ.blue },
          { label: 'Face-to-Face', value: 100 - base.onlinePct, color: VIZ.aqua },
        ], { centerValue: `${base.onlinePct}%`, hideCounts: true, hideTable: true })}
        <div class="m-cr-side-pair m-cr-side-pair--one">
          <div><strong>${fmtNum(followUps)}</strong><span class="small muted">Follow-Ups</span></div>
        </div>
      </section>

      <section class="card">
        ${cardHead('star', 'green', '4. Rating', 'Average rating of counsellors')}
        <div class="m-cr-kpi">
          <div><strong class="m-cr-kpi__val">${esc(base.overallRating)} <span class="m-cr-kpi__denom">/ 5</span></strong><span class="small" style="display:block;font-weight:600;color:var(--navy)">Overall Rating</span></div>
          <span class="m-cr-kpi__trend">▲ ${esc(base.ratingTrend)}</span>
        </div>
        <div class="m-rating-bars" style="padding-block-start:6px;border-block-start:1px solid var(--line)">
          ${vizBars('Counsellor', [{ name: 'Rating', color: VIZ.blue }], ratings.map((c) => ({ label: c.name, values: [c.score] })), { max: 5, ticks: [1, 2, 3, 4, 5], hideTable: true })}
        </div>
      </section>`;

    return layout({ top: topBack('Counselling Reports', '#/home'), body });
  }

  // ---------- Counsellor ----------
  function apptItem(c, { showCounsellor = false, reassign = false } = {}) {
    const a = c.appointment;
    const online = a.type === 'Online';
    const line2 = `${showCounsellor ? `${counsellor(apptOwner(c)).name} · ` : ''}${c.jobseeker === undefined ? '' : `${showCounsellor ? '' : `${c.jobseeker} · `}`}${a.type}`;
    const line3 = online ? (a.link ? `${a.tool} · link sent` : 'Online meeting not created yet') : a.place;
    return `<div class="card row" style="gap:12px;align-items:flex-start"><span class="alert__icon">${icon(online ? 'video' : 'pin', 18)}</span>
      <a style="flex:1;text-decoration:none;color:inherit" href="#/cc/${encodeURIComponent(c.id)}"><span class="h2" style="display:block;font-size:14px">${esc(showCounsellor ? `${fmtTime(a.at)} · ${c.jobseeker}` : `${fmtDay(a.at)} · ${fmtTime(a.at)}`)}</span>
      <span class="sub" style="display:block">${esc(line2)}</span><span class="sub">${esc(line3)}</span></a>
      ${reassign ? `<button type="button" class="link-btn" data-act="reassign-appt" data-id="${esc(c.id)}">Reassign</button>` : ''}</div>`;
  }
  function homeCounsellor() {
    const cases = myCases(); const open = cases.filter((c) => c.status === 'Open'); const reqs = myRequests();
    const in7 = (iso) => { const t = d(iso); const n = new Date(); n.setHours(0, 0, 0, 0); const e = new Date(n); e.setDate(e.getDate() + 7); return t >= n && t < e; };
    const appts = open.filter((c) => upcoming(c) && apptOwner(c) === session.user && in7(c.appointment.at));
    const items = [...appts.map((c) => ({ at: c.appointment.at, html: apptItem(c) })), ...reqs.filter((r) => in7(r.slot)).map((r) => ({ at: r.slot, html: `<button type="button" class="card row" style="gap:12px;align-items:flex-start;inline-size:100%;text-align:start" data-act="open-request" data-id="${r.id}"><span class="alert__icon">${icon(r.type === 'Online' ? 'video' : 'pin', 18)}</span><span style="flex:1"><span class="h2" style="display:block;font-size:14px">${esc(fmtDay(r.slot))} · ${esc(fmtTime(r.slot))}</span><span class="sub" style="display:block">${esc(r.jobseeker)} · ${esc(r.type)}</span><span class="sub">${esc(counsellor(r.counsellor).office)}</span></span>${pill('Request', 'amber')}</button>` }))].sort((a, b) => a.at.localeCompare(b.at));
    const rt = ratingOf(db.cases.filter((c) => c.counsellor === session.user));
    const body = `${chips(access().chips)}<h2 class="h1" style="font-size:20px">My counselling</h2>
      <div class="stats">${stat('Booking requests', reqs.length, 'Waiting for you', '#/basket?tab=requests', reqs.length ? 'red' : '')}${stat('Open cases', open.length, '', '#/basket?tab=cases')}
        ${stat('Appointments today', appts.filter((c) => isToday(c.appointment.at)).length)}${stat('Average rating', rt.n ? rt.avg.toFixed(1) : '—', rt.n ? plural(rt.n, 'review') : 'No reviews yet')}</div>
      ${counsellingCharts([session.user], `${counsellor(session.user).name}’s`)}
      <div class="row row--between"><h2 class="h2">Next 7 days</h2><a class="link-btn" href="#/basket">Work basket</a></div>
      <div class="list">${items.map((x) => x.html).join('') || empty('Nothing in the next 7 days.')}</div>
      ${menu([['#/slots', 'clock', 'My available slots'], ['#/reports', 'chart', 'Reports']])}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }
  function caseCard(c) {
    const next = upcoming(c);
    const done = c.actions.filter((a) => a.status === 'Done').length;
    const tone = c.status === 'Open' ? (cancellationPending(c) ? pill('Cancellation to review','amber') : pill('Open', 'blue')) : pill('Closed');
    const line1 = role() === 'sup' ? `${counsellor(c.counsellor).name} · ${c.type}` : `${c.type}${next ? ` · next ${fmtDM(next.at)}, ${fmtTime(next.at)}` : c.status === 'Closed' ? ` · closed ${fmtDM(c.closedAt)}` : ' · no appointment set'}`;
    const line2 = c.status === 'Closed' ? `${c.closeReason}${c.rating ? ` · rated ${plural(c.rating.stars, 'star')}` : ''}` : role() === 'sup' ? `${next ? `Next ${isToday(next.at) ? 'today' : fmtDM(next.at)}, ${fmtTime(next.at)} · ` : ''}actions ${done} of ${c.actions.length}` : `Actions done ${done} of ${c.actions.length} · opened ${fmtDM(c.opened)}`;
    return card(`#/cc/${encodeURIComponent(c.id)}`, c.id, tone, c.jobseeker, line1, line2);
  }
  function requestCard(r) {
    return `<button type="button" class="case-card" style="inline-size:100%;text-align:start" data-act="open-request" data-id="${r.id}"><span class="case-card__top"><span class="case-card__ref">${esc(r.id)}</span>${pill('Pending', 'amber')}</span>
      <p class="case-card__title">${esc(r.jobseeker)}</p><p class="case-card__meta">${esc(r.type)} · ${esc(fmtDay(r.slot))} ${d(r.slot).getFullYear()}, ${esc(fmtTime(r.slot))}</p><p class="case-card__meta">Received ${esc(fmtWhen(r.received))} · ${esc(r.route.toLowerCase())}</p></button>`;
  }
  function basketCounsellor() {
    const reqs = myRequests(); const cases = myCases().sort((a, b) => (a.status === b.status ? b.opened.localeCompare(a.opened) : a.status === 'Open' ? -1 : 1));
    const tab = (k, l, n) => `<a role="tab" href="#/basket?tab=${k}" aria-selected="${ui.cTab === k}">${l} · ${n}</a>`;
    const body = `<nav class="tabs" role="tablist" aria-label="Work basket" style="margin-block-start:0">${tab('requests', 'Requests', reqs.length)}${tab('cases', 'Cases', cases.length)}</nav>
      ${ui.cTab === 'requests' ? `<div class="list">${reqs.map(requestCard).join('') || empty('No booking requests waiting.')}</div>` : `<div class="list">${cases.map(caseCard).join('') || empty('No cases yet.')}</div>`}`;
    return layout({ top: topTitle('Work basket'), body, nav: 'basket' });
  }

  SCREENS.request = (r) => ({ html: basketCounsellor(), after: () => ACTIONS['open-request']({ dataset: { id: r.parts[1] } }) });

  SCREENS.opened = (r) => {
    const c = caseById(r.parts[1]);
    if (!c) return SCREENS.home();
    const a = c.appointment;
    const body = `<div style="text-align:center;padding-block:40px 10px"><span style="display:grid;place-items:center;inline-size:64px;block-size:64px;border-radius:50%;margin-inline:auto;background:var(--green-soft);color:var(--green)">${icon('calcheck', 28)}</span>
      <h1 class="h1" style="margin-block:16px 6px" tabindex="-1">Case opened</h1><p class="sub">${esc(c.id)} for ${esc(c.jobseeker)}. The jobseeker was emailed the appointment.</p></div>
      <section class="card"><div class="details">${detail('First appointment', `${fmtDay(a.at)} · ${fmtTime(a.at)}`)}${detail(a.type === 'Online' ? 'Session' : 'Place', a.type === 'Online' ? 'Online' : a.place)}</div></section>`;
    return layout({ body, footer: `<a class="btn btn--ghost" href="#/basket?tab=requests">Back to work basket</a><a class="btn btn--primary" href="#/cc/${encodeURIComponent(c.id)}">Open case</a>` });
  };

  SCREENS.cc = (r) => {
    const c = caseById(r.parts[1]);
    const back = role() === 'sup' ? '#/cases' : '#/basket?tab=cases';
    if (!c || !myCases().includes(c)) return noAccess('Counselling case', 'This case is not in your data scope.', back);
    const tab = ['overview', 'sessions', 'plan', 'history'].includes(r.parts[2]) ? r.parts[2] : 'overview';
    const base = `#/cc/${encodeURIComponent(c.id)}`;
    const tabs = [['overview', 'Overview'], ['sessions', 'Sessions'], ['plan', 'Action plan'], ['history', 'History']].map(([k, l]) => `<a role="tab" href="${base}/${k}" aria-selected="${k === tab}">${l}</a>`).join('');
    const can = canAct(c);
    const done = c.actions.filter((a) => a.status === 'Done').length;
    const head = `<div class="case-head"><p class="h1">${esc(c.jobseeker)}</p><p class="sub">Opened ${esc(fmtDate(c.opened))} · no-shows ${c.noShows} of ${D.RULES.noShowLimit}</p>
      <div class="chips">${c.status === 'Open' ? pill('Open', 'blue') : pill('Closed')}${c.eis ? pill('EIS', 'green') : ''}</div><nav class="tabs" role="tablist" aria-label="Case sections">${tabs}</nav></div>`;
    const ro = role() === 'sup' ? notice('blue', 'info', 'Read only. The counsellor manages this case.') : '';
    const actions = `<section class="card" style="padding-block-end:4px"><div class="card__head"><h2 class="card__title">Career action plan</h2><span class="sub">${done} of ${c.actions.length} done</span></div>
      <div class="people">${c.actions.map((a) => `<div class="person"><span class="person__text"><span class="detail__value" style="display:block">${esc(a.text)}</span>${a.event ? `<span class="person__meta">Event invitation: ${esc(db.events.find((e) => e.id === a.event)?.name || a.event)}</span>` : ''}<span class="person__meta" style="display:block">Last updated: ${a.updatedAt || a.createdAt ? esc(fmtDT(a.updatedAt || a.createdAt)) : 'Not recorded'}</span></span>
        ${pill(a.status || 'To do',a.status === 'Done' ? 'green':'amber')}
        ${assignedCounsellor(c)&&c.status==='Open' ? `<button class="btn btn--ghost btn--sm" type="button" data-act="edit-action" data-id="${esc(c.id)}" data-action="${esc(a.id)}" aria-label="Edit action: ${esc(a.text)}">Edit</button>`:''}</div>`).join('') || empty('No actions yet.')}</div></section>`;
    let body = head + ro; let footer = '';
    if (tab === 'overview') {
      const next = upcoming(c);
      body += `<section class="card"><h2 class="card__title">Jobseeker</h2><div class="details">${detail('IC number', maskIC(c.ic))}${detail('State', c.state)}${detail('Education', c.education)}${detail('Without a job', c.withoutJob)}
          ${detail('Question score', c.score)}${detail('Route', c.route)}${detail('EIS', c.eis ? 'Results added to ECP' : 'Not EIS')}</div></section>
        ${c.status === 'Open' ? `<h2 class="h2">Next appointment</h2>${next ? `<button type="button" class="card row" style="gap:12px;inline-size:100%;text-align:start" ${can ? `data-act="manage-appt" data-id="${esc(c.id)}"` : 'disabled'}>
          <span class="alert__icon">${icon(next.type === 'Online' ? 'video' : 'pin', 18)}</span><span style="flex:1"><span class="h2" style="display:block;font-size:14px">${esc(fmtDay(next.at))} · ${esc(fmtTime(next.at))}</span>
          <span class="sub" style="display:block">${esc(counsellor(apptOwner(c)).name)} · ${esc(next.type)}</span><span class="sub">${esc(next.type === 'Online' ? (next.link ? `${next.tool} · link sent` : 'Online meeting not created yet') : next.place)}</span></span>${pill('Scheduled', 'amber')}</button>`
          : `<section class="card"><p class="sub">No upcoming appointment.</p>${can ? `<button type="button" class="btn btn--ghost btn--block" data-act="reschedule" data-id="${esc(c.id)}" data-mode="new">Set next appointment</button>` : ''}</section>`}` : ''}
        ${c.status === 'Closed' ? `<section class="card"><h2 class="card__title">Case closed</h2><div class="details">${detail('Closed on', fmtDT(c.closedAt))}${detail('Final Outcome', c.finalOutcome || c.closeReason)}${c.closingNotes ? detail('Closing Notes', c.closingNotes, true) : ''}</div>
          ${c.rating ? `<div><p class="detail__label">Rating</p><p class="stars" aria-label="${c.rating.stars} of 5 stars">${'★'.repeat(c.rating.stars)}${'☆'.repeat(5 - c.rating.stars)}</p><p class="sub">“${esc(c.rating.comment)}”</p></div>` : '<p class="sub">The jobseeker was asked for an optional review.</p>'}</section>` : ''}
        ${actions}`;
    } else if (tab === 'sessions') {
      body += '<h2 class="h2">Appointment Attendance</h2><div class="list">'+counsellingAppointmentRows(c)+'</div>';
      const legacy = c.sessions.filter(s=>!s.appointmentId);
      if (legacy.length) body += '<h2 class="h2">Earlier Session Results</h2><div class="list">'+legacy.map(s=>
        `<section class="card"><h3 class="card__title">${esc(fmtDT(s.at))}</h3><p>${esc(s.result)}</p></section>`).join('')+'</div>';
    } else if (tab === 'plan') {
      body += `${actions}${can ? `<button type="button" class="btn btn--ghost btn--block" data-act="add-action" data-id="${esc(c.id)}">Add action</button>` : ''}<p class="field__hint">The jobseeker updates the status of each action in the jobseeker app; you review it.</p>`;
    } else body += `<section class="card"><h2 class="card__title">History</h2>${activityList(c.history)}</section>`;
    if (role() === 'counsellor') footer = `<button type="button" class="btn btn--ghost" data-act="export-report" data-id="${esc(c.id)}">Export report</button>
      ${assignedCounsellor(c) ? `<button type="button" class="btn btn--ghost" data-act="refer-to-event" data-id="${esc(c.id)}">Refer to event</button>` : ''}
      ${can && c.counsellor === session.user ? `<button type="button" class="btn btn--danger" data-act="close-case" data-id="${esc(c.id)}">Close case</button>` : ''}`;
    return layout({ top: topBack(c.id, back), body, footer });
  };

  // Counsellor Available Slots with Mobile Month Calendar + Public Holidays
  SCREENS.slots = () => {
    if (role() !== 'counsellor') return SCREENS.home();
    const mine = db.slots.filter((s) => s.counsellor === session.user && s.at.slice(0, 10) >= TODAY_KL).sort((a, b) => a.at.localeCompare(b.at));
    const byDay = new Map();
    mine.forEach((s) => {
      const k = s.at.slice(0, 10);
      const list = byDay.get(k) || [];
      list.push(s);
      byDay.set(k, list);
    });
    const hols = new Map((D.HOLIDAYS.Selangor || []).map((h) => [h.date, h.name]));
    const month = ui.slotMonth;
    const selDay = ui.slotDay;
    const inMonth = mine.filter((s) => s.at.startsWith(month));
    const countSt = (st) => inMonth.filter((s) => s.status === st).length;
    const daySlots = byDay.get(selDay) || [];
    const holName = hols.get(selDay);
    const TONE = { Booked: 'blue', Open: 'green', Closed: '' };
    const DOT = { Open: 'open', Booked: 'booked', Closed: 'closed' };

    const gridRows = weeksOfMonth(month).map((week) => `<tr>${week.map((day, idx) => {
      const weekend = idx === 0 || idx === 6;
      if (!day) return `<td class="${weekend ? 'is-weekend' : ''}"></td>`;
      const list = byDay.get(day) || [];
      const cls = [weekend && 'is-weekend', day < TODAY_KL && 'is-past', day === TODAY_KL && 'is-today', hols.has(day) && 'is-holiday'].filter(Boolean).join(' ');
      return `<td class="${cls}"><button type="button" class="m-cal__day" data-act="slot-day" data-day="${day}" aria-pressed="${day === selDay}" aria-label="${esc(fmtLongDay(day))}">
        <span class="m-cal__num">${Number(day.slice(8))}</span>
        <span class="m-cal__dots">${list.map((s) => `<span class="m-cal__dot m-cal__dot--${DOT[s.status]}"></span>`).join('')}</span>
      </button></td>`;
    }).join('')}</tr>`).join('');

    const body = `<p class="sub">Jobseekers see only open slots with no pending request or accepted appointment.</p>
      <section class="card m-cal">
        <div class="m-cal__bar">
          <div class="m-cal__nav">
            <button type="button" class="m-cal__step" data-act="slot-month" data-step="-1" aria-label="Previous month">‹</button>
            <span class="m-cal__month">${esc(fmtMonthYear(month))}</span>
            <button type="button" class="m-cal__step" data-act="slot-month" data-step="1" aria-label="Next month">›</button>
          </div>
          <button type="button" class="m-cal__today" data-act="slot-today">Today</button>
        </div>
        <ul class="m-cal__legend">
          <li><span class="m-cal__dot m-cal__dot--open"></span>Open <b>${countSt('Open')}</b></li>
          <li><span class="m-cal__dot m-cal__dot--booked"></span>Booked <b>${countSt('Booked')}</b></li>
          <li><span class="m-cal__dot m-cal__dot--closed"></span>Closed <b>${countSt('Closed')}</b></li>
        </ul>
        <table class="m-cal__grid" aria-label="Slots in ${esc(fmtMonthYear(month))}">
          <thead><tr>${DAYS.map((dn, i) => `<th scope="col" class="${i === 0 || i === 6 ? 'is-weekend' : ''}">${dn}</th>`).join('')}</tr></thead>
          <tbody>${gridRows}</tbody>
        </table>
        <div class="m-cal__day-panel">
          <p class="h2" style="font-size:13.5px">${esc(fmtLongDay(selDay))}</p>
          ${holName ? notice('amber', 'calendar', `Public holiday in Selangor: <b>${esc(holName)}</b>`) : ''}
          ${daySlots.length
            ? `<div class="people">${daySlots.map((s) => `<div class="person">
                <span class="person__text detail__value">${esc(fmtTime(s.at))}</span>
                ${pill(s.status, TONE[s.status])}
                ${s.status === 'Booked' ? '' : `<button type="button" class="link-btn" data-act="toggle-slot" data-at="${s.at}">${s.status === 'Open' ? 'Close' : 'Reopen'}</button>`}
              </div>`).join('')}</div>`
            : `<p class="small muted">${selDay < TODAY_KL ? 'This day has passed.' : 'No slots opened on this day.'}</p>`}
        </div>
      </section>`;
    return layout({ top: topTitle('My available slots'), body, footer: '<button type="button" class="btn btn--primary" data-act="open-slot">Open another slot</button>', nav: 'slots' });
  };

  // ---------- TA Supervisor (Counselling) ----------
  function homeCounselSup() {
    const cases = myCases(); const open = cases.filter((c) => c.status === 'Open');
    const today = open.filter((c) => upcoming(c) && isToday(c.appointment.at)).sort((a, b) => a.appointment.at.localeCompare(b.appointment.at));
    const rt = ratingOf(cases);
    const body = `${chips(access().chips)}<h2 class="h1" style="font-size:20px">Counsellor supervision</h2>
      <div class="stats">${stat('Counsellors', Object.keys(D.COUNSELLORS).length)}${stat('Appointments today', today.length, '', '#/basket')}${stat('Open cases', open.length, '', '#/cases')}${stat('Average rating', rt.n ? rt.avg.toFixed(1) : '—', rt.n ? plural(rt.n, 'review') : '', '#/reviews')}</div>
      ${counsellingCharts(Object.keys(D.COUNSELLORS), 'Selangor counsellors’')}
      <div class="row row--between"><h2 class="h2">Today’s appointments</h2><a class="link-btn" href="#/basket">Appointments</a></div>
      <div class="list">${today.map((c) => apptItem(c, { showCounsellor: true })).join('') || empty('No appointments today.')}</div>
      ${menu([['#/basket', 'calendar', 'Appointments by day'], ['#/cases', 'folder', 'Counselling cases'], ['#/reviews', 'star', 'Reviews'], ['#/reports', 'chart', 'Reports']])}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }
  function dayIso(offset) { const t = new Date(); t.setDate(t.getDate() + offset); return isoOf(t).slice(0, 10); }
  function appointmentsScreen() {
    const day = dayIso(ui.day);
    const list = myCases().filter((c) => c.status === 'Open' && upcoming(c) && c.appointment.at.startsWith(day)).sort((a, b) => a.appointment.at.localeCompare(b.appointment.at));
    const opts = Array.from({ length: 7 }, (_, i) => { const t = d(`${dayIso(i)}T00:00`); return `<option value="${i}"${ui.day === i ? ' selected' : ''}>${i === 0 ? 'Today, ' : ''}${DAYS[t.getDay()]} ${t.getDate()} ${MONTHS[t.getMonth()]} ${t.getFullYear()}</option>`; }).join('');
    const body = `<div class="field"><label class="field__label" for="f-day">Day</label><select class="select" id="f-day" data-change="day">${opts}</select></div>
      <p class="sub">Reassign an appointment to another counsellor on the same day when the counsellor cannot attend.</p>
      <div class="list">${list.map((c) => apptItem(c, { showCounsellor: true, reassign: true })).join('') || empty('No appointments on this day.')}</div>`;
    return layout({ top: topTitle('Appointments'), body, nav: 'basket' });
  }
  SCREENS.cases = () => {
    if (role() !== 'sup' || session.dept !== 'counselling') return SCREENS.home();
    const list = myCases().sort((a, b) => (a.status === b.status ? b.opened.localeCompare(a.opened) : a.status === 'Open' ? -1 : 1));
    return layout({ top: topBack('Counselling cases', '#/home'), body: `<div class="list">${list.map(caseCard).join('')}</div>` });
  };
  SCREENS.reviews = () => {
    if (role() !== 'sup' || session.dept !== 'counselling') return SCREENS.home();
    const list = myCases().filter((c) => c.rating);
    const body = `<p class="sub">Ratings and comments jobseekers left after their case closed.</p><div class="list">${list.map((c) => `<section class="card"><div class="card__head"><span class="h2" style="font-size:14px">${esc(counsellor(c.counsellor).name)}</span><span class="stars" aria-label="${c.rating.stars} of 5 stars">${'★'.repeat(c.rating.stars)}${'☆'.repeat(5 - c.rating.stars)}</span></div><p class="detail__value">“${esc(c.rating.comment)}”</p><p class="sub">${esc(c.id)} · ${esc(fmtDate(c.rating.at))}</p></section>`).join('') || empty('No reviews yet.')}</div>`;
    return layout({ top: topBack('Reviews', '#/home'), body });
  };

  // ---------- Caseworker ----------
  function eisResults() {
    if (session?.dept!=='counselling' || role()!=='caseworker') return [];
    const inScope=new Set(db.caseload.filter(x=>x.eis).map(x=>x.ic));
    return db.cases.filter(c=>c.eis && inScope.has(c.ic)).flatMap(c=>{
      const base={jobseeker:c.jobseeker,counsellor:c.counsellor};
      const appointments=(c.pastAppointments||[]).flatMap(a=>{
        const attendance=ATTENDANCE.includes(a.attendance)?a.attendance:a.status==='Held'?'Attended':a.status==='No-show'?'DNA without notice':'';
        const result=a.nextActionPlan||'';
        return attendance||result?[{...base,at:a.at,counsellor:a.by||base.counsellor,attendance,result}]:[];
      });
      const covered=new Set((c.pastAppointments||[]).map(a=>a.id).filter(Boolean));
      const legacy=(c.sessions||[]).filter(row=>!covered.has(row.appointmentId)&&row.result).map(row=>
        ({...base,at:row.at,attendance:'',result:row.result}));
      return [...appointments,...legacy];
    }).sort((a,b)=>b.at.localeCompare(a.at));
  }
  const resultCard = (x) => `<section class="card"><div class="card__head"><span class="h2" style="font-size:14px">${esc(x.jobseeker)}</span><span class="sub">${esc(fmtDM(x.at))}</span></div>
    <p class="sub">${esc(counsellor(x.counsellor).name)}</p>
    <div class="details">${detail('Attendance',x.attendance || 'Not recorded')}${detail('Shared Result',x.result || 'No next action recorded',true)}</div></section>`;
  function homeCaseworker() {
    const cl = db.caseload; const res = eisResults();
    const body = `${chips(access().chips)}<h2 class="h1" style="font-size:20px">Counselling referrals</h2>
      <div class="stats">${stat('Jobseekers in your cases', cl.length, '', '#/basket')}${stat('Referred', cl.filter((x) => x.booking === 'Referred').length, '', '#/basket')}${stat('EIS results', res.length, 'Added to the ECP', '#/eis')}${stat('Booking inactive', cl.filter((x) => x.booking === 'Booking inactive').length, 'Can be referred', '#/basket')}</div>
      <div class="row row--between"><h2 class="h2">Latest EIS counselling results</h2><a class="link-btn" href="#/eis">See all</a></div>
      <div class="list">${res.slice(0, 2).map(resultCard).join('') || empty('No results yet.')}</div>
      ${menu([['#/basket', 'send', 'Refer to counselling'], ['#/eis', 'form', 'EIS counselling results']])}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }
  function referScreen() {
    const TONE = { 'Booking inactive': '', 'Booking active': 'green', Referred: 'blue' };
    const list = db.caseload.filter((x) => matches(x.name, x.ic));
    const body = `${chips(access().chips)}<div class="search">${search('Name or IC number')}</div>
      <div class="card people" style="padding-block:2px">${list.map((x) => `<div class="person" style="align-items:flex-start"><span class="person__text"><span class="person__name" style="display:block">${esc(x.name)}</span><span class="person__meta" style="display:block;margin-block-end:5px">IC ${esc(maskIC(x.ic))}${x.eis ? ' · EIS' : ''}</span>${pill(x.booking, TONE[x.booking])}</span>
        ${x.booking === 'Booking inactive' ? `<button type="button" class="link-btn" data-act="refer" data-ic="${x.ic}">Refer</button>` : x.booking === 'Referred' ? '<span class="sub">Referred</span>' : ''}</div>`).join('') || empty('No jobseekers match.')}</div>
      <p class="field__hint">A referral makes the booking option active even when the counsellor criteria are not met.</p>`;
    return layout({ top: topTitle('Refer to counselling'), body, nav: 'basket' });
  }
  SCREENS.eis = () => {
    if (role() !== 'caseworker') return SCREENS.home();
    return layout({ top: topBack('EIS counselling results', '#/home'), body: `<p class="sub">Counselling results of EIS jobseekers, added to their ECP in Case Management.</p><div class="list">${eisResults().map(resultCard).join('') || empty('No results yet.')}</div>` });
  };

  // ---------- Sheets ----------
  const dlg = document.getElementById('sheet');
  let sheetSubmit = null;
  function placeSheet() {
    const dev = document.querySelector('.device'); const r = dev.getBoundingClientRect();
    Object.assign(dlg.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px`, borderRadius: getComputedStyle(dev).borderRadius });
  }
  function openSheet(inner, onSubmit, { center = false, tall = false } = {}) {
    if (dlg.open) dlg.close();
    sheetSubmit = onSubmit;
    dlg.innerHTML = `<div class="sheet-dialog__scrim" data-act="close-sheet"></div><form class="sheet${center ? ' sheet--center' : ''}${tall ? ' sheet--tall' : ''}" id="sheet-form" novalidate aria-labelledby="sheet-title">${center ? '' : '<div class="sheet__handle"></div>'}${inner}</form>`;
    placeSheet(); dlg.showModal();
    const first = dlg.querySelector('input:not([type=radio]):not([type=checkbox]):not([type=hidden]):not([readonly]), textarea, select');
    if (first && !center && !tall) first.focus(); else dlg.querySelector('.btn--primary, .btn, .sheet__close')?.focus();
  }
  const closeSheet = () => { if (dlg.open) dlg.close(); };
  dlg.addEventListener('close', () => { if (!dlg.open) { dlg.innerHTML = ''; sheetSubmit = null; } });
  dlg.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!sheetSubmit) return;
    const form = e.target;
    form.querySelectorAll('[aria-invalid]').forEach((el) => el.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field__error[data-for]').forEach((el) => { el.hidden = true; });
    const fn = sheetSubmit;
    const result = fn(new FormData(form), form);
    if (result !== false) { if (sheetSubmit === fn) closeSheet(); render(); }
  });
  window.addEventListener('resize', () => { if (dlg.open) placeSheet(); });
  dlg.addEventListener('input', (e) => {
    const name = e.target.name;
    if (!name || !e.target.hasAttribute('aria-invalid')) return;
    e.target.removeAttribute('aria-invalid');
    const err = dlg.querySelector(`.field__error[data-for="${name}"]`);
    if (err) err.hidden = true;
  });
  function fieldError(form, name, msg) {
    const el = form.querySelector(`[name="${name}"]`);
    if (el) { el.setAttribute('aria-invalid', 'true'); el.focus(); }
    const err = form.querySelector(`.field__error[data-for="${name}"]`);
    if (err) { err.textContent = msg; err.hidden = false; }
    return false;
  }
  const errSlot = (name) => `<p class="field__error" data-for="${name}" role="alert" hidden></p>`;
  const sheetHead = (title, sub = '') => `<div class="sheet__body"><h2 class="sheet__title" id="sheet-title">${esc(title)}</h2>${sub ? `<p class="sub">${sub}</p>` : ''}`;
  const sheetFoot = (submit, tone = 'primary', extraBtn = '') => `</div><div class="footer">${extraBtn}<button type="button" class="btn btn--ghost" data-act="close-sheet">Cancel</button><button type="submit" class="btn btn--${tone}">${esc(submit)}</button></div>`;
  const field = (id, label, input, hint = '') => `<div class="field"><label class="field__label" for="f-${id}">${label}</label>${input}${errSlot(id)}${hint ? `<p class="field__hint">${hint}</p>` : ''}</div>`;
  const textInput = (id, value = '', extra = '') => `<input class="input" id="f-${id}" name="${id}" value="${esc(value)}" autocomplete="off" ${extra}>`;
  const textArea = (id, max, value = '', placeholder = '') => `<textarea class="textarea" id="f-${id}" name="${id}" maxlength="${max}"${placeholder ? ` placeholder="${esc(placeholder)}"` : ''}>${esc(value)}</textarea>`;
  const select = (id, opts, value, extra = '') => `<select class="select" id="f-${id}" name="${id}" ${extra}>${opts.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(value) ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
  const required = (fd, form, name, msg) => { const v = String(fd.get(name) || '').trim(); if (!v) { fieldError(form, name, msg); return null; } return v; };

  function toast(msg) {
    document.querySelector('.toast')?.remove();
    const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg;
    document.querySelector('.device').append(t); setTimeout(() => t.remove(), 3200);
  }
  function confirmBox({ title, text, ok, tone = 'primary', ic = 'send', iconTone = '' }, onOk) {
    openSheet(`<div class="sheet__body"><span class="confirm-icon"${iconTone ? ` style="background:var(--${iconTone}-soft);color:var(--${iconTone})"` : ''}>${icon(ic, 22)}</span><h2 class="sheet__title" id="sheet-title">${esc(title)}</h2><p class="sub">${esc(text)}</p></div>
      <div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Cancel</button><button type="submit" class="btn btn--${tone}">${esc(ok)}</button></div>`, onOk, { center: true });
  }
  function download(name, type, data) {
    const url = typeof data === 'string' && data.startsWith('data:') ? data : URL.createObjectURL(new Blob([data], { type }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
    if (!url.startsWith('data:')) setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const log = (list, text) => list.unshift({ at: nowISO(), by: me().name, text });

  function freeSlot(cid, at) { const s = db.slots.find((x) => x.counsellor === cid && x.at === at); if (s) s.status = 'Open'; }
  function bookSlot(cid, at) { let s = db.slots.find((x) => x.counsellor === cid && x.at === at); if (!s) { s = { counsellor: cid, at, status: 'Booked' }; db.slots.push(s); } s.status = 'Booked'; }
  const busy = (cid, at) => db.slots.some((x) => x.counsellor === cid && x.at === at && x.status === 'Booked') || db.cases.some((c) => upcoming(c) && apptOwner(c) === cid && c.appointment.at === at);

  // ---------- Rich Bottom Sheets: Events, Engagements, Job Detail, Resume, Case Management ----------
  function openCreateEventSheet(defaultName = '', defaultState = '') {
    const states = scopedStates();
    const st = defaultState && states.includes(defaultState) ? defaultState : states[0];
    openSheet(`${sheetHead('Create Event', 'Event Management module. The full event details follow the Events SRS.')}
      ${field('name', 'Event Name', textInput('name', defaultName))}
      <div class="grid-2">${field('date', 'Date', `<input class="input" id="f-date" name="date" type="date" min="${todayDate()}">`)}${field('state', 'State', select('state', states.map((s) => [s, s]), st))}</div>
      ${field('venue', 'Venue', textInput('venue'))}${sheetFoot('Create Event')}`, (fd, form) => {
      const name = required(fd, form, 'name', 'Enter the event name.'); if (!name) return false;
      const date = required(fd, form, 'date', 'Choose the event date.'); if (!date) return false;
      if (date < todayDate()) return fieldError(form, 'date', 'Choose a date from today.');
      const venue = required(fd, form, 'venue', 'Enter the venue.'); if (!venue) return false;
      const id = nextId('ev', 'EV');
      db.events.push({ id, name, date, state: fd.get('state'), venue, by: me().name, createdAt: nowISO() });
      save(); toast(`Event ${id} created in Event Management.`);
    });
  }

  function renderDemandCardsHtml(state, selectedIndustry) {
    const local = D.AI_INDUSTRY_DEMAND[state];
    const crossState = !local;
    const opts = [...(local || D.AI_INDUSTRY_DEMAND.Selangor)].sort((a, b) => b.demand - a.demand);
    const hint = crossState
      ? `No state sample for ${esc(state)}; showing Selangor sample rankings as reference.`
      : `Sample demand rankings for ${esc(state)}. Select an industry to align strategic sourcing.`;
    const cards = opts.map((opt, idx) => {
      const gap = opt.demand - opt.supply;
      const sel = selectedIndustry === opt.industry;
      return `<button type="button" class="m-demand-card${sel ? ' is-selected' : ''}" data-act="pick-eng-demand" data-industry="${esc(opt.industry)}" aria-pressed="${sel}">
        <span class="m-demand-card__tag">${crossState ? 'Cross-state ref' : idx === 0 ? '★ Top AI suggestion' : 'Industry demand'}</span>
        <strong>${esc(opt.industry)}</strong>
        <span class="m-demand-card__meta">${opt.demand} vac · ${opt.supply} talent · Gap ${gap > 0 ? `+${gap}` : gap}</span>
      </button>`;
    }).join('');
    return `<p class="field__hint">${hint}</p><div class="m-demand-grid">${cards}</div>`;
  }

  function engSheet(e, defaultIndustry = '') {
    const states = scopedStates();
    const initState = e?.state || states[0];
    const initDemand = e?.demandIndustry ?? defaultIndustry;
    const initAud = e?.audience || 'Both';
    const officerLabel = e ? userName(e.ta) : me().name;
    const codeLabel = e ? (D.TAS[e.ta]?.referral || '—') : (access().referral || '—');

    const inner = `<div class="sheet__head-bar">
        <div>
          <h2 class="sheet__title" id="sheet-title">${e ? `Change ${esc(e.name)}` : 'Register Engagement'}</h2>
          <p class="sub">${e ? 'The QR code and referral link stay the same.' : 'Record the strategic partner, select an AI-suggested demand industry, and generate a referral link and QR code.'}</p>
        </div>
        <button type="button" class="sheet__close" data-act="close-sheet" aria-label="Close">✕</button>
      </div>
      <div class="sheet__body">
        <input type="hidden" name="demandIndustry" id="f-demandIndustry" value="${esc(initDemand)}">
        <div class="field">
          <span class="field__label m-label-row">${AI_SPARKLE}<span>AI Suggested Industry Demand</span>${pill('Optional', 'blue')}</span>
          <div id="eng-demand-box">${renderDemandCardsHtml(initState, initDemand)}</div>
        </div>
        <fieldset class="field" style="border:0;margin:0;padding:0">
          <legend class="field__label" style="margin-block-end:6px">Target Audience / MFJ 2.0 Journey *</legend>
          <div class="m-aud-list">
            ${D.AUDIENCE_OPTIONS.map((opt) => `<label class="m-aud-card">
              <input type="radio" name="audience" value="${opt.value}"${initAud === opt.value ? ' checked' : ''}>
              <span><strong style="display:block;font-size:13px;color:var(--navy)">${esc(opt.label)}</strong><span class="small muted">${esc(opt.sub)}</span></span>
            </label>`).join('')}
          </div>
          <p class="field__hint">Engagement is independent of Event and does not create an Event ID or attendance QR.</p>
        </fieldset>
        <div class="grid-2">
          ${field('officer_ro', 'Talent Officer', `<input class="input" id="f-officer_ro" value="${esc(officerLabel)}" readonly>`)}
          ${field('code_ro', 'TA Referral Code', `<input class="input" id="f-code_ro" value="${esc(codeLabel)}" readonly>`)}
        </div>
        ${field('name', 'Engagement Name *', textInput('name', e?.name || '', 'placeholder="e.g. Talent Sourcing Engagement with Universiti A" maxlength="150"'))}
        ${field('org', 'Institution / Strategic Partner *', textInput('org', e?.org || '', 'placeholder="Name of partner" maxlength="150"'))}
        ${field('partnerCategory', 'Partner Category *', select('partnerCategory', [['', 'Select category'], ...D.PARTNER_CATEGORIES.map((c) => [c, c])], e?.partnerCategory || ''))}
        <div class="grid-2">
          ${field('date', 'Engagement Date *', `<input class="input" id="f-date" name="date" type="date" value="${esc(e?.date || '')}">`)}
          ${field('state', 'State *', select('state', states.map((s) => [s, s]), initState, 'data-change="eng-state"'))}
        </div>
        ${field('remarks', 'Engagement Remarks (Optional)', textArea('remarks', 500, e?.remarks || '', 'Brief engagement purpose / target group (optional)'))}
      ${sheetFoot(e ? 'Save Changes' : 'Save Engagement & Generate Link', 'primary', e ? '' : '<button type="button" class="btn btn--ghost" data-act="reset-eng-form">Reset</button>')}`;

    openSheet(inner, (fd, form) => {
      const name = required(fd, form, 'name', 'Enter the engagement name.'); if (!name) return false;
      const org = required(fd, form, 'org', 'Enter the partner name.'); if (!org) return false;
      const partnerCategory = required(fd, form, 'partnerCategory', 'Select a partner category.'); if (!partnerCategory) return false;
      const date = required(fd, form, 'date', 'Choose the engagement date.'); if (!date) return false;
      const payload = {
        name,
        org,
        partnerCategory,
        audience: fd.get('audience') || 'Both',
        demandIndustry: String(fd.get('demandIndustry') || '').trim() || undefined,
        remarks: String(fd.get('remarks') || '').trim() || undefined,
        date,
        state: fd.get('state'),
      };
      if (e) {
        Object.assign(e, payload);
        save(); toast('Engagement updated. The QR code is the same.'); return;
      }
      const id = nextId('eng', 'ENG');
      db.engagements.unshift({ id, ...payload, ta: session.user, status: 'Active', scans: 0, registered: 0 });
      save(); go(`#/engagement/${id}`); toast(`${id} registered with its QR code.`);
    }, { tall: true });
  }

  function openJobDetailSheet(job, backCmId = '') {
    const meta = D.JOB_DETAILS[job.title] || {
      applicants: 20, employmentType: 'Full-time', workMode: 'On-site',
      description: `Join ${job.company} as a ${job.title} to contribute to team operations and deliverables.`,
      responsibilities: [
        'Execute core role responsibilities according to company standards.',
        'Collaborate with cross-functional team members on daily operations.',
        'Maintain accurate documentation and meet performance targets.',
      ],
    };
    const backBtn = backCmId
      ? `<button type="button" class="btn btn--ghost" data-act="find-job-cm" data-id="${esc(backCmId)}">← Back to Matched Vacancies</button>`
      : '<button type="button" class="btn btn--ghost btn--block" data-act="close-sheet">Close</button>';

    openSheet(`<div class="sheet__head-bar">
        <div><h2 class="sheet__title" id="sheet-title">${esc(job.title)}</h2><p class="sub">${esc(job.company)} · ${esc(job.state)}</p></div>
        <button type="button" class="sheet__close" data-act="${backCmId ? 'find-job-cm' : 'close-sheet'}"${backCmId ? ` data-id="${esc(backCmId)}"` : ''} aria-label="Close">✕</button>
      </div>
      <div class="sheet__body">
        <div class="row" style="gap:10px">
          ${companyLogoSvg(job.company)}
          <div><strong style="font-size:14.5px;color:var(--navy);display:block">${esc(job.company)}</strong><span class="small muted">${esc(job.state)} · ${esc(meta.employmentType)} · ${esc(meta.workMode)}</span></div>
        </div>
        <section class="card"><div class="details">
          ${detail('Salary Range', job.salary)}
          ${job.score ? detail('Matching Score', `${job.score}%`) : ''}
          ${job.openings ? detail('Job Openings', `${job.openings} openings`) : ''}
          ${detail('People Applied', `${meta.applicants} applicants`)}
          ${job.reason ? detail('Match Criteria', pill(`✓ ${job.reason}`, 'green'), true, true) : ''}
        </div></section>
        <section class="card">
          <h3 class="card__title">Job Description</h3>
          <p class="detail__value">${esc(meta.description)}</p>
          <ul style="margin:6px 0 0;padding-inline-start:18px;display:grid;gap:4px;font-size:13px">${meta.responsibilities.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
        </section>
      </div>
      <div class="footer">${backBtn}</div>`, null, { tall: true });
  }

  function openFindJobCmSheet(caseId) {
    const item = scopedObById(caseId);
    if (!item) return;
    openSheet(`<div class="sheet__head-bar">
        <div>
          <h2 class="sheet__title" id="sheet-title">Matched Vacancies – ${esc(item.name)}</h2>
          <p class="sub">Desired occupation: ${esc(item.desiredOccupation)} · ${esc(item.state)}</p>
        </div>
        <button type="button" class="sheet__close" data-act="close-sheet" aria-label="Close">✕</button>
      </div>
      <div class="sheet__body">
        <h3 class="h2">Matched Vacancies</h3>
        <div class="list">${item.matchedVacancies.map((mv) => renderMatchedVacancyCard(mv, item.state, 'cm-job-detail', `data-cm-id="${esc(item.id)}"`, item)).join('')}</div>
      </div>
      <div class="footer"><button type="button" class="btn btn--ghost btn--block" data-act="close-sheet">Close</button></div>`, null, { tall: true });
  }

  function openReviewCmSheet(caseId) {
    const item = scopedObById(caseId);
    if (!item) return;
    const s = db.cmState[item.id];
    const stage = obStage(s);
    const length = obLength(s);
    const months = Array.from({length},(_,i)=>[i+1,'Month '+(i+1)+' of '+length]);
    const locked = s.month < length ? 'disabled' : '';
    const st = cmStatusOf(s);
    openSheet(`${sheetHead('OB Monitoring', esc(item.name + ' · ' + item.id))}
      ${notice(st.tone,'info',esc(st.label) + '. Assessment and recommendation are available at the end of the current stage. Closure is a recommendation only.')}
      ${field('stage','Monitoring Stage',select('stage',Object.entries(OB_STAGES).map(([code,value])=>[code,value[0]]),stage,'data-change="cm-monitoring-stage"'))}
      ${field('month','Monitoring Month',select('month',months,s.month,'data-change="cm-month"'))}
      <div class="grid-2">
      ${field('interviews','Verified Interviews',`<input class="input" id="f-interviews" name="interviews" type="number" min="0" max="99" value="${s.interviews}">`)}
      ${field('sessions','Verified Employability Sessions',`<input class="input" id="f-sessions" name="sessions" type="number" min="0" max="99" value="${s.sessions}">`)}</div>
      ${item.snapshot ? `<details><summary>MFJ Profile and Activity Snapshot</summary><div class="details">
        ${detail('Profile completion',item.snapshot.profilePct+'%')}${detail('Applications',item.snapshot.apps)}
        ${detail('Latest résumé',item.snapshot.resumeUpdated)}${detail('EIS interviews before referral',item.eisInterviews)}
        </div><p class="sub">Profile activity does not replace verified attendance.</p></details>` : ''}
      ${field('assessment','Motivation Assessment',select('assessment',[['','Pending'],['Motivated','Motivated'],['Not Motivated','Not Motivated']],s.assessment,locked))}
      ${field('recommendation','Officer Recommendation',select('recommendation',[['','Pending'],['Continue Follow-Up','Continue Follow-Up'],['Recommend Case Closure','Recommend Case Closure']],s.recommendation,locked))}
      ${field('justification','Supporting Evidence',textArea('justification',500,s.justification))}
      <label class="checkbox"><input type="checkbox" name="confirmed" value="1">I confirm these counts are based on verified records.</label>
      <p id="cm-form-error" class="field__error" role="alert" hidden></p>
      ${sheetFoot('Save Monitoring','primary',`<button type="button" class="btn btn--soft" data-act="find-job-cm" data-id="${esc(item.id)}">Find Jobs</button>`)}`,
      (fd,form) => {
        const show = (text) => { const error=form.querySelector('#cm-form-error'); error.textContent=text; error.hidden=false; return false; };
        if (!scopedObById(item.id)) return show('This case is outside your scope.');
        const stage = fd.get('stage'), month = Number(fd.get('month'));
        if (!Object.hasOwn(OB_STAGES,stage) || !Number.isInteger(month) || month < 1 || month > OB_STAGES[stage][1]) return show('Choose a valid stage and month.');
        const counts = ['interviews','sessions'].map(k => (fd.get(k)||'').trim());
        if (counts.some(x => !/^\d{1,2}$/.test(x))) return show('Enter whole attendance counts from 0 to 99.');
        if (!fd.get('confirmed')) return show('Confirm that the attendance counts are verified.');
        const assessment = month === OB_STAGES[stage][1] ? fd.get('assessment') || '' : '';
        const recommendation = month === OB_STAGES[stage][1] ? fd.get('recommendation') || '' : '';
        if (Boolean(assessment) !== Boolean(recommendation)) return show('Select both an assessment and a recommendation, or leave both pending.');
        const justification = String(fd.get('justification') || '').trim();
        if (!justification) return show('Enter supporting evidence.');
        db.cmState[item.id] = {...db.cmState[item.id],stage,month,interviews:Number(counts[0]),sessions:Number(counts[1]),assessment,recommendation,justification};
        save(); toast('Monitoring saved: '+obMonthLabel(db.cmState[item.id])+'.');
      }, {tall:true});
  }

  function openCounsellingAction(caseId,actionId) {
    const c=caseById(caseId);
    if(!assignedCounsellor(c)||c.status!=='Open')return;
    const action=actionId ? c.actions.find(a=>String(a.id)===actionId) : null;
    if(actionId&&!action)return;
    const isEligible=e=>e.date>=todayDate()&&e.status!=='Cancelled';
    const events=db.events.filter(e=>isEligible(e)||e.id===action?.event);
    const options=[['','No event'],...events.map(e=>[e.id,e.name+' · '+fmtDM(e.date)])];
    if(action?.event&&!events.some(e=>e.id===action.event))options.push([action.event,'Current event ('+action.event+')']);
    openSheet(`${sheetHead(action?'Edit action':'Add action','Only the jobseeker updates the action status.')}
      ${field('text','Action',textArea('text',500,action?.text||''),'Up to 500 characters.')}
      ${field('event','Event invitation (optional)',select('event',options,action?.event||''),'Saved in the shared action plan. No email is sent in this demo.')}
      ${sheetFoot(action?'Save changes':'Add to plan')}`,(fd,form)=>{
      if(!assignedCounsellor(c)||c.status!=='Open'||(action&&!c.actions.includes(action)))return false;
      const text=String(fd.get('text')||'').trim();
      if(!text||text.length>500)return fieldError(form,'text','Enter 1 to 500 characters.');
      const event=String(fd.get('event')||'');
      if(event&&event!==action?.event&&!db.events.some(e=>e.id===event&&isEligible(e)))return fieldError(form,'event','Choose an upcoming event.');
      if(event&&c.actions.some(a=>a!==action&&a.event===event))return fieldError(form,'event','This event is already in the action plan.');
      const at=nowISO();
      if(action)Object.assign(action,{text,event:event||undefined,updatedAt:at});
      else c.actions.push({id:crypto.randomUUID(),text,event:event||undefined,status:'To do',createdAt:at});
      log(c.history,action?'Updated a shared action':'Added a shared action');
      save();toast(action?'Action updated.':'Action added.');
    });
  }

  // ---------- Actions ----------
  const ACTIONS = {
    'close-sheet': () => closeSheet(),
    'focus-phone': () => {
      const on = document.body.classList.toggle('is-focused');
      const exitBtn = document.getElementById('exit-focus-btn');
      if (exitBtn) exitBtn.hidden = !on;
      if (dlg.open) placeSheet();
    },
    toast: (el) => toast(el.dataset.msg),
    'demo-accounts': () => openSheet(`${sheetHead('Demo accounts', 'Choose a caseworker to sign in. No real password is needed.')}
      <div class="list">${D.USERS.map((u) => `<button type="button" class="option" style="text-align:start;background:#fff" data-act="use-account" data-id="${u.id}"><span class="avatar avatar--sm avatar--navy">${esc(u.initials)}</span><span><span class="option__name" style="display:block">${esc(u.name)}</span><span class="option__meta">${esc([...new Set(u.access.map((a) => a.roleLabel))].join(' · '))} · ${esc(u.access.map((a) => deptLabel(a.dept)).join(' and '))}</span></span></button>`).join('')}</div>
      <p class="field__hint">The Administrator gives roles and creates counsellors on the web only, and jobseekers book, update actions and rate in the jobseeker app.</p></div><div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Close</button></div>`, null),
    'use-account': (el) => { closeSheet(); signIn(D.USERS.find((x) => x.id === el.dataset.id), true); },
    'pick-dept': (el) => { session.pick = el.dataset.dept; saveSession(); render(); },
    'enter-dept': () => { session.dept = session.pick || me().access[0].dept; delete session.pick; resetUi(); saveSession(); go('#/home'); },
    'switch-dept': (el, e) => { e.preventDefault(); session.pick = session.dept; session.dept = null; saveSession(); go('#/dept'); },
    logout: () => confirmBox({ title: 'Log out?', text: 'You will need to sign in again to see your work.', ok: 'Log out', ic: 'user' }, () => { session = null; saveSession(); resetUi(); go('#/signin'); }),
    reset: () => confirmBox({ title: 'Reset demo data?', text: 'All records, alerts and changes go back to the starting demo data.', ok: 'Reset', ic: 'reset' }, () => { db = D.seed(); save(); resetUi(); toast('Demo data reset.'); }),
    'toggle-notif': () => { db.settings.notifications = !db.settings.notifications; save(); render(); toast(`Notifications ${db.settings.notifications ? 'on' : 'off'}.`); },
    'set-filter': (el) => { ui[el.dataset.key] = el.dataset.f; render(); },
    'alert-filter': (el) => { ui.alertFilter = el.dataset.f; render(); },
    'read-alert': (el) => { const a = db.alerts.find((x) => x.id === el.dataset.id); if (a && !a.read) { a.read = true; save(); } },
    'read-all': () => { myAlerts().forEach((a) => { a.read = true; }); save(); render(); },
    copy: (el) => { const text = el.dataset.text; (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => toast(`${text} copied.`), () => toast(`Copied: ${text}`)); },

    // Calendars (Talent Event Calendar & Counsellor Slot Calendar)
    'cal-month': (el) => {
      const next = addMonthIso(ui.calMonth, Number(el.dataset.step));
      ui.calMonth = next;
      ui.calDay = next === TODAY_KL.slice(0, 7) ? TODAY_KL : `${next}-01`;
      render();
    },
    'cal-today': () => { ui.calMonth = TODAY_KL.slice(0, 7); ui.calDay = TODAY_KL; render(); },
    'cal-day': (el) => { ui.calDay = el.dataset.day; render(); },
    'slot-month': (el) => {
      const next = addMonthIso(ui.slotMonth, Number(el.dataset.step));
      ui.slotMonth = next;
      ui.slotDay = next === TODAY_KL.slice(0, 7) ? TODAY_KL : `${next}-01`;
      render();
    },
    'slot-today': () => { ui.slotMonth = TODAY_KL.slice(0, 7); ui.slotDay = TODAY_KL; render(); },
    'slot-day': (el) => { ui.slotDay = el.dataset.day; render(); },

    // TA & Talent Supervisor: Talent, Events, Engagements
    'correct-talent': (el) => {
      const t = talentByIc(el.dataset.ic);
      openSheet(`${sheetHead('Correct talent details', 'Only while the status is Talent. The change is logged with the values before and after.')}
        <div class="field"><span class="field__label">IC number (cannot be changed)</span><p class="input" style="background:var(--page)">${esc(t.ic)}</p></div>
        ${field('name', 'Name', textInput('name', t.name))}${field('email', 'Email', textInput('email', t.email, 'type="email" inputmode="email"'))}
        ${sheetFoot('Save correction')}`, (fd, form) => {
        const name = required(fd, form, 'name', 'Enter the name.'); if (!name) return false;
        const email = required(fd, form, 'email', 'Enter the email.'); if (!email) return false;
        if (!validEmail(email)) return fieldError(form, 'email', 'Enter an email like name@example.com.');
        if (name === t.name && email === t.email) return fieldError(form, 'name', 'Nothing has changed.');
        const changes = [];
        if (name !== t.name) changes.push(`name ${t.name} → ${name}`);
        if (email !== t.email) changes.push(`email ${t.email} → ${email}`);
        t.name = name; t.email = email; log(t.history, `Corrected ${changes.join('; ')}`);
        save(); toast('Talent details corrected.');
      });
    },
    'create-event': (el) => openCreateEventSheet(el.dataset.defaultName || '', el.dataset.state || ''),
    'register-eng': (el) => engSheet(null, el.dataset.industry || ''),
    'change-eng': (el) => engSheet(db.engagements.find((x) => x.id === el.dataset.id)),
    'pick-eng-demand': (el) => {
      const hidden = dlg.querySelector('#f-demandIndustry');
      const stateSel = dlg.querySelector('#f-state');
      const box = dlg.querySelector('#eng-demand-box');
      if (!hidden || !box) return;
      const picked = el.dataset.industry;
      hidden.value = hidden.value === picked ? '' : picked;
      box.innerHTML = renderDemandCardsHtml(stateSel ? stateSel.value : 'Selangor', hidden.value);
    },
    'reset-eng-form': () => {
      const form = dlg.querySelector('#sheet-form');
      if (!form) return;
      form.reset();
      const hidden = form.querySelector('#f-demandIndustry');
      const stateSel = form.querySelector('#f-state');
      const box = form.querySelector('#eng-demand-box');
      if (hidden) hidden.value = '';
      if (box && stateSel) box.innerHTML = renderDemandCardsHtml(stateSel.value, '');
    },
    'cancel-eng': (el) => {
      const e = db.engagements.find((x) => x.id === el.dataset.id);
      confirmBox({ title: `Cancel ${e.id}?`, text: 'It will stay in your list with the status Cancelled.', ok: 'Cancel Engagement', tone: 'danger', ic: 'undo', iconTone: 'red' }, () => { e.status = 'Cancelled'; save(); toast('Engagement cancelled.'); });
    },
    'share-eng': async (el) => {
      const e = db.engagements.find((x) => x.id === el.dataset.id);
      if (navigator.share) { try { await navigator.share({ title: e.name, url: engUrl(e) }); return; } catch { return; } }
      (navigator.clipboard?.writeText(engUrl(e)) || Promise.reject()).then(() => toast('Link copied to share.'), () => toast(engUrl(e)));
    },
    'download-qr': async (el) => {
      const e = db.engagements.find((x) => x.id === el.dataset.id);
      const url = await window.QRCode.toDataURL(engUrl(e), { margin: 2, width: 600, color: { dark: '#13235b', light: '#ffffff' } });
      download(`${e.id}-qr.png`, 'image/png', url); toast('QR code downloaded.');
    },
    withdraw: (el) => {
      const u = db.uploads.find((x) => x.id === el.dataset.id);
      confirmBox({ title: `Withdraw ${u.id}?`, text: 'It leaves the TA Supervisor’s approval list and no talent record is created from it. You cannot undo this.', ok: 'Withdraw', tone: 'danger', ic: 'undo', iconTone: 'red' }, () => {
        u.status = 'Withdrawn'; u.decidedAt = nowISO(); save(); toast('Upload withdrawn.');
      });
    },

    // Case Management Referrals & Talent Match Hub actions
    'review-cm': (el) => openReviewCmSheet(el.dataset.id),
    'find-job-cm': (el) => openFindJobCmSheet(el.dataset.id),
    'cm-job-detail': (el) => openJobDetailSheet({
      title: el.dataset.title,
      company: el.dataset.company,
      salary: el.dataset.salary,
      score: el.dataset.score,
      reason: el.dataset.reason,
      state: el.dataset.state,
    }, el.dataset.cmId),
    'tmh-job-detail': (el) => openJobDetailSheet({
      title: el.dataset.title,
      company: el.dataset.company,
      salary: el.dataset.salary,
      score: el.dataset.score,
      reason: el.dataset.reason,
      openings: el.dataset.openings,
      state: el.dataset.state,
    }),
    'recommend-vacancy': (el) => {
      if (!el.dataset.obCase) return toast('This Talent Match Hub action is a preview. No recommendation was saved.');
      const item = scopedObById(el.dataset.obCase);
      if (!item || !item.matchedVacancies.some((job) => job.id === el.dataset.obVacancy)) return;
      const p = db.cmState[item.id];
      p.recommended = [...new Set([...(p.recommended || []),el.dataset.obVacancy])];
      save(); openFindJobCmSheet(item.id); toast('Recommendation saved to this case.');
    },
    'open-resume': (el) => {
      const sector = D.SECTORS.find((s) => s.id === el.dataset.sector);
      const t = sector?.talents.find((x) => x.id === el.dataset.id);
      if (!t || !t.resume) return;
      openSheet(`<div class="sheet__head-bar">
          <div><h2 class="sheet__title" id="sheet-title">${esc(t.resume)}</h2><p class="sub">${esc(t.name)} · ${esc(t.occupation)} · ${esc(ui.tmhState)}</p></div>
          <button type="button" class="sheet__close" data-act="close-sheet" aria-label="Close">✕</button>
        </div>
        <div class="sheet__body">
          <section class="card"><div class="details">
            ${detail('Candidate', t.name)}
            ${detail('Qualification', t.qualification)}
            ${detail('Desired Occupation', t.occupation)}
            ${detail('Experience', t.experience)}
            ${detail('Employment Status', t.employmentStatus)}
            ${detail('Key Skills', t.skills.join(', '), true)}
          </div></section>
        </div>
        <div class="footer">
          <button type="button" class="btn btn--ghost" data-act="close-sheet">Close</button>
          <button type="button" class="btn btn--primary" data-act="toast" data-msg="Resume preview (${esc(t.resume)}) ready.">Download Resume</button>
        </div>`, null);
    },
    'plan-acq': (el) => {
      const sector = D.SECTORS.find((s) => s.id === el.dataset.sector);
      if (!sector) return;
      const gap = Math.abs(sector.demand - sector.supply);
      const sub = sector.demand > sector.supply
        ? `Demand exceeds supply by ${gap} openings in ${ui.tmhState}. Choose how to source additional talent.`
        : `Supply exceeds demand by ${gap} talents in ${ui.tmhState}. Plan an event or strategic engagement.`;
      openSheet(`${sheetHead(`Plan Acquisition – ${sector.name}`, esc(sub))}
        <div class="list">
          <section class="card">
            <h3 class="card__title">Create Recruitment Event</h3>
            <p class="sub">Organise a hiring fair or career day with employers in Event Management.</p>
            <button type="button" class="btn btn--primary btn--sm btn--block" data-act="create-event" data-default-name="${esc(`${sector.name} Hiring Drive`)}" data-state="${esc(ui.tmhState)}">Create Event</button>
          </section>
          <section class="card">
            <h3 class="card__title">Register Strategic Engagement</h3>
            <p class="sub">Partner with universities, TVET institutions, or associations to onboard talent via QR code.</p>
            <button type="button" class="btn btn--ghost btn--sm btn--block" data-act="register-eng" data-industry="${esc(sector.demandIndustry || '')}">Register Engagement</button>
          </section>
        </div>
      </div><div class="footer"><button type="button" class="btn btn--ghost btn--block" data-act="close-sheet">Close</button></div>`, null);
    },
    'init-vacancy-matches': (el) => {
      const sector = D.SECTORS.find((s) => s.id === el.dataset.sector);
      const vac = sector?.vacancies.find((v) => v.id === el.dataset.vacancy);
      if (vac) ui.tmhPick = vac.matches.filter((m) => m.fit === 'Meets requirements').map((m) => m.id);
    },
    'toggle-tmh-pick': (el) => {
      const id = el.value;
      if (el.checked) { if (!ui.tmhPick.includes(id)) ui.tmhPick.push(id); }
      else ui.tmhPick = ui.tmhPick.filter((x) => x !== id);
      render();
    },
    'invite-matched-talents': (el) => {
      const sector = D.SECTORS.find((s) => s.id === el.dataset.sector);
      const vac = sector?.vacancies.find((v) => v.id === el.dataset.vacancy);
      if (!vac) return;
      const chosen = vac.matches.filter((m) => ui.tmhPick.includes(m.id));
      if (!chosen.length) return;
      toast(`Invited ${chosen.length} ${chosen.length === 1 ? 'talent' : 'talents'} (${chosen.map((m) => m.name).join(', ')}) to apply for ${vac.title}.`);
    },

    // Report Exports (Talent & Counselling)
    'export-talent-report': () => openSheet(`${sheetHead('Export Talent Report', 'Choose an export format.')}
      <div class="menu">
        <button type="button" class="menu__item" data-act="do-talent-csv">${icon('download', 18)}<span class="menu__label">Export CSV</span>${icon('chev', 18)}</button>
        <button type="button" class="menu__item" data-act="do-print">${icon('file', 18)}<span class="menu__label">Print / Save PDF</span>${icon('chev', 18)}</button>
      </div></div><div class="footer"><button type="button" class="btn btn--ghost btn--block" data-act="close-sheet">Cancel</button></div>`, null),
    'do-talent-csv': () => {
      if (session.dept !== 'talent' || !['ta','sup'].includes(role()) || (ui.trFrom && ui.trTo && ui.trFrom > ui.trTo)) return;
      const rows = talentReportRows();
      closeSheet();
      download(ui.trReport+'-report.csv','text/csv;charset=utf-8',reportCsv([ui.trReport==='cm'?TA_CM_HEADERS:TA_PROGRAMME_HEADERS,...rows]));
      toast('Talent report CSV downloaded.');
    },
    'export-counselling-report': () => openSheet(`${sheetHead('Export Counselling Report', 'Choose an export format.')}
      <div class="menu">
        <button type="button" class="menu__item" data-act="do-counselling-csv">${icon('download', 18)}<span class="menu__label">Export CSV</span>${icon('chev', 18)}</button>
        <button type="button" class="menu__item" data-act="do-print">${icon('file', 18)}<span class="menu__label">Print / Save PDF</span>${icon('chev', 18)}</button>
      </div></div><div class="footer"><button type="button" class="btn btn--ghost btn--block" data-act="close-sheet">Cancel</button></div>`, null),
    'do-counselling-csv': () => {
      if (session?.dept!=='counselling' || !['counsellor','sup'].includes(role())) return;
      const {state,base,bookingReq,accepted,unable,accPct,unPct,attended,cancellations,closedLim,totalSess,followUps,ratings}=counsellingReportMetrics();
      const a='Attendance and Cancellation';
      const rows=[
        ['Section','Metric','Value'],
        ['Report','Period',base.label],['Report','State',state||'All states'],
        ['Report','Data',state?'Estimated state counts; rates and overall rating are period reference values.':'Demo snapshot'],
        ['Booking','Booking Requests',bookingReq],['Booking','Accepted',accepted],['Booking','Acceptance Rate',accPct+'%'],
        ['Booking','Unable to Accept',unable],['Booking','Unable to Accept Rate',unPct+'%'],['Booking','Avg. Response Time',base.avgResponseHrs],
        [a,'Attended',attended],[a,'Attendance Rate',base.attendanceSlices.attended+'%'],
        [a,'DNA without notice',base.attendanceSlices.noNotice+'%'],[a,'DNA with earlier notice',base.attendanceSlices.earlierNotice+'%'],
        [a,'Cancellations',cancellations],[a,'Closed at Cancellation Limit',closedLim],
        ['Sessions','Total Sessions',totalSess],['Sessions','Online',base.onlinePct+'%'],['Sessions','Face-to-Face',(100-base.onlinePct)+'%'],
        ['Sessions','Follow-Ups',followUps],['Rating','Overall Rating',base.overallRating+' / 5'],
        ...ratings.map(r=>['Rating',r.name,r.score]),
      ];
      closeSheet();
      download('counselling-report-'+base.id+(state?'-'+state.toLowerCase().replace(/[^a-z0-9]+/g,'-'):'')+'.csv','text/csv;charset=utf-8',reportCsv(rows));
      toast('Counselling report CSV downloaded.');
    },
    'do-print': () => { closeSheet(); window.print(); },

    // TA Supervisor (Talent) Upload Approvals
    'approve-upload': (el) => {
      const u = db.uploads.find((x) => x.id === el.dataset.id);
      if (!mayDecideUpload(u)) return;
      confirmBox({ title: `Approve ${u.id}?`, text: 'Each IC number is checked. New talent records are created and emailed an invitation; existing talent are not overwritten and existing jobseekers are skipped.', ok: 'Approve', ic: 'shield' }, () => {
        if (!mayDecideUpload(u)) return false;
        const at = nowISO(); const res = { newTalent: 0, alreadyTalent: 0, jobseeker: 0 };
        const kept = new Date(); kept.setMonth(kept.getMonth() + D.RULES.retentionMonths);
        u.rows.forEach((row) => {
          if (talentByIc(row.ic)) { row.outcome = 'Already talent'; res.alreadyTalent++; return; }
          if (D.JOBSEEKER_ICS.includes(row.ic)) { row.outcome = 'Already a jobseeker'; res.jobseeker++; return; }
          row.outcome = 'New talent'; res.newTalent++;
          db.talent.push({ ic: row.ic, name: row.name, email: `${row.name.split(' ')[0].toLowerCase()}@student.example.my`, ta: u.by, source: 'Bulk upload', ref: u.id, status: 'Talent', invited: at, reminders: 0, keptUntil: isoOf(kept).slice(0, 10), registered: null, state: u.state, history: [{ at, by: 'System', text: `Talent record created from ${u.id}; invitation emailed` }] });
        });
        Object.assign(u, { status: 'Approved', decidedBy: me().name, decidedAt: at, result: res });
        addAlert(u.by, 'talent', 'ok', 'Upload approved', `${u.id} · ${plural(res.newTalent, 'new talent', 'new talent')} invited`, `#/upload/${u.id}`, 'Uploads');
        save(); go(`#/upload/${encodeURIComponent(u.id)}?done=1`);
      });
    },
    'reject-upload': (el) => {
      const u = db.uploads.find((x) => x.id === el.dataset.id);
      if (!mayDecideUpload(u)) return;
      openSheet(`${sheetHead(`Reject ${u.id}`, 'The data is not uploaded and the TA is told why.')}${field('reason', 'Reason for the TA', textArea('reason', 300), 'Up to 300 characters.')}${sheetFoot('Reject upload', 'danger')}`, (fd, form) => {
        if (!mayDecideUpload(u)) return false;
        const reason = required(fd, form, 'reason', 'Enter the reason for the TA.'); if (!reason) return false;
        Object.assign(u, { status: 'Rejected', reason, decidedBy: me().name, decidedAt: nowISO() });
        addAlert(u.by, 'talent', 'upload', 'Upload rejected', `${u.id} · ${reason.slice(0, 60)}`, `#/upload/${u.id}`, 'Uploads');
        save(); toast('Upload rejected. The TA was told why.');
      });
    },

    // Counsellor
    'open-request': (el) => {
      const r = db.requests.find((x) => x.id === el.dataset.id);
      if (!r || r.counsellor !== session.user || r.status !== 'Pending') { toast('This booking request is no longer waiting.'); return; }
      const ini = r.jobseeker.split(' ').filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join('');
      openSheet(`<div class="sheet__body"><div class="row" style="gap:12px"><span class="avatar">${esc(ini)}</span><div><h2 class="sheet__title" id="sheet-title">${esc(r.jobseeker)}</h2><p class="sub">${esc(r.id)} · received ${esc(fmtWhen(r.received))}</p></div></div>
        <section class="card"><div class="details details--one">${detail('Requested slot', `${fmtDay(r.slot)} · ${fmtTime(r.slot)}`)}${detail('Session type', r.type)}${r.type === 'Face-to-face' ? detail('Place', counsellor(r.counsellor).office) : ''}${detail('Route', r.route)}${detail('Education', r.education)}${detail('State', r.state)}</div></section>
        <p class="field__hint">Declining frees the slot and shows the jobseeker other counsellors.</p></div>
        <div class="footer"><button type="button" class="btn btn--ghost" data-act="decline-request" data-id="${r.id}">Decline</button><button type="submit" class="btn btn--primary">Accept</button></div>`, () => {
        const id = nextId('cc', 'CC'); const at = nowISO();
        r.status = 'Accepted';
        db.cases.unshift({ id, counsellor: r.counsellor, jobseeker: r.jobseeker, ic: r.ic, state: r.state, education: r.education, withoutJob: '4 months', score: 17, eis: Boolean(r.eis ?? db.caseload.find(x=>x.ic===r.ic)?.eis), opened: at, status: 'Open', noShows: 0, type: r.type, route: r.route,
          appointment: { at: r.slot, type: r.type, place: r.type === 'Face-to-face' ? counsellor(r.counsellor).office : '', status: 'Scheduled' }, sessions: [], actions: [], history: [{ at, by: me().name, text: `Accepted ${r.id}. Case opened and the jobseeker was emailed the appointment.` }] });
        bookSlot(r.counsellor, r.slot);
        save(); go(`#/opened/${id}`);
      });
    },
    'decline-request': (el) => {
      const r = db.requests.find((x) => x.id === el.dataset.id);
      r.status = 'Declined'; freeSlot(r.counsellor, r.slot); closeSheet(); save(); render();
      toast('Declined. The slot is free and the jobseeker sees other counsellors.');
    },
    'manage-appt': (el) => {
      const c = caseById(el.dataset.id); const a = c && upcoming(c);
      if (!a || !canAct(c)) return;
      const item = (act, ic, title, sub, disabled = false) => `<button type="button" class="menu__item"${disabled ? ' disabled style="opacity:.5;cursor:not-allowed"' : ` data-act="${act}" data-id="${esc(c.id)}"`}>${icon(ic, 18)}<span class="menu__label"><span style="display:block">${title}</span><span class="option__meta">${sub}</span></span>${icon('chev', 18)}</button>`;
      openSheet(`${sheetHead(`Appointment on ${fmtDM(a.at)}, ${fmtTime(a.at)}`, `${esc(a.type)} · Scheduled${a.type === 'Online' ? ` · ${a.link ? `${esc(a.tool)} link sent` : 'no meeting yet'}` : ` · ${esc(a.place)}`}`)}
        <div class="menu">${assignedCounsellor(c) ? item('record-attendance', 'form', 'Record attendance', 'Choose the attendance outcome') : ''}
        ${item('reschedule', 'calendar', 'Reschedule', 'Set a new date and time; the jobseeker is told')}
        ${a.type === 'Online' ? item('online-meeting', 'video', 'Online meeting', a.link ? `Created · ${esc(a.tool)}` : 'Create the Google Meet or Teams link') : ''}</div></div>
        <div class="footer"><button type="button" class="btn btn--ghost btn--block" data-act="close-sheet">Close</button></div>`, null);
    },
    'record-attendance': (el) => {
      const c=caseById(el.dataset.id);
      const id=el.dataset.appointment||'current';
      const find=()=>id==='current' ? upcoming(c) : (c.pastAppointments||[]).find(a=>a.id===id);
      if (!assignedCounsellor(c)||c.status!=='Open') return;
      const a=find();
      if (a?.status!=='Scheduled') return;
      const started=d(a.at)<=new Date();
      openSheet(`${sheetHead('Record attendance',esc(fmtDT(a.at)))}
        ${field('attendance','Attendance',select('attendance',[['','Select attendance'],...ATTENDANCE.map(x=>[x,x])],'','data-change="attendance-result"'))}
        <p class="sub">Only DNA without notice counts toward the no-show limit.</p>
        ${field('sessionNote','Private Counsellor Note',textArea('sessionNote',D.RULES.resultMax),'Required for Attended. Not shared with the jobseeker.')}
        ${field('nextAction','Shared Next Action Plan',textArea('nextAction',500),'Shared with the jobseeker. The demo does not send email.')}
        ${sheetFoot('Save attendance')}`,(fd,form)=>{
        if (!assignedCounsellor(c) || c.status!=='Open' || find()!==a || a.status!=='Scheduled') return false;
        const result=fd.get('attendance'),note=String(fd.get('sessionNote')||'').trim(),plan=String(fd.get('nextAction')||'').trim();
        if (!ATTENDANCE.includes(result)) return fieldError(form,'attendance','Choose an attendance outcome.');
        if (result==='Attended'&&!note) return fieldError(form,'sessionNote','Enter the private session note.');
        if (result!=='Attended'&&!started) return fieldError(form,'attendance','DNA is available after the appointment time.');
        Object.assign(a,{status:result==='Attended'?'Held':'No-show',attendance:result,sessionNote:note,nextActionPlan:plan,recordedAt:nowISO()});
        archiveAppointment(c,a);
        if(result==='Attended'){
          c.sessions.unshift({appointmentId:a.id,at:a.at,result:plan});
        }else if(result==='DNA without notice'){
          c.noShows=(c.noShows||0)+1;
          if(c.noShows>=D.RULES.noShowLimit)finishCounsellingCase(c,FINAL_OUTCOMES[6],'No-show limit reached');
        }
        if (c.eis && db.caseload.some(x=>x.ic===c.ic && x.eis)) addAlert('hasnah','counselling','form','Counselling attendance recorded',c.id,'#/eis','EIS');
        log(c.history,'Recorded attendance: '+result);
        save(); toast(c.status==='Closed'?'No-show limit reached. Case closed.':'Attendance saved.');
        go('#/cc/'+encodeURIComponent(c.id)+'/sessions');
      },{tall:true});
    },
    'review-cancellation': (el) => {
      const c=caseById(el.dataset.id);
      const row=c?.pastAppointments?.find(x=>x.id===el.dataset.appointment);
      if(!assignedCounsellor(c)||c.status!=='Open'||!row||!pendingCancellation(row))return;
      openSheet(`${sheetHead('Review cancellation',esc(fmtDT(row.at)))}<p>${esc(row.cancelReason||'No reason supplied.')}</p>
        <p class="sub">Reviewing this cancellation does not close the case.</p>${sheetFoot('Mark as reviewed')}`,()=>{
        if(!assignedCounsellor(c)||c.status!=='Open'||!pendingCancellation(row))return false;
        row.cancellationReviewedAt=nowISO();row.cancellationReviewedBy=me().name;
        log(c.history,'Reviewed a jobseeker cancellation');save();toast('Cancellation reviewed.');
      });
    },
    'online-meeting': (el) => {
      const c = caseById(el.dataset.id); const a = c.appointment;
      openSheet(`${sheetHead('Create online meeting', `Session on ${esc(fmtDay(a.at))} · ${esc(fmtTime(a.at))}`)}
        ${['Google Meet', 'Microsoft Teams'].map((t, i) => `<label class="option"><input type="radio" name="tool" value="${t}"${(a.tool || 'Google Meet') === t || (!a.tool && i === 0) ? ' checked' : ''}><span class="option__name">${t}</span></label>`).join('')}
        <p class="field__hint">The system generates the link and emails it to the jobseeker.</p>${sheetFoot(a.link ? 'Create new link' : 'Create meeting')}`, (fd) => {
        const tool = fd.get('tool'); a.tool = tool;
        a.link = tool === 'Google Meet' ? `https://meet.example.my/${c.id.toLowerCase().replace(/-/g, '')}` : `https://teams.example.my/l/meetup/${c.id.toLowerCase()}`;
        log(c.history, `Created the ${tool} meeting and emailed the link`);
        save(); toast(`${tool} link emailed to the jobseeker.`);
      });
    },
    reschedule: (el) => {
      const c = caseById(el.dataset.id); const a = upcoming(c); const fresh = !a;
      const times = ['10:00', '11:30', '14:30', '15:00', '16:00'];
      openSheet(`${sheetHead(fresh ? 'Set next appointment' : 'Reschedule appointment', fresh ? 'The jobseeker is emailed the appointment.' : `${esc(fmtDay(a.at))} · ${esc(fmtTime(a.at))} · ${esc(a.type)}`)}
        <div class="grid-2">${field('date', 'New date', `<input class="input" id="f-date" name="date" type="date" min="${todayDate()}" value="${a ? a.at.slice(0, 10) : ''}">`)}${field('time', 'Time', select('time', times.map((t) => [t, fmtTime(`2026-01-01T${t}`)]), a ? a.at.slice(11) : '10:00'))}</div>
        ${field('type', 'Session type', select('type', [['Face-to-face', 'Face-to-face'], ['Online', 'Online']], a ? a.type : c.type))}
        ${field('place', 'Session place', textInput('place', a?.place || counsellor(c.counsellor).office), 'For face-to-face sessions only.')}
        ${sheetFoot(fresh ? 'Set and tell jobseeker' : 'Reschedule and tell jobseeker')}`, (fd, form) => {
        const date = required(fd, form, 'date', 'Choose the new date.'); if (!date) return false;
        const at = `${date}T${fd.get('time')}`;
        if (d(at) <= new Date()) return fieldError(form, 'date', 'Choose a date and time in the future.');
        const owner = a ? apptOwner(c) : c.counsellor;
        if ((!a || a.at !== at) && busy(owner, at)) return fieldError(form, 'date', 'You already have an appointment at that time.');
        const type = fd.get('type'); const place = String(fd.get('place') || '').trim();
        if (type === 'Face-to-face' && !place) return fieldError(form, 'place', 'Enter the session place.');
        if (a) freeSlot(owner, a.at);
        c.appointment = { at, type, place: type === 'Face-to-face' ? place : '', tool: a?.tool, link: type === 'Online' ? a?.link : undefined, status: 'Scheduled', by: a?.by };
        bookSlot(owner, at);
        log(c.history, `${fresh ? 'Set the next appointment' : 'Rescheduled the appointment'} to ${fmtDay(at)}, ${fmtTime(at)}; the jobseeker was told`);
        save(); toast(fresh ? 'Appointment set. The jobseeker was emailed.' : 'Rescheduled. The jobseeker was told.');
      });
    },
    'refer-to-event': (el) => {
      const c=caseById(el.dataset.id);
      if(!assignedCounsellor(c))return;
      const eligible=()=>db.events.filter(e=>e.date>=todayDate() && (!c.state||e.state===c.state));
      const events=eligible();
      openSheet(`${sheetHead('Refer to event','The invitation is saved to the shared action plan in this demo. No email is sent.')}
        ${events.length ? field('event','Event',select('event',[['','Select an event'],...events.map(e=>[e.id,e.name+' · '+fmtDM(e.date)])],'')) : empty('No upcoming events in this state.')}
        ${events.length ? sheetFoot('Refer to event') : '</div>'}`,(fd,form)=>{
        if(!assignedCounsellor(c))return false;
        const event=eligible().find(e=>e.id===fd.get('event'));
        if(!event)return fieldError(form,'event','Choose an upcoming event.');
        if(c.actions.some(a=>a.event===event.id))return fieldError(form,'event','This event is already in the action plan.');
        c.actions.push({id:crypto.randomUUID(),text:'Attend '+event.name,status:'To do',event:event.id,createdAt:nowISO()});
        log(c.history,'Recorded event referral: '+event.name);save();toast('Event referral saved.');
      });
    },
    'add-action': (el) => openCounsellingAction(el.dataset.id),
    'edit-action': (el) => openCounsellingAction(el.dataset.id,el.dataset.action),
    'close-case': (el) => {
      const c=caseById(el.dataset.id);
      if(!assignedCounsellor(c)||c.status!=='Open')return;
      openSheet(`${sheetHead('Close case','Final Outcome is required. Any outstanding appointments will be cancelled.')}
        ${field('outcome','Final Outcome',select('outcome',[['','Select outcome'],...FINAL_OUTCOMES.map(x=>[x,x])],''))}
        ${field('closingNotes','Closing Notes',textArea('closingNotes',300),'Optional.')}
        ${sheetFoot('Close case','danger')}`,(fd,form)=>{
        if(!assignedCounsellor(c)||c.status!=='Open')return false;
        const outcome=fd.get('outcome');
        if(!FINAL_OUTCOMES.includes(outcome))return fieldError(form,'outcome','Select a final outcome.');
        const note=String(fd.get('closingNotes')||'').trim();
        confirmBox({title:'Close this case?',text:'Final outcome: '+outcome,ok:'Confirm closure',tone:'danger'},()=>{
          if(!assignedCounsellor(c)||c.status!=='Open')return;
          finishCounsellingCase(c,outcome,note);log(c.history,'Closed the case: '+outcome);
          save();toast('Case closed.');go('#/cc/'+encodeURIComponent(c.id));
        });
        return false;
      });
    },
    'export-report': (el) => {
      const c = caseById(el.dataset.id);
      if (!c || !myCases().includes(c) || role() !== 'counsellor') return;
      const rows = (list) => list.map((x) => `<li>${x}</li>`).join('');
      const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${esc(c.id)} counselling report</title><body style="font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;line-height:1.5;color:#1d2a4d">
<h1 style="font-size:20px">Counselling report · ${esc(c.id)}</h1><p><strong>${esc(c.jobseeker)}</strong> · IC ${esc(maskIC(c.ic))} · ${esc(c.state)}${c.eis ? ' · EIS' : ''}<br>Counsellor: ${esc(counsellor(c.counsellor).name)} · opened ${esc(fmtDate(c.opened))} · ${esc(c.status)}${c.closedAt ? ` ${esc(fmtDate(c.closedAt))} (${esc(c.closeReason)})` : ''}</p>
<h2 style="font-size:16px">Appointment attendance</h2><ul>${rows((c.pastAppointments||[]).map(a=>`${esc(fmtDT(a.at))}: ${esc(a.attendance||a.status)}`))}</ul><h2 style="font-size:16px">Shared session results</h2><ul>${rows(c.sessions.map((s) => `${esc(fmtDate(s.at))}: ${esc(s.result)}`))}</ul>
<h2 style="font-size:16px">Career action plan</h2><ul>${rows(c.actions.map((a) => `${esc(a.text)} — ${esc(a.status)}`))}</ul></body></html>`;
      download(`${c.id}-report.html`, 'text/html', html); toast('Counselling report exported.');
    },
    'toggle-slot': (el) => { const s = db.slots.find((x) => x.counsellor === session.user && x.at === el.dataset.at); s.status = s.status === 'Open' ? 'Closed' : 'Open'; save(); render(); },
    'open-slot': () => openSheet(`${sheetHead('Open another slot', 'Jobseekers can request this slot once it is open.')}
      <div class="grid-2">${field('date', 'Date', `<input class="input" id="f-date" name="date" type="date" min="${todayDate()}" value="${esc(ui.slotDay >= todayDate() ? ui.slotDay : todayDate())}">`)}${field('time', 'Time', select('time', ['09:00', '10:00', '11:30', '14:30', '16:00'].map((t) => [t, fmtTime(`2026-01-01T${t}`)]), '10:00'))}</div>${sheetFoot('Open slot')}`, (fd, form) => {
      const date = required(fd, form, 'date', 'Choose the date.'); if (!date) return false;
      const at = `${date}T${fd.get('time')}`;
      if (d(at) <= new Date()) return fieldError(form, 'date', 'Choose a date and time in the future.');
      const s = db.slots.find((x) => x.counsellor === session.user && x.at === at);
      if (s && s.status !== 'Closed') return fieldError(form, 'date', 'You already have a slot at that time.');
      if (s) s.status = 'Open'; else db.slots.push({ counsellor: session.user, at, status: 'Open' });
      ui.slotMonth = date.slice(0, 7); ui.slotDay = date;
      save(); toast(`Slot opened: ${fmtDay(at)}, ${fmtTime(at)}.`);
    }),

    // TA Supervisor (Counselling)
    'reassign-appt': (el) => {
      const c = caseById(el.dataset.id); const a = c.appointment; const from = apptOwner(c);
      const opts = Object.entries(D.COUNSELLORS).filter(([k]) => k !== from).map(([k, o]) => { const b = busy(k, a.at); return `<label class="option"><input type="radio" name="to" value="${k}"${b ? ' disabled' : ''}><span style="flex:1"><span class="option__name" style="display:block">${esc(o.name)}</span><span class="option__meta">${esc(o.office)} · ${b ? `busy at ${esc(fmtTime(a.at))}` : `free at ${esc(fmtTime(a.at))}`}</span></span></label>`; }).join('');
      openSheet(`${sheetHead('Reassign appointment', `${isToday(a.at) ? 'Today' : esc(fmtDay(a.at))}, ${esc(fmtTime(a.at))} · ${esc(c.jobseeker)} · now with ${esc(counsellor(from).name)}`)}${opts}${errSlot('to')}
        <p class="field__hint">Same day and time. For a face-to-face session the place moves to the new counsellor’s office, and the jobseeker is told.</p>${sheetFoot('Reassign')}`, (fd, form) => {
        const to = fd.get('to');
        if (!to) { const e = form.querySelector('[data-for="to"]'); e.textContent = 'Choose a counsellor.'; e.hidden = false; return false; }
        freeSlot(from, a.at); bookSlot(to, a.at);
        a.by = to; if (a.type === 'Face-to-face') a.place = counsellor(to).office;
        c.cover = [...new Set([...(c.cover || []), to])];
        log(c.history, `Reassigned the ${fmtTime(a.at)} appointment from ${counsellor(from).name} to ${counsellor(to).name}; the jobseeker was told`);
        addAlert(to, 'counselling', 'calendar', 'Appointment reassigned to you', `${c.jobseeker} · ${fmtDay(a.at)}, ${fmtTime(a.at)}`, `#/cc/${c.id}`, 'Cases');
        save(); toast(`Reassigned to ${counsellor(to).name}.`);
      });
    },

    // Caseworker
    refer: (el) => {
      const x = db.caseload.find((j) => j.ic === el.dataset.ic);
      openSheet(`${sheetHead(`Refer ${x.name}`, 'The booking option becomes active even if the criteria are not met.')}
        <section class="card" style="padding:10px 12px"><p class="detail__value">${esc(x.name)}</p><p class="sub">IC ${esc(maskIC(x.ic))}${x.eis ? ' · EIS' : ''}</p></section>
        ${field('reason', 'Reason', textArea('reason', 300), 'Up to 300 characters. The counsellor sees it.')}${sheetFoot('Refer')}`, (fd, form) => {
        const reason = required(fd, form, 'reason', 'Enter the reason for the referral.'); if (!reason) return false;
        Object.assign(x, { booking: 'Referred', referredAt: nowISO(), reason });
        save(); toast(`Referred. ${x.name.split(' ')[0]} can now book a counsellor.`);
      });
    },
  };

  function signIn(u, keep) {
    session = { user: u.id, keep, dept: u.access.length === 1 ? u.access[0].dept : null };
    resetUi(); saveSession(); go(session.dept ? '#/home' : '#/dept');
  }

  // ---------- Events ----------
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = ACTIONS[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'BUTTON' && el.type !== 'submit') e.preventDefault();
    fn(el, e);
  });
  document.addEventListener('submit', (e) => {
    if (e.target.id !== 'signin-form') return;
    e.preventDefault();
    const f = e.target; const err = document.getElementById('signin-error');
    const email = f.email.value.trim().toLowerCase(); const u = D.USERS.find((x) => x.email === email);
    f.email.removeAttribute('aria-invalid'); f.password.removeAttribute('aria-invalid');
    if (!email || !u) { err.textContent = email ? 'This email is not a demo account. Choose one from Demo accounts below.' : 'Enter your work email.'; err.hidden = false; f.email.setAttribute('aria-invalid', 'true'); f.email.focus(); return; }
    if (!f.password.value) { err.textContent = 'Enter your password.'; err.hidden = false; f.password.setAttribute('aria-invalid', 'true'); f.password.focus(); return; }
    signIn(u, f.keep.checked);
  });
  document.addEventListener('input', (e) => {
    const key = e.target.dataset.input;
    if (key) { ui[key] = e.target.value; render(); }
  });
  document.addEventListener('change', (e) => {
    const key = e.target.dataset.change;
    if (!key) return;
    if (key === 'attendance-result') {
      const note=dlg.querySelector('#f-sessionNote');
      if(note)note.required=e.target.value==='Attended';
      return;
    }
    if (key === 'day') { ui.day = Number(e.target.value); render(); return; }
    if (key === 'eng-state') {
      const hidden = dlg.querySelector('#f-demandIndustry');
      const box = dlg.querySelector('#eng-demand-box');
      if (hidden) hidden.value = '';
      if (box) box.innerHTML = renderDemandCardsHtml(e.target.value, '');
      return;
    }
    if (key === 'cm-monitoring-stage' || key === 'cm-month') {
      const stage = dlg.querySelector('#f-stage')?.value;
      const length = OB_STAGES[stage]?.[1];
      const month = dlg.querySelector('#f-month');
      if (!length || !month) return;
      if (key === 'cm-monitoring-stage') month.innerHTML = Array.from({length},(_,i)=>`<option value="${i+1}">Month ${i+1} of ${length}</option>`).join('');
      for (const id of ['assessment','recommendation']) {
        const input=dlg.querySelector('#f-'+id);
        if (input) { input.disabled=Number(month.value)!==length; if (input.disabled) input.value=''; }
      }
      return;
    }
    if (key === 'cmStage') ui.cmMonth = '';
    ui[key] = e.target.value;
    if (key === 'tmhState') { ui.tmhQual = ''; ui.tmhSkill = ''; ui.tmhExp = ''; ui.tmhEmp = ''; }
    render();
  });
  window.addEventListener('hashchange', () => {
    const r = parse();
    if (r.parts[0] === 'basket') {
      if (r.q.get('tab')) ui.cTab = r.q.get('tab');
      if (r.q.get('f')) ui.filter = r.q.get('f');
    }
    render();
  });
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && document.body.classList.contains('is-focused') && !dlg.open) {
      ACTIONS['focus-phone']();
    }
  });
  window.addEventListener('storage', (e) => { if (e.key === DB_KEY) { db = loadDb(); render(); } });

  document.getElementById('about-users').innerHTML = D.USERS.map((u) => `<li><button type="button" class="about__user" data-act="use-account" data-id="${u.id}"><strong>${esc(u.name)}</strong><span>${esc([...new Set(u.access.map((a) => a.roleLabel))].join(' · '))} · ${esc(u.access.map((a) => deptLabel(a.dept)).join(' and '))}</span></button></li>`).join('');

  const first = parse();
  if (first.parts[0] === 'basket') { if (first.q.get('tab')) ui.cTab = first.q.get('tab'); if (first.q.get('f')) ui.filter = first.q.get('f'); }
  render();
})();
