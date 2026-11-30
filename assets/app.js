/* MYFutureJobs Caseworker mobile – Talent & Counselling demo.
   Plain JavaScript, no build step: open index.html straight from disk. */
(function () {
  'use strict';

  const D = window.MFJ_DATA;
  const DB_KEY = 'mfj-talent-mobile-db-v1';
  const SESSION_KEY = 'mfj-talent-mobile-session';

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
        if (saved && Array.isArray(saved.engagements)) {
          saved.engagements.forEach((e) => { if (e.scans === undefined) e.scans = e.registered ? e.registered * 3 : 0; });
        }
        if (saved && Array.isArray(saved.requests) && !saved.requests.some((r) => r.status !== 'Pending')) {
          const fresh = D.seed();
          saved.requests.push(...fresh.requests.filter((r) => r.status !== 'Pending'));
        }
        if (saved && Array.isArray(saved.slots) && saved.slots.length <= 16) {
          const fresh = D.seed();
          fresh.slots.forEach((s) => {
            if (!saved.slots.some((x) => x.counsellor === s.counsellor && x.at === s.at)) saved.slots.push(s);
          });
        }
        return saved;
      }
    } catch { /* fall back to fresh data */ }
    return D.seed();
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
    Object.assign(ui, { query: '', filter: 'all', alertFilter: 'All', cTab: 'requests', posting: null, pick: [], day: 0, upFilter: 'all', engFilter: 'all' });
  }

  // ---------- Helpers ----------
  const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const LONG_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const d = (iso) => new Date(iso);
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
  const todayDate = () => nowISO().slice(0, 10);
  const maskIC = (ic) => `••••••••${String(ic).slice(-4)}`;
  const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
  const greet = () => { const h = new Date().getHours(); return h < 12 ? 'Selamat pagi' : h < 15 ? 'Selamat tengah hari' : h < 19 ? 'Selamat petang' : 'Selamat malam'; };
  const nextId = (kind, prefix) => `${prefix}-2026-${String(db.next[kind]++).padStart(5, '0')}`;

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
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${P[name] || ''}</svg>`;
  }

  // ---------- Who is signed in ----------
  const me = () => D.USERS.find((u) => u.id === session?.user);
  const access = () => me()?.access.find((a) => a.dept === session.dept);
  const role = () => access()?.role;
  const deptLabel = (dept) => (dept === 'counselling' ? 'Counselling' : 'Talent');
  const userName = (id) => D.USERS.find((u) => u.id === id)?.name || D.TAS[id]?.name || id;
  const youOr = (id) => (id === session.user ? 'You' : userName(id));
  const counsellor = (id) => D.COUNSELLORS[id] || { name: id, short: id, office: '—' };

  // ---------- Talent rules ----------
  const myTalent = () => (role() === 'ta' ? db.talent.filter((t) => t.ta === session.user) : db.talent.filter((t) => t.state === 'Selangor'));
  const myUploads = () => (role() === 'ta' ? db.uploads.filter((u) => u.by === session.user) : db.uploads.filter((u) => u.state === 'Selangor'));
  const myEngagements = () => (role() === 'ta' ? db.engagements.filter((e) => e.ta === session.user) : db.engagements.filter((e) => e.state === 'Selangor'));
  const myInvitations = () => (role() === 'ta' ? db.invitations.filter((i) => i.by === me().name) : db.invitations);
  const posting = (id) => D.POSTINGS.find((p) => p.id === id);
  const talentByIc = (ic) => db.talent.find((t) => t.ic === ic);
  const UP_TONE = { 'Waiting for approval': 'amber', Approved: 'green', Rejected: 'red', Withdrawn: '' };
  const ENG_TONE = { Active: 'green', Cancelled: 'red' };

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

  // ---------- Alerts ----------
  function addAlert(user, dept, iconName, title, body, link, kind) {
    db.alerts.unshift({ id: `a${Date.now()}${Math.random().toString(36).slice(2, 6)}`, user, dept, at: nowISO(), icon: iconName, title, body, link, kind, read: false });
  }
  const myAlerts = () => db.alerts.filter((a) => a.user === session.user && a.dept === session.dept);
  const unread = () => (db.settings.notifications ? myAlerts().filter((a) => !a.read).length : 0);

  // ---------- Layout ----------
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
    const third = isCounsellor ? item('slots', '#/slots', 'My Slots', 'calendar') : item('alerts', '#/alerts', 'Alerts', 'bell');
    return `<nav class="tabbar" aria-label="Main">${item('home', '#/home', 'Home', 'home')}${item('basket', '#/basket', 'Work basket', 'folder')}${third}${item('profile', '#/profile', 'Profile', 'user')}</nav>`;
  }
  const layout = ({ top = '', body = '', footer = '', nav = '' }) => `${top}<main class="view" id="view">${body}</main>${footer ? `<div class="footer">${footer}</div>` : ''}${nav ? tabbar(nav) : ''}`;
  const chips = (list) => `<div class="chips">${list.map((t, i) => `<span class="tag${i === 0 ? ' tag--blue' : ''}">${esc(t)}</span>`).join('')}</div>`;
  // Material icons (Apache-2.0) and default tones for stat cards, matching the web demo.
  const MAT_ICONS = {
    assignment_turned_in: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="m18 9-1.41-1.42L10 14.17l-2.59-2.58L6 13l4 4zm1-6h-4.18C14.4 1.84 13.3 1 12 1c-1.3 0-2.4.84-2.82 2H5c-.14 0-.27.01-.4.04a2.008 2.008 0 0 0-1.44 1.19c-.1.23-.16.49-.16.77v14c0 .27.06.54.16.78s.25.45.43.64c.27.27.62.47 1.01.55.13.02.26.03.4.03h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7-.25c.41 0 .75.34.75.75s-.34.75-.75.75-.75-.34-.75-.75.34-.75.75-.75zM19 19H5V5h14v14z"/></svg>',
    cases: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M3 9H1v11c0 1.11.89 2 2 2h17v-2H3V9z"/><path d="M18 5V3c0-1.1-.9-2-2-2h-4c-1.1 0-2 .9-2 2v2H5v11c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5h-5zm-6-2h4v2h-4V3zm9 13H7V7h14v9z"/></svg>',
    event: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20a2 2 0 0 0 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2zm-7 5h5v5h-5z"/></svg>',
    event_busy: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V9h14v10zM5 7V5h14v2H5zm3.23 9.41 1.06 1.06 2.44-2.44 2.44 2.44 1.06-1.06-2.44-2.44 2.44-2.44-1.06-1.06-2.44 2.44-2.44-2.44-1.06 1.06 2.44 2.44-2.44 2.44z"/></svg>',
    group: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M9 13.75c-2.34 0-7 1.17-7 3.5V19h14v-1.75c0-2.33-4.66-3.5-7-3.5zM4.34 17c.84-.58 2.87-1.25 4.66-1.25s3.82.67 4.66 1.25H4.34zM9 12c1.93 0 3.5-1.57 3.5-3.5S10.93 5 9 5 5.5 6.57 5.5 8.5 7.07 12 9 12zm0-5c.83 0 1.5.67 1.5 1.5S9.83 10 9 10s-1.5-.67-1.5-1.5S8.17 7 9 7zm7.04 6.81c1.16.84 1.96 1.96 1.96 3.44V19h4v-1.75c0-2.02-3.5-3.17-5.96-3.44zM15 12c1.93 0 3.5-1.57 3.5-3.5S16.93 5 15 5c-.54 0-1.04.13-1.5.35.63.89 1 1.98 1 3.15s-.37 2.26-1 3.15c.46.22.96.35 1.5.35z"/></svg>',
    how_to_reg: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M11 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0-6c1.1 0 2 .9 2 2s-.9 2-2 2-2-.9-2-2 .9-2 2-2zM5 18c.2-.63 2.57-1.68 4.96-1.94l2.04-2a9.34 9.34 0 0 0-1-.06c-2.67 0-8 1.34-8 4v2h9l-2-2H5zm15.6-5.5-5.13 5.17-2.07-2.08L12 17l3.47 3.5L22 13.91z"/></svg>',
    pending_actions: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M17 12c-2.76 0-5 2.24-5 5s2.24 5 5 5 5-2.24 5-5-2.24-5-5-5zm1.65 7.35L16.5 17.2V14h1v2.79l1.85 1.85-.7.71zM18 3h-3.18C14.4 1.84 13.3 1 12 1s-2.4.84-2.82 2H6c-1.1 0-2 .9-2 2v15c0 1.1.9 2 2 2h6.11a6.743 6.743 0 0 1-1.42-2H6V5h2v3h8V5h2v5.08c.71.1 1.38.31 2 .6V5c0-1.1-.9-2-2-2zm-6 2c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z"/></svg>',
    person_outline: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M12 5.9a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2m0 9c2.97 0 6.1 1.46 6.1 2.1v1.1H5.9V17c0-.64 3.13-2.1 6.1-2.1M12 4C9.79 4 8 5.79 8 8s1.79 4 4 4 4-1.79 4-4-1.79-4-4-4zm0 9c-2.67 0-8 1.34-8 4v3h16v-3c0-2.66-5.33-4-8-4z"/></svg>',
    qr_code_2: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M15 21h-2v-2h2v2zm-2-7h-2v5h2v-5zm8-2h-2v4h2v-4zm-2-2h-2v2h2v-2zM7 12H5v2h2v-2zm-2-2H3v2h2v-2zm7-5h2V3h-2v2zm-7.5-.5v3h3v-3h-3zM9 9H3V3h6v6zm-4.5 7.5v3h3v-3h-3zM9 21H3v-6h6v6zm7.5-16.5v3h3v-3h-3zM21 9h-6V3h6v6zm-2 10v-3h-4v2h2v3h4v-2h-2zm-2-7h-4v2h4v-2zm-4-2H7v2h2v2h2v-2h2v-2zm1-1V7h-2V5h-2v4h4zM6.75 5.25h-1.5v1.5h1.5v-1.5zm0 12h-1.5v1.5h1.5v-1.5zm12-12h-1.5v1.5h1.5v-1.5z"/></svg>',
    send: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="m4.01 6.03 7.51 3.22-7.52-1 .01-2.22m7.5 8.72L4 17.97v-2.22l7.51-1M2.01 3 2 10l15 2-15 2 .01 7L23 12 2.01 3z"/></svg>',
    star: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="m22 9.24-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z"/></svg>',
    support_agent: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M21 12.22C21 6.73 16.74 3 12 3c-4.69 0-9 3.65-9 9.28-.6.34-1 .98-1 1.72v2c0 1.1.9 2 2 2h1v-6.1c0-3.87 3.13-7 7-7s7 3.13 7 7V19h-8v2h8c1.1 0 2-.9 2-2v-1.22c.59-.31 1-.92 1-1.64v-2.3c0-.7-.41-1.31-1-1.62z"/><circle cx="9" cy="13" r="1"/><circle cx="15" cy="13" r="1"/><path d="M18 11.03A6.04 6.04 0 0 0 12.05 6c-3.03 0-6.29 2.51-6.03 6.45a8.075 8.075 0 0 0 4.86-5.89c1.31 2.63 4 4.44 7.12 4.47z"/></svg>',
    task_alt: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M22 5.18 10.59 16.6l-4.24-4.24 1.41-1.41 2.83 2.83 10-10L22 5.18zm-2.21 5.04c.13.57.21 1.17.21 1.78 0 4.42-3.58 8-8 8s-8-3.58-8-8 3.58-8 8-8c1.58 0 3.04.46 4.28 1.25l1.44-1.44A9.9 9.9 0 0 0 12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10c0-1.19-.22-2.33-.6-3.39l-1.61 1.61z"/></svg>',
    upload_file: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M14 2H6c-1.1 0-1.99.9-1.99 2L4 20c0 1.1.89 2 1.99 2H18c1.1 0 2-.9 2-2V8l-6-6zm4 18H6V4h7v5h5v11zM8 15.01l1.41 1.41L11 14.84V19h2v-4.16l1.59 1.59L16 15.01 12.01 11z"/></svg>',
  };

  const STAT_META = {
    'Talent under your code': ['group', ''],
    'Became jobseekers': ['how_to_reg', 'green'],
    'Not registered yet': ['person_outline', 'blue'],
    'Uploads waiting': ['upload_file', 'amber'],
    'Rows uploaded': ['upload_file', ''],
    'New talent': ['how_to_reg', 'green'],
    'Already talent': ['person_outline', 'amber'],
    'Already a jobseeker': ['task_alt', 'blue'],
    'Talent in scope': ['group', ''],
    'Active engagements': ['qr_code_2', ''],
    'Booking requests': ['pending_actions', 'amber'],
    'Open cases': ['cases', ''],
    'Appointments today': ['event', 'blue'],
    'Average rating': ['star', 'amber'],
    Counsellors: ['support_agent', ''],
    'Jobseekers in your cases': ['group', ''],
    Referred: ['send', 'blue'],
    'EIS results': ['assignment_turned_in', 'green'],
    'Booking inactive': ['event_busy', 'amber'],
  };

  const stat = (label, value, hint = '', href = '', tone, ic) => {
    const [defIc, defTone] = STAT_META[label] || ['', ''];
    const useIc = ic ?? defIc;
    const rawTone = tone === undefined || tone === '' ? defTone : tone;
    const useTone = rawTone === 'neutral' ? '' : rawTone;
    const badge = useIc && MAT_ICONS[useIc] ? `<span class="stat__icon" data-icon="${useIc}" aria-hidden="true">${MAT_ICONS[useIc]}</span>` : '';
    const inner = `${badge}<span class="stat__label">${label}</span><span class="stat__value">${value}</span>${hint ? `<span class="stat__hint">${esc(hint)}</span>` : ''}`;
    return href ? `<a class="stat${useTone ? ` stat--${useTone}` : ''}" href="${esc(href)}">${inner}</a>` : `<div class="stat${useTone ? ` stat--${useTone}` : ''}">${inner}</div>`;
  };
  const detail = (label, value, wide = false) => `<div class="${wide ? 'detail--wide' : ''}"><p class="detail__label">${esc(label)}</p><p class="detail__value">${value === undefined || value === null || value === '' ? '—' : esc(value)}</p></div>`;
  const notice = (tone, ic, html) => `<div class="notice notice--${tone}" role="status">${icon(ic, 18)}<div>${html}</div></div>`;
  const empty = (text) => `<p class="empty">${esc(text)}</p>`;
  const activityList = (items) => `<ul class="timeline">${items.map((a) => `<li><p class="timeline__when">${esc(fmtDM(a.at))}, ${esc(fmtTime(a.at))}</p><p class="timeline__what"><b>${esc(a.by)}</b> — ${esc(a.text)}</p></li>`).join('')}</ul>`;
  const menu = (items) => `<div class="menu">${items.map(([href, ic, label, value]) => `<a class="menu__item" href="${href}">${icon(ic, 18)}<span class="menu__label">${esc(label)}</span>${value !== undefined ? `<span class="menu__value">${esc(value)}</span>` : ''}${icon('chev', 18)}</a>`).join('')}</div>`;
  const card = (href, ref, tone, title, ...lines) => `<a class="case-card" href="${esc(href)}"><span class="case-card__top"><span class="case-card__ref">${esc(ref)}</span>${tone}</span><p class="case-card__title">${esc(title)}</p>${lines.filter(Boolean).map((l) => `<p class="case-card__meta">${esc(l)}</p>`).join('')}</a>`;
  const filterBtns = (key, defs) => `<div class="filters" role="group" aria-label="Filter">${defs.map(([k, label, n]) => `<button type="button" class="filter" data-act="set-filter" data-key="${key}" data-f="${k}" aria-pressed="${ui[key] === k}">${esc(label)}${n !== undefined ? ` · ${n}` : ''}</button>`).join('')}</div>`;
  const search = (placeholder) => `<label class="search__box">${icon('search', 18)}<span class="sr-only">Search</span><input id="f-search" type="search" data-input="query" value="${esc(ui.query)}" placeholder="${esc(placeholder)}" autocomplete="off"></label>`;
  const matches = (...fields) => { const q = ui.query.trim().toLowerCase(); return !q || fields.some((x) => String(x || '').toLowerCase().includes(q)); };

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
    const BLURB = { talent: 'Bring talent into MYFutureJobs: supply-demand, engagements, uploads and job invitations.', counselling: 'Supervise counsellors: appointments, counselling cases and reviews.' };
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
    const referralCard = a.referral
      ? `<section class="card" style="background:var(--blue-soft);border-color:var(--blue-soft);padding:11px 13px"><div class="card__head"><div><p class="small" style="color:var(--text);font-weight:500">Your referral code</p><p class="score__value" style="font-size:18px;margin-block-start:2px">${esc(a.referral)}</p></div><button type="button" class="icon-btn" style="background:#fff;inline-size:34px;block-size:34px" data-act="copy" data-text="${esc(a.referral)}" aria-label="Copy referral code">${icon('copy', 17)}</button></div><p class="small muted" style="margin-block-start:6px">Talent who come in through you are recorded under this code.</p></section>`
      : '';
    const body = `<div class="card"><div class="row" style="gap:12px"><span class="avatar avatar--lg avatar--navy">${esc(u.initials)}</span><div><p class="h2" style="font-size:16px">${esc(u.name)}</p><p class="sub">${esc(u.email)}</p></div></div>
      <div class="details details--one">${detail('Role', a.roleLabel)}${detail(a.dept === 'talent' ? 'Data scope' : 'Work area', a.scope)}${detail('Office', u.office)}</div></div>
      ${referralCard}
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

  // ---------- Charts and journey diagrams (ported from mfj-talent-roles-html) ----------
  const VIZ = { blue: '#2a78d6', orange: '#eb6834', aqua: '#1baf7a', yellow: '#eda100', green: '#2d7a46', navyBlue: '#1f4e9c', grey: '#8a94a6' };
  const sumVals = (arr) => arr.reduce((n, v) => n + v, 0);

  const numbers = (heads, rows) => `<details class="numbers"><summary>View the numbers</summary><div class="numbers__wrap"><table><thead><tr>${heads.map((h) => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${rows.map((r) => `<tr>${r.map((v, i) => (i ? `<td>${esc(v)}</td>` : `<th scope="row">${esc(v)}</th>`)).join('')}</tr>`).join('')}</tbody></table></div></details>`;

  function donutChart(category, unit, slices) {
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
      const inner = `<i style="background:${s.color}"></i><span>${esc(s.label)}</span><b>${s.value}</b><em>${pct}%</em>`;
      return `<li>${s.href ? `<a href="${esc(s.href)}">${inner}</a>` : `<span class="legend__item">${inner}</span>`}</li>`;
    }).join('');
    return `<div class="donut-row"><svg viewBox="0 0 90 90" class="donut" role="img" aria-label="${esc(`${total} ${unit}. ${slices.map((s) => `${s.label}: ${s.value}`).join(', ')}`)}">
      <circle cx="45" cy="45" r="${R}" fill="none" stroke="var(--grey-soft)" stroke-width="13"/>${arcs}
      <text x="45" y="47" text-anchor="middle" class="donut__total">${total}</text><text x="45" y="60" text-anchor="middle" class="donut__label">${esc(unit)}</text></svg>
      <ul class="legend">${legendItems}</ul></div>${numbers([category, 'Count'], slices.map((s) => [s.label, s.value]))}`;
  }

  function vizBars(category, series, rows, { stacked = false, emptyText = 'Nothing to chart yet.' } = {}) {
    if (!rows.length) return `<p class="sub">${esc(emptyText)}</p>`;
    const top = Math.max(1, ...rows.map((r) => (stacked ? sumVals(r.values) : Math.max(...r.values))));
    const w = (v) => `${(v / top) * 100}%`;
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
    return `${legend}${list}${numbers([category, ...series.map((s) => s.name)], rows.map((r) => [r.label, ...r.values]))}`;
  }

  function vizFlow(label, stages) {
    return `<ol class="viz-flow" aria-label="${esc(label)}">${stages.map((st) => `<li class="viz-flow__stage"><h3>${esc(st.title)}</h3>
      <ul class="viz-flow__nodes">${st.nodes.map((n) => `<li${n.color ? ` style="border-inline-start-color:${n.color}"` : ''}>
        <strong>${n.value}</strong><span>${esc(n.label)}${n.note ? `<span class="viz-flow__note">${esc(n.note)}</span>` : ''}</span></li>`).join('')}</ul></li>`).join('')}</ol>`;
  }

  function engagementQrCard(engs) {
    const scanned = engs.filter((e) => (e.scans || 0) > 0);
    const hidden = engs.length - scanned.length;
    return `<section class="card"><h2 class="card__title">Engagement QR Results</h2>
      ${vizBars('Engagement', [{ name: 'QR Scans', color: VIZ.blue }, { name: 'Registered', color: VIZ.orange }], scanned.map((e) => ({ label: `${e.name} – ${e.org}`, values: [e.scans || 0, e.registered || 0] })), { emptyText: 'No engagement QR code has been scanned yet.' })}
      ${hidden > 0 ? `<p class="field__hint">${hidden} engagement(s) with no scan yet are not shown.</p>` : ''}</section>`;
  }

  function supplyDemandCard(state = 'Selangor') {
    const rows = (D.DEMAND[state] || []).map(([job, vac, js]) => ({ label: job, values: [vac, js] })).sort((a, b) => b.values[0] - a.values[0]);
    return `<section class="card"><h2 class="card__title">Job Demand and Talent Supply in ${esc(state)}</h2>
      <p class="sub">High-demand jobs only.</p>
      ${vizBars('Job', [{ name: 'Open Vacancies', color: VIZ.blue }, { name: 'Jobseekers Looking', color: VIZ.orange }], rows)}</section>`;
  }

  function talentDashboardCharts(talents, engs) {
    const js = talents.filter((t) => t.status === 'Jobseeker').length;
    const tl = talents.filter((t) => t.status === 'Talent').length;
    return `<section class="card"><h2 class="card__title">Talent by Status</h2>
        ${donutChart('Status', 'talent', [
          { label: 'Became Jobseekers', value: js, color: VIZ.blue, href: '#/basket?f=Jobseeker' },
          { label: 'Not Registered Yet', value: tl, color: VIZ.orange, href: '#/basket?f=Talent' },
        ])}</section>
      ${engagementQrCard(engs)}
      ${supplyDemandCard('Selangor')}`;
  }

  function talentSupDashboardCharts(talents, uploads, engs) {
    const defs = [
      ['Approved', 'Approved', VIZ.blue],
      ['Waiting for approval', 'Waiting for Approval', VIZ.orange],
      ['Rejected', 'Rejected', VIZ.aqua],
      ['Withdrawn', 'Withdrawn', VIZ.yellow],
    ];
    return `<section class="card"><h2 class="card__title">Uploads by Status</h2>
        ${donutChart('Status', 'uploads', defs.map(([st, label, color]) => ({ label, color, value: uploads.filter((u) => u.status === st).length, href: st === 'Waiting for approval' ? '#/basket' : '#/uploads' })))}</section>
      ${engagementQrCard(engs)}
      ${supplyDemandCard('Selangor')}`;
  }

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
          { label: 'Held', value: heldCount, color: VIZ.blue },
          { label: 'Scheduled', value: schedCount, color: VIZ.orange },
          { label: 'No-show', value: noShowCount, color: VIZ.aqua },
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

  // ---------- Home and work basket by role ----------
  SCREENS.home = () => {
    const key = `${session.dept}:${role()}`;
    return ({ 'talent:ta': homeTA, 'talent:sup': homeTalentSup, 'counselling:counsellor': homeCounsellor, 'counselling:sup': homeCounselSup, 'counselling:caseworker': homeCaseworker })[key]();
  };
  SCREENS.basket = () => {
    const key = `${session.dept}:${role()}`;
    return ({ 'talent:ta': basketTA, 'talent:sup': () => uploadsScreen(true), 'counselling:counsellor': basketCounsellor, 'counselling:sup': appointmentsScreen, 'counselling:caseworker': referScreen })[key]();
  };

  // ----- TA -----
  function engCard(e) {
    return card(`#/engagement/${encodeURIComponent(e.id)}`, e.id, pill(e.status, ENG_TONE[e.status]), e.name, e.org,
      `${fmtDate(e.date)} · ${e.state}${e.registered ? ` · ${plural(e.registered, 'person', 'people')} registered from the QR code` : ''}`);
  }
  const upcomingEng = () => myEngagements().filter((e) => e.status === 'Active' && e.date >= todayDate()).sort((a, b) => a.date.localeCompare(b.date));

  function homeTA() {
    const a = access(); const t = myTalent(); const js = t.filter((x) => x.status === 'Jobseeker').length;
    const next = upcomingEng();
    const body = `${chips(a.chips)}
      <div class="stats">
        ${stat('Talent under your code', t.length, '', '#/basket')}${stat('Became jobseekers', js, '', '#/basket?f=Jobseeker')}
        ${stat('Not registered yet', t.length - js, '', '#/basket?f=Talent')}${stat('Uploads waiting', myUploads().filter((u) => u.status === 'Waiting for approval').length, 'For approval', '#/uploads')}
      </div>
      ${talentDashboardCharts(t, myEngagements())}
      <h2 class="h2">Talent workspace</h2>
      ${menu([['#/supply', 'chart', 'Supply and demand'], ['#/engagements', 'qr', 'Engagements', `${myEngagements().filter((e) => e.status === 'Active').length} active`], ['#/uploads', 'upload', 'Talent uploads'], ['#/invite', 'send', 'Job invitation'], ['#/invitations', 'form', 'Invitations sent']])}
      <div class="row row--between"><h2 class="h2">Upcoming engagements</h2><a class="link-btn" href="#/engagements">See all</a></div>
      <div class="list">${next.slice(0, 2).map(engCard).join('') || empty('No upcoming engagements.')}</div>`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  function basketTA() {
    const t = myTalent();
    const list = t.filter((x) => ui.filter === 'all' || x.status === ui.filter).filter((x) => matches(x.name, x.ic, x.email));
    const rows = list.map((x) => `<a class="person" href="#/talent/${x.ic}" style="text-decoration:none;color:inherit;align-items:flex-start">
      <span class="person__text"><span class="person__name" style="display:block">${esc(x.name)}</span><span class="person__meta" style="display:block">IC ${esc(x.ic)} · ${esc(x.source)}</span>
      <span class="person__meta">${x.status === 'Jobseeker' ? `Registered ${esc(fmtDM(x.registered))}` : `${x.reminders} of ${D.RULES.reminders} reminders sent`}</span></span>
      ${x.status === 'Jobseeker' ? pill('Jobseeker', 'green') : pill('Talent', 'blue')}</a>`).join('');
    const body = `<div class="search">${search('Name or IC number')}</div>
      ${filterBtns('filter', [['all', 'All', t.length], ['Talent', 'Talent', t.filter((x) => x.status === 'Talent').length], ['Jobseeker', 'Jobseeker', t.filter((x) => x.status === 'Jobseeker').length]])}
      <div class="card people" style="padding-block:2px">${rows || empty('No talent match.')}</div>`;
    return layout({ top: topTitle('TA dashboard'), body, nav: 'basket' });
  }

  SCREENS.talent = (r) => {
    const t = talentByIc(r.parts[1]);
    if (!t || !myTalent().includes(t)) return noAccess('Talent', 'This talent record is not in your data scope.', '#/basket');
    const back = role() === 'ta' ? '#/basket' : '#/home';
    const body = `<div class="case-head"><p class="h1">${esc(t.name)}</p><div class="chips">${t.status === 'Jobseeker' ? pill('Jobseeker', 'green') + pill('Registered') : pill('Talent', 'blue') + pill('Not registered yet')}</div></div>
      <section class="card"><h2 class="card__title">Details</h2><div class="details">${detail('IC number', t.ic)}${detail('Referral code', D.TAS[t.ta]?.referral)}${detail('Source', `${t.source} · ${t.ref}`)}${detail('State', t.state)}${detail('Email', t.email, true)}</div></section>
      <section class="card"><h2 class="card__title">${t.status === 'Jobseeker' ? 'Registration' : 'Invitation'}</h2><div class="details">
        ${detail('Invitation emailed', t.invited ? fmtDT(t.invited) : 'Not needed (QR code)')}${detail('Reminders sent', `${t.reminders} of ${D.RULES.reminders}`)}
        ${detail('Data kept until', t.keptUntil ? fmtDate(t.keptUntil) : '—')}${detail('Registered', t.registered ? fmtDT(t.registered) : '—')}
        ${t.status === 'Jobseeker' ? detail('Profile completeness', `${t.completeness}%`) : ''}</div></section>
      <section class="card"><h2 class="card__title">History</h2>${activityList(t.history)}</section>
      <p class="field__hint">The IC number is the unique ID of a talent and cannot be changed.</p>`;
    const footer = role() === 'ta' && t.status === 'Talent' ? `<button type="button" class="btn btn--ghost" data-act="correct-talent" data-ic="${t.ic}">Correct name or email</button>` : '';
    return layout({ top: topBack('Talent', back), body, footer });
  };

  SCREENS.supply = () => {
    const state = 'Selangor';
    const rows = D.DEMAND[state].map(([job, vac, js]) => {
      const gap = vac - js;
      return `<div class="person" style="align-items:flex-start"><span class="person__text"><span class="person__name" style="display:block">${esc(job)}</span>
        <span class="person__meta" style="display:block;margin-block-end:6px">${vac} open vacancies · ${js} jobseekers looking</span><span class="bar bar--amber" style="display:block;inline-size:70%"><span style="inline-size:${Math.min(100, Math.round((gap / vac) * 100))}%;background:var(--orange)"></span></span></span>
        <span style="text-align:end"><span class="h2" style="display:block">+${gap}</span><span class="person__meta">gap</span></span></div>`;
    }).join('');
    const body = `<p class="sub">High-demand jobs in a state, with open vacancies and the jobseekers looking for each.</p>
      <div class="field"><label class="field__label" for="f-state">State</label><select class="select" id="f-state"><option>${state}</option></select><p class="field__hint">Your data scope is one state.</p></div>
      <div class="card people" style="padding-block:2px">${rows}</div>`;
    return layout({ top: topBack('Supply and demand', '#/home'), body, footer: `<button type="button" class="btn btn--ghost" data-act="register-eng">Register engagement</button><button type="button" class="btn btn--primary" data-act="create-event">Create event</button>` });
  };

  SCREENS.engagements = () => {
    const all = myEngagements();
    const list = all.filter((e) => ui.engFilter === 'all' || e.status === ui.engFilter).sort((a, b) => b.date.localeCompare(a.date));
    const body = `${role() === 'sup' ? '<p class="sub">Engagements registered by TAs in Selangor.</p>' : ''}
      ${filterBtns('engFilter', [['all', 'All', all.length], ['Active', 'Active', all.filter((e) => e.status === 'Active').length], ['Cancelled', 'Cancelled', all.filter((e) => e.status === 'Cancelled').length]])}
      <div class="list">${list.map(engCard).join('') || empty('No engagements.')}</div>`;
    return layout({ top: topBack('Engagements', '#/home'), body, footer: role() === 'ta' ? '<button type="button" class="btn btn--primary" data-act="register-eng">Register engagement</button>' : '' });
  };

  const engUrl = (e) => `https://myfuturejobs.gov.my/e/${e.id}`;
  const qrSvg = (value) => (window.QRCode ? window.QRCode.toString(value, { type: 'svg', margin: 1, color: { dark: '#13235b', light: '#ffffff' } }) : Promise.resolve(''));
  SCREENS.engagement = (r) => {
    const e = db.engagements.find((x) => x.id === r.parts[1]);
    if (!e || !myEngagements().includes(e)) return noAccess('Engagement', 'This engagement is not in your data scope.', '#/engagements');
    const own = role() === 'ta' && e.ta === session.user;
    const body = `<div class="case-head"><p class="h1">${esc(e.name)}</p><p class="sub">${esc(e.org)}</p><div class="chips">${pill(e.status, ENG_TONE[e.status])}</div></div>
      ${e.status === 'Active' ? `<section class="card" style="text-align:center"><div id="qr" style="inline-size:180px;margin-inline:auto" aria-label="QR code for ${esc(e.id)}" role="img"></div>
        <p><a href="${esc(engUrl(e))}" target="_blank" rel="noreferrer" class="small">${esc(engUrl(e).replace('https://', ''))}</a></p>
        <p class="sub">Scanning opens MYFutureJobs to sign in or register. After registering, the person sees their profile completeness.</p>
        <div class="grid-2"><button type="button" class="btn btn--soft" data-act="share-eng" data-id="${esc(e.id)}">Share</button><button type="button" class="btn btn--soft" data-act="download-qr" data-id="${esc(e.id)}">Download</button></div></section>`
        : notice('red', 'info', 'This engagement was cancelled. Its QR code no longer opens registration.')}
      <section class="card"><h2 class="card__title">Details</h2><div class="details">${detail('Date', fmtDate(e.date))}${detail('State', e.state)}${detail('Registered by', youOr(e.ta))}${detail('QR scans', e.scans || 0)}${detail('Registered from QR', plural(e.registered, 'person', 'people'))}</div></section>
      <p class="field__hint">The QR code stays the same when you change the details.</p>`;
    const footer = own && e.status === 'Active' ? `<button type="button" class="btn btn--danger" data-act="cancel-eng" data-id="${esc(e.id)}">Cancel engagement</button><button type="button" class="btn btn--ghost" data-act="change-eng" data-id="${esc(e.id)}">Change details</button>` : '';
    return { html: layout({ top: topBack(e.id, '#/engagements'), body, footer }), after: () => e.status === 'Active' && qrSvg(engUrl(e)).then((s) => { const el = document.getElementById('qr'); if (el) el.innerHTML = s; }) };
  };

  function uploadCard(u) {
    const line3 = u.status === 'Approved' ? `Approved ${fmtDate(u.decidedAt)} · ${plural(u.result.newTalent, 'new talent', 'new talent')}` : u.status === 'Rejected' ? `Rejected ${fmtDate(u.decidedAt)}` : u.status === 'Withdrawn' ? `Withdrawn ${fmtDate(u.decidedAt)}` : `Uploaded ${fmtDT(u.at)}`;
    return card(`#/upload/${encodeURIComponent(u.id)}`, u.id, pill(u.status, UP_TONE[u.status]), u.file, `${role() === 'sup' ? `${userName(u.by)} · ` : ''}${u.owner} · ${plural(u.rows.length, 'valid row')}`, line3);
  }
  function uploadsScreen(asBasket) {
    const all = myUploads();
    const list = all.filter((u) => ui.upFilter === 'all' || u.status === ui.upFilter).sort((a, b) => b.at.localeCompare(a.at));
    const body = `${notice('blue', 'monitor', role() === 'ta' ? 'Upload a talent file on the web (Officer Portal). Here you can follow each upload and withdraw one that is waiting.' : 'Approve or reject each upload before the data is processed. Uploading the file stays on the web.')}
      ${filterBtns('upFilter', [['all', 'All', all.length], ['Waiting for approval', 'Waiting', all.filter((u) => u.status === 'Waiting for approval').length], ['Approved', 'Approved'], ['Rejected', 'Rejected']])}
      <div class="list">${list.map(uploadCard).join('') || empty('No uploads.')}</div>`;
    return asBasket ? layout({ top: topTitle('Talent uploads'), body, nav: 'basket' }) : layout({ top: topBack('Talent uploads', '#/home'), body, nav: 'home' });
  }
  SCREENS.uploads = () => uploadsScreen(false);

  SCREENS.upload = (r) => {
    const u = db.uploads.find((x) => x.id === r.parts[1]);
    const back = role() === 'sup' ? '#/basket' : '#/uploads';
    if (!u || !myUploads().includes(u)) return noAccess('Upload', 'This upload is not in your data scope.', back);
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

  // ----- Job invitation -----
  SCREENS.invite = (r) => {
    if (role() !== 'ta') return SCREENS.home();
    if (r.parts[1]) return inviteStep2(posting(r.parts[1]));
    const open = D.POSTINGS.filter((p) => p.closes >= todayDate() && matches(p.title, p.employer, p.location));
    const body = `<p class="sub">Find a job posting, then choose the jobseekers to invite. Each one is emailed a link and QR code to the posting.</p>
      <div class="search">${search('Job title, employer or location')}</div>
      <fieldset class="list" style="border:0;padding:0;margin:0"><legend class="sr-only">Job posting</legend>${open.map((p) => `<label class="option"><input type="radio" name="posting" value="${p.id}" data-act="pick-posting"${ui.posting === p.id ? ' checked' : ''}><span><span class="option__name" style="display:block">${esc(p.title)}</span><span class="option__meta" style="display:block">${esc(p.employer)}</span><span class="option__meta">${esc(p.location)} · closes ${esc(fmtDM(p.closes))}</span></span></label>`).join('') || empty('No open job postings match.')}</fieldset>`;
    return layout({ top: topBack('Job invitation', '#/home'), body, footer: `<a class="btn btn--primary${ui.posting ? '' : ' is-disabled'}" href="${ui.posting ? `#/invite/${ui.posting}` : '#/invite'}"${ui.posting ? '' : ' aria-disabled="true" data-act="need-posting"'}>Next: choose jobseekers</a>` });
  };
  function inviteStep2(p) {
    if (!p) return noAccess('Job invitation', 'This job posting is not open.', '#/invite');
    const js = myTalent().filter((t) => t.status === 'Jobseeker');
    const body = `<section class="card" style="background:var(--blue-soft);border-color:var(--blue-soft)"><p class="h2">${esc(p.title)}</p><p class="sub">${esc(p.employer)} · ${esc(p.location.split(',')[0])} · closes ${esc(fmtDM(p.closes))}</p></section>
      <div class="row row--between"><h2 class="h2">Jobseekers under your code</h2><button type="button" class="link-btn" data-act="select-all-js">Select all</button></div>
      <div class="card people" style="padding-block:2px">${js.map((t) => `<label class="person" style="cursor:pointer"><input class="check" type="checkbox" data-act="pick-js" value="${t.ic}"${ui.pick.includes(t.ic) ? ' checked' : ''}><span class="person__text"><span class="person__name" style="display:block">${esc(t.name)}</span><span class="person__meta">${esc(t.email)}</span></span></label>`).join('') || empty('No jobseekers under your code yet.')}</div>
      <p class="field__hint">Only registered jobseekers can be invited: talent who have not registered have no profile yet. Applying and the hire are handled by the employer.</p>`;
    return layout({ top: topBack('Job invitation', '#/invite'), body, footer: `<button type="button" class="btn btn--primary" data-act="send-invite" data-id="${p.id}"${ui.pick.length ? '' : ' disabled'}>${ui.pick.length ? `Send invitation to ${ui.pick.length}` : 'Choose jobseekers'}</button>` });
  }
  SCREENS.invited = (r) => {
    const inv = db.invitations.find((x) => x.id === r.parts[1]);
    if (!inv) return SCREENS.home();
    const p = posting(inv.posting);
    const names = inv.jobseekers.map((ic) => talentByIc(ic)?.name.split(' binti')[0].split(' bin')[0].split(' a/')[0] || ic).join(', ');
    const body = `<div style="text-align:center;padding-block:40px 10px"><span class="confirm-icon" style="display:grid;place-items:center;inline-size:64px;block-size:64px;border-radius:50%;margin-inline:auto;background:var(--green-soft);color:var(--green)">${icon('send', 28)}</span>
      <h1 class="h1" style="margin-block:16px 6px" tabindex="-1">Invitation sent</h1><p class="sub">${esc(inv.id)} was emailed to ${plural(inv.jobseekers.length, 'jobseeker')} with a link and QR code to the job posting.</p></div>
      <section class="card"><div class="details">${detail('Job', p.title)}${detail('Employer', p.employer)}${detail('Jobseekers', names)}${detail('Sent', fmtDT(inv.at))}</div></section>`;
    return layout({ body, footer: '<a class="btn btn--ghost" href="#/invite" data-act="invite-more">Invite more</a><a class="btn btn--primary" href="#/home">Back to workspace</a>' });
  };
  SCREENS.invitations = () => {
    const list = myInvitations();
    const body = `<p class="sub">${role() === 'sup' ? 'Job invitations sent by TAs in Selangor.' : 'Job invitations you sent.'}</p>
      <div class="list">${list.map((i) => { const p = posting(i.posting); return `<section class="case-card"><span class="case-card__top"><span class="case-card__ref">${esc(i.id)}</span>${pill('Sent', 'blue')}</span><p class="case-card__title">${esc(p.title)}</p><p class="case-card__meta">${esc(p.employer)} · ${plural(i.jobseekers.length, 'jobseeker')}</p><p class="case-card__meta">Sent by ${esc(i.by === me().name ? 'you' : i.by)} · ${esc(fmtDate(i.at))}</p></section>`; }).join('') || empty('No invitations yet.')}</div>`;
    return layout({ top: topBack('Job invitations', '#/home'), body });
  };

  // ----- TA Supervisor (Talent) -----
  function homeTalentSup() {
    const t = myTalent(); const waiting = myUploads().filter((u) => u.status === 'Waiting for approval');
    const body = `${chips(access().chips)}<h2 class="h1" style="font-size:20px">Talent supervision</h2>
      <div class="stats">${stat('Uploads waiting', waiting.length, 'For your approval', '#/basket', waiting.length ? 'red' : '')}${stat('Talent in scope', t.length)}
        ${stat('Became jobseekers', t.filter((x) => x.status === 'Jobseeker').length)}${stat('Active engagements', myEngagements().filter((e) => e.status === 'Active').length, '', '#/engagements')}</div>
      ${talentSupDashboardCharts(t, myUploads(), myEngagements())}
      <div class="row row--between"><h2 class="h2">Waiting for your approval</h2><a class="link-btn" href="#/basket">See all</a></div>
      <div class="list">${waiting.map(uploadCard).join('') || empty('No uploads are waiting for you.')}</div>
      ${menu([['#/invitations', 'send', 'Job invitations in scope'], ['#/engagements', 'qr', 'Engagements in scope'], ['#/supply', 'chart', 'Supply and demand']])}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }

  // ----- Counsellor -----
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
      ${menu([['#/slots', 'clock', 'My available slots']])}`;
    return layout({ top: topHello(), body, nav: 'home' });
  }
  function caseCard(c) {
    const next = upcoming(c);
    const done = c.actions.filter((a) => a.status === 'Done').length;
    const tone = c.status === 'Open' ? pill('Open', 'blue') : pill('Closed');
    const line1 = role() === 'sup' ? `${counsellor(c.counsellor).name} · ${c.type}` : `${c.type}${next ? ` · next ${fmtDM(next.at)}, ${fmtTime(next.at)}` : c.status === 'Closed' ? ` · closed ${fmtDM(c.closedAt)}` : ' · no appointment set'}`;
    const line2 = c.status === 'Closed' ? `${c.closeReason}${c.rating ? ` · rated ${plural(c.rating.stars, 'star')}` : ''}` : role() === 'sup' ? `${next ? `Next ${isToday(next.at) ? 'today' : fmtDM(next.at)}, ${fmtTime(next.at)} · ` : ''}actions ${done} of ${c.actions.length}` : `Actions done ${done} of ${c.actions.length} · opened ${fmtDM(c.opened)}`;
    return card(`#/cc/${encodeURIComponent(c.id)}`, c.id, tone, c.jobseeker, line1, line2);
  }
  function requestCard(r) {
    return `<button type="button" class="case-card" style="inline-size:100%;text-align:start" data-act="open-request" data-id="${r.id}"><span class="case-card__top"><span class="case-card__ref">${esc(r.id)}</span>${pill('Pending', 'amber')}</span>
      <p class="case-card__title">${esc(r.jobseeker)}</p><p class="case-card__meta">${esc(r.type)} · ${esc(fmtDay(r.slot))} ${d(r.slot).getFullYear()}, ${esc(fmtTime(r.slot))}</p><p class="case-card__meta">Received ${esc(fmtWhen(r.received))} · ${esc(r.route.toLowerCase())}</p></button>`;
  }
  function basketCounsellor(r) {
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
      <div class="people">${c.actions.map((a) => `<div class="person"><span class="person__text"><span class="detail__value" style="display:block">${esc(a.text)}</span>${a.event ? `<span class="person__meta">Event invitation: ${esc(db.events.find((e) => e.id === a.event)?.name || a.event)}</span>` : ''}</span>${a.status === 'Done' ? pill('Done', 'green') : pill('To do', 'amber')}</div>`).join('') || empty('No actions yet.')}</div></section>`;
    let body = head + ro; let footer = '';
    if (tab === 'overview') {
      const next = upcoming(c);
      body += `<section class="card"><h2 class="card__title">Jobseeker</h2><div class="details">${detail('IC number', maskIC(c.ic))}${detail('State', c.state)}${detail('Education', c.education)}${detail('Without a job', c.withoutJob)}
          ${detail('Question score', c.score)}${detail('Route', c.route)}${detail('EIS', c.eis ? 'Results added to ECP' : 'Not EIS')}</div></section>
        ${c.status === 'Open' ? `<h2 class="h2">Next appointment</h2>${next ? `<button type="button" class="card row" style="gap:12px;inline-size:100%;text-align:start" ${can ? `data-act="manage-appt" data-id="${esc(c.id)}"` : 'disabled'}>
          <span class="alert__icon">${icon(next.type === 'Online' ? 'video' : 'pin', 18)}</span><span style="flex:1"><span class="h2" style="display:block;font-size:14px">${esc(fmtDay(next.at))} · ${esc(fmtTime(next.at))}</span>
          <span class="sub" style="display:block">${esc(counsellor(apptOwner(c)).name)} · ${esc(next.type)}</span><span class="sub">${esc(next.type === 'Online' ? (next.link ? `${next.tool} · link sent` : 'Online meeting not created yet') : next.place)}</span></span>${pill('Scheduled', 'amber')}</button>`
          : `<section class="card"><p class="sub">No upcoming appointment.</p>${can ? `<button type="button" class="btn btn--ghost btn--block" data-act="reschedule" data-id="${esc(c.id)}" data-mode="new">Set next appointment</button>` : ''}</section>`}` : ''}
        ${c.status === 'Closed' ? `<section class="card"><h2 class="card__title">Case closed</h2><div class="details">${detail('Closed on', fmtDT(c.closedAt))}${detail('Reason', c.closeReason)}</div>
          ${c.rating ? `<div><p class="detail__label">Rating</p><p class="stars" aria-label="${c.rating.stars} of 5 stars">${'★'.repeat(c.rating.stars)}${'☆'.repeat(5 - c.rating.stars)}</p><p class="sub">“${esc(c.rating.comment)}”</p></div>` : '<p class="sub">The jobseeker was asked for an optional review.</p>'}</section>` : ''}
        ${actions}`;
    } else if (tab === 'sessions') {
      body += `${can ? `<button type="button" class="btn btn--ghost btn--block" data-act="record-result" data-id="${esc(c.id)}">Record session result</button>` : ''}
        <div class="list">${c.sessions.map((s) => `<section class="card"><div class="card__head"><span class="h2" style="font-size:14px">${esc(fmtDT(s.at))}</span>${c.eis ? pill('Added to ECP', 'green') : pill('Sent to jobseeker')}</div><p class="detail__value">${esc(s.result)}</p></section>`).join('') || empty('No session results yet.')}</div>`;
    } else if (tab === 'plan') {
      body += `${actions}${can ? `<button type="button" class="btn btn--ghost btn--block" data-act="add-action" data-id="${esc(c.id)}">Add action</button>` : ''}<p class="field__hint">The jobseeker updates the status of each action in the jobseeker app; you review it.</p>`;
    } else body += `<section class="card"><h2 class="card__title">History</h2>${activityList(c.history)}</section>`;
    if (role() === 'counsellor') footer = `<button type="button" class="btn btn--ghost" data-act="export-report" data-id="${esc(c.id)}">Export report</button>${can && c.counsellor === session.user ? `<button type="button" class="btn btn--danger" data-act="close-case" data-id="${esc(c.id)}">Close case</button>` : ''}`;
    return layout({ top: topBack(c.id, back), body, footer });
  };

  SCREENS.slots = () => {
    if (role() !== 'counsellor') return SCREENS.home();
    const mine = db.slots.filter((s) => s.counsellor === session.user && s.at.slice(0, 10) >= todayDate()).sort((a, b) => a.at.localeCompare(b.at));
    const days = [...new Set(mine.map((s) => s.at.slice(0, 10)))];
    const TONE = { Booked: 'blue', Open: 'green', Closed: '' };
    const body = `<p class="sub">Jobseekers see only open slots with no pending request or accepted appointment.</p>
      ${days.map((day) => { const t = d(`${day}T00:00`); return `<p class="group-label">${LONG_DAYS[t.getDay()]}, ${t.getDate()} ${LONG_MONTHS[t.getMonth()]}</p><div class="card people" style="padding-block:2px">${mine.filter((s) => s.at.startsWith(day)).map((s) => `<div class="person"><span class="person__text detail__value">${esc(fmtTime(s.at))}</span>${pill(s.status, TONE[s.status])}${s.status === 'Booked' ? '' : `<button type="button" class="link-btn" data-act="toggle-slot" data-at="${s.at}">${s.status === 'Open' ? 'Close' : 'Reopen'}</button>`}</div>`).join('')}</div>`; }).join('') || empty('No slots yet.')}`;
    return layout({ top: topTitle('My available slots'), body, footer: '<button type="button" class="btn btn--primary" data-act="open-slot">Open another slot</button>', nav: 'slots' });
  };

  // ----- TA Supervisor (Counselling) -----
  function homeCounselSup() {
    const cases = myCases(); const open = cases.filter((c) => c.status === 'Open');
    const today = open.filter((c) => upcoming(c) && isToday(c.appointment.at)).sort((a, b) => a.appointment.at.localeCompare(b.appointment.at));
    const rt = ratingOf(cases);
    const body = `${chips(access().chips)}<h2 class="h1" style="font-size:20px">Counsellor supervision</h2>
      <div class="stats">${stat('Counsellors', Object.keys(D.COUNSELLORS).length)}${stat('Appointments today', today.length, '', '#/basket')}${stat('Open cases', open.length, '', '#/cases')}${stat('Average rating', rt.n ? rt.avg.toFixed(1) : '—', rt.n ? plural(rt.n, 'review') : '', '#/reviews')}</div>
      ${counsellingCharts(Object.keys(D.COUNSELLORS), 'Selangor counsellors’')}
      <div class="row row--between"><h2 class="h2">Today’s appointments</h2><a class="link-btn" href="#/basket">Appointments</a></div>
      <div class="list">${today.map((c) => apptItem(c, { showCounsellor: true })).join('') || empty('No appointments today.')}</div>
      ${menu([['#/basket', 'calendar', 'Appointments by day'], ['#/cases', 'folder', 'Counselling cases'], ['#/reviews', 'star', 'Reviews']])}`;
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

  // ----- Caseworker -----
  const eisResults = () => db.cases.filter((c) => c.eis).flatMap((c) => c.sessions.map((s) => ({ ...s, jobseeker: c.jobseeker, counsellor: c.counsellor }))).sort((a, b) => b.at.localeCompare(a.at));
  const resultCard = (x) => `<section class="card"><div class="card__head"><span class="h2" style="font-size:14px">${esc(x.jobseeker)}</span><span class="sub">${esc(fmtDM(x.at))}</span></div><p class="sub">${esc(counsellor(x.counsellor).name)}</p><p class="detail__value">${esc(x.result)}</p></section>`;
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
  function openSheet(inner, onSubmit, { center = false } = {}) {
    if (dlg.open) dlg.close();
    sheetSubmit = onSubmit;
    dlg.innerHTML = `<div class="sheet-dialog__scrim" data-act="close-sheet"></div><form class="sheet${center ? ' sheet--center' : ''}" id="sheet-form" novalidate aria-labelledby="sheet-title">${center ? '' : '<div class="sheet__handle"></div>'}${inner}</form>`;
    placeSheet(); dlg.showModal();
    const first = dlg.querySelector('input:not([type=radio]):not([type=hidden]):not([readonly]), textarea, select');
    if (first && !center) first.focus(); else dlg.querySelector('.btn--primary, .btn')?.focus();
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
  // clear-error-on-input: a fixed field loses its error message straight away.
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
  const sheetFoot = (submit, tone = 'primary') => `</div><div class="footer"><button type="button" class="btn btn--ghost" data-act="close-sheet">Cancel</button><button type="submit" class="btn btn--${tone}">${esc(submit)}</button></div>`;
  const field = (id, label, input, hint = '') => `<div class="field"><label class="field__label" for="f-${id}">${label}</label>${input}${errSlot(id)}${hint ? `<p class="field__hint">${hint}</p>` : ''}</div>`;
  const textInput = (id, value = '', extra = '') => `<input class="input" id="f-${id}" name="${id}" value="${esc(value)}" autocomplete="off" ${extra}>`;
  const textArea = (id, max, value = '') => `<textarea class="textarea" id="f-${id}" name="${id}" maxlength="${max}">${esc(value)}</textarea>`;
  const select = (id, opts, value) => `<select class="select" id="f-${id}" name="${id}">${opts.map(([v, l]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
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
  const STATES = [['Selangor', 'Selangor']];
  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const log = (list, text) => list.unshift({ at: nowISO(), by: me().name, text });

  function freeSlot(cid, at) { const s = db.slots.find((x) => x.counsellor === cid && x.at === at); if (s) s.status = 'Open'; }
  function bookSlot(cid, at) { let s = db.slots.find((x) => x.counsellor === cid && x.at === at); if (!s) { s = { counsellor: cid, at, status: 'Booked' }; db.slots.push(s); } s.status = 'Booked'; }
  const busy = (cid, at) => db.slots.some((x) => x.counsellor === cid && x.at === at && x.status === 'Booked') || db.cases.some((c) => upcoming(c) && apptOwner(c) === cid && c.appointment.at === at);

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
    copy: (el) => { const text = el.dataset.text; (navigator.clipboard?.writeText(text) || Promise.reject()).then(() => toast(`${text} copied.`), () => toast(`Your referral code is ${text}.`)); },

    // TA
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
    'create-event': () => openSheet(`${sheetHead('Create event', 'Event Management module. The full event details follow the Events setup.')}
      ${field('name', 'Event name', textInput('name'))}
      <div class="grid-2">${field('date', 'Date', `<input class="input" id="f-date" name="date" type="date" min="${todayDate()}">`)}${field('state', 'State', select('state', STATES, 'Selangor'))}</div>
      ${field('venue', 'Venue', textInput('venue'))}${sheetFoot('Create event')}`, (fd, form) => {
      const name = required(fd, form, 'name', 'Enter the event name.'); if (!name) return false;
      const date = required(fd, form, 'date', 'Choose the event date.'); if (!date) return false;
      if (date < todayDate()) return fieldError(form, 'date', 'The date can’t be in the past.');
      const venue = required(fd, form, 'venue', 'Enter the venue.'); if (!venue) return false;
      const id = nextId('ev', 'EV');
      db.events.push({ id, name, date, state: fd.get('state'), venue, by: me().name });
      save(); toast(`Event ${id} created in Event Management.`);
    }),
    'register-eng': () => engSheet(null),
    'change-eng': (el) => engSheet(db.engagements.find((x) => x.id === el.dataset.id)),
    'cancel-eng': (el) => {
      const e = db.engagements.find((x) => x.id === el.dataset.id);
      confirmBox({ title: `Cancel ${e.id}?`, text: 'Its QR code stops opening registration. People who already registered stay under your referral code.', ok: 'Cancel engagement', tone: 'danger', ic: 'undo', iconTone: 'red' }, () => { e.status = 'Cancelled'; save(); toast('Engagement cancelled.'); });
    },
    'share-eng': async (el) => {
      const e = db.engagements.find((x) => x.id === el.dataset.id);
      if (navigator.share) { try { await navigator.share({ title: e.name, url: engUrl(e) }); return; } catch { /* closed */ return; } }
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
    'pick-posting': (el) => { ui.posting = el.value; ui.pick = []; render(); },
    'need-posting': (el, e) => { e.preventDefault(); toast('Choose a job posting first.'); },
    'pick-js': (el) => { if (el.checked) ui.pick.push(el.value); else ui.pick = ui.pick.filter((x) => x !== el.value); render(); },
    'select-all-js': () => { const all = myTalent().filter((t) => t.status === 'Jobseeker').map((t) => t.ic); ui.pick = ui.pick.length === all.length ? [] : all; render(); },
    'send-invite': (el) => {
      if (!ui.pick.length) return;
      const id = nextId('inv', 'INV');
      db.invitations.unshift({ id, posting: el.dataset.id, jobseekers: [...ui.pick], by: me().name, at: nowISO() });
      ui.pick = []; ui.posting = null; save(); go(`#/invited/${id}`);
    },
    'invite-more': () => { ui.posting = null; ui.pick = []; },

    // TA Supervisor (Talent)
    'approve-upload': (el) => {
      const u = db.uploads.find((x) => x.id === el.dataset.id);
      confirmBox({ title: `Approve ${u.id}?`, text: 'Each IC number is checked. New talent records are created and emailed an invitation; existing talent are not overwritten and existing jobseekers are skipped.', ok: 'Approve', ic: 'shield' }, () => {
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
      openSheet(`${sheetHead(`Reject ${u.id}`, 'The data is not uploaded and the TA is told why.')}${field('reason', 'Reason for the TA', textArea('reason', 300), 'Up to 300 characters.')}${sheetFoot('Reject upload', 'danger')}`, (fd, form) => {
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
        db.cases.unshift({ id, counsellor: r.counsellor, jobseeker: r.jobseeker, ic: r.ic, state: r.state, education: r.education, withoutJob: '4 months', score: 17, eis: false, opened: at, status: 'Open', noShows: 0, type: r.type, route: r.route,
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
      const c = caseById(el.dataset.id); const a = c.appointment; const started = d(a.at) <= new Date();
      const item = (act, ic, title, sub, disabled = false) => `<button type="button" class="menu__item"${disabled ? ' disabled style="opacity:.5;cursor:not-allowed"' : ` data-act="${act}" data-id="${esc(c.id)}"`}>${icon(ic, 18)}<span class="menu__label"><span style="display:block">${title}</span><span class="option__meta">${sub}</span></span>${icon('chev', 18)}</button>`;
      openSheet(`${sheetHead(`Appointment on ${fmtDM(a.at)}, ${fmtTime(a.at)}`, `${esc(a.type)} · Scheduled${a.type === 'Online' ? ` · ${a.link ? `${esc(a.tool)} link sent` : 'no meeting yet'}` : ` · ${esc(a.place)}`}`)}
        <div class="menu">${item('record-result', 'form', 'Record session result', c.eis ? 'Sent to the jobseeker; added to the ECP for EIS' : 'Sent to the jobseeker')}
        ${item('reschedule', 'calendar', 'Reschedule', 'Set a new date and time; the jobseeker is told')}
        ${a.type === 'Online' ? item('online-meeting', 'video', 'Online meeting', a.link ? `Created · ${esc(a.tool)}` : 'Create the Google Meet or Teams link') : ''}
        ${item('no-show', 'noshow', 'Record no-show', started ? `No-shows so far: ${c.noShows} of ${D.RULES.noShowLimit}` : 'Available after the appointment time', !started)}</div></div>
        <div class="footer"><button type="button" class="btn btn--ghost btn--block" data-act="close-sheet">Close</button></div>`, null);
    },
    'record-result': (el) => {
      const c = caseById(el.dataset.id); const a = upcoming(c);
      openSheet(`${sheetHead('Record session result', a ? `Appointment on ${esc(fmtDM(a.at))}, ${esc(fmtTime(a.at))} · ${esc(a.type)}` : 'Latest session')}
        ${field('result', 'Session result', textArea('result', D.RULES.resultMax), 'Mandatory, up to 2,000 characters.')}
        ${c.eis ? notice('blue', 'info', 'Sent to the jobseeker and added to the ECP in Case Management, because the jobseeker is under EIS.') : notice('blue', 'info', 'Sent to the jobseeker.')}
        ${sheetFoot('Save and send result')}`, (fd, form) => {
        const result = required(fd, form, 'result', 'Enter the session result.'); if (!result) return false;
        const at = a ? a.at : nowISO();
        c.sessions.unshift({ at, result });
        if (a) c.appointment = null;
        log(c.history, `Recorded the session result${c.eis ? '; added to the ECP (EIS)' : ''}`);
        if (c.eis) addAlert('hasnah', 'counselling', 'form', 'Counselling result added to the ECP', `${c.jobseeker} · EIS · ${me().name}`, '#/eis', 'EIS');
        save(); toast(c.eis ? 'Result sent and added to the ECP.' : 'Result sent to the jobseeker.');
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
    'no-show': (el) => {
      const c = caseById(el.dataset.id);
      confirmBox({ title: 'Record no-show?', text: `No-shows are counted. At ${D.RULES.noShowLimit} the case closes and upcoming appointments are cancelled.`, ok: 'Record no-show', ic: 'noshow' }, () => {
        c.noShows++; const a = c.appointment; c.appointment = null; freeSlot(apptOwner({ ...c, appointment: a }), a.at);
        log(c.history, `Recorded a no-show (${c.noShows} of ${D.RULES.noShowLimit})`);
        if (c.noShows >= D.RULES.noShowLimit) { Object.assign(c, { status: 'Closed', closedAt: nowISO(), closeReason: 'No-show limit reached' }); c.history.unshift({ at: nowISO(), by: 'System', text: 'Closed: no-show limit reached' }); }
        save(); toast(c.status === 'Closed' ? 'No-show limit reached. The case is closed.' : `No-show recorded (${c.noShows} of ${D.RULES.noShowLimit}).`);
      });
    },
    'add-action': (el) => {
      const c = caseById(el.dataset.id);
      const events = db.events.filter((e) => e.date >= todayDate());
      openSheet(`${sheetHead('Add action', 'The jobseeker updates the status; you review it.')}
        ${field('text', 'Action', textArea('text', 500), 'Up to 500 characters.')}
        ${field('event', 'Event invitation (optional)', select('event', [['', 'No event'], ...events.map((e) => [e.id, `${e.name} · ${fmtDM(e.date)}`])], ''), 'The event invitation is sent to the jobseeker with the action.')}
        ${sheetFoot('Add to plan')}`, (fd, form) => {
        const text = required(fd, form, 'text', 'Describe the action.'); if (!text) return false;
        const ev = fd.get('event');
        c.actions.push({ id: `x${Date.now()}`, text, status: 'To do', event: ev || undefined });
        log(c.history, `Added an action to the career action plan${ev ? ' with an event invitation' : ''}`);
        save(); toast(ev ? 'Action added and the event invitation sent.' : 'Action added to the plan.');
      });
    },
    'close-case': (el) => {
      const c = caseById(el.dataset.id); const a = upcoming(c);
      openSheet(`${sheetHead('Close case', 'Only the counsellor can close a case.')}${field('reason', 'Reason', textArea('reason', 300), 'Up to 300 characters.')}
        ${a ? notice('amber', 'info', '1 upcoming appointment will be cancelled and its slot freed. This does not count as the jobseeker’s cancellation. The jobseeker is asked for an optional review.') : notice('blue', 'info', 'The jobseeker is asked for an optional star rating and comment.')}
        ${sheetFoot('Close case', 'danger')}`, (fd, form) => {
        const reason = required(fd, form, 'reason', 'Enter the reason for closing.'); if (!reason) return false;
        if (a) { freeSlot(apptOwner(c), a.at); c.cancelledAppts = (c.cancelledAppts || 0) + 1; }
        Object.assign(c, { status: 'Closed', closedAt: nowISO(), closeReason: reason, appointment: null });
        log(c.history, `Closed the case: ${reason}`);
        save(); toast('Case closed. The jobseeker is asked for a review.');
      });
    },
    'export-report': (el) => {
      const c = caseById(el.dataset.id);
      const rows = (list) => list.map((x) => `<li>${x}</li>`).join('');
      const html = `<!doctype html><html lang="en"><meta charset="utf-8"><title>${esc(c.id)} counselling report</title><body style="font-family:system-ui,sans-serif;max-width:680px;margin:40px auto;line-height:1.5;color:#1d2a4d">
<h1 style="font-size:20px">Counselling report · ${esc(c.id)}</h1><p><strong>${esc(c.jobseeker)}</strong> · IC ${esc(maskIC(c.ic))} · ${esc(c.state)}${c.eis ? ' · EIS' : ''}<br>Counsellor: ${esc(counsellor(c.counsellor).name)} · opened ${esc(fmtDate(c.opened))} · ${esc(c.status)}${c.closedAt ? ` ${esc(fmtDate(c.closedAt))} (${esc(c.closeReason)})` : ''}</p>
<h2 style="font-size:16px">Session results</h2><ul>${rows(c.sessions.map((s) => `${esc(fmtDate(s.at))}: ${esc(s.result)}`))}</ul>
<h2 style="font-size:16px">Career action plan</h2><ul>${rows(c.actions.map((a) => `${esc(a.text)} — ${esc(a.status)}`))}</ul></body></html>`;
      download(`${c.id}-report.html`, 'text/html', html); toast('Counselling report exported.');
    },
    'toggle-slot': (el) => { const s = db.slots.find((x) => x.counsellor === session.user && x.at === el.dataset.at); s.status = s.status === 'Open' ? 'Closed' : 'Open'; save(); render(); },
    'open-slot': () => openSheet(`${sheetHead('Open another slot', 'Jobseekers can request this slot once it is open.')}
      <div class="grid-2">${field('date', 'Date', `<input class="input" id="f-date" name="date" type="date" min="${todayDate()}">`)}${field('time', 'Time', select('time', ['09:00', '10:00', '11:30', '14:30', '16:00'].map((t) => [t, fmtTime(`2026-01-01T${t}`)]), '10:00'))}</div>${sheetFoot('Open slot')}`, (fd, form) => {
      const date = required(fd, form, 'date', 'Choose the date.'); if (!date) return false;
      const at = `${date}T${fd.get('time')}`;
      if (d(at) <= new Date()) return fieldError(form, 'date', 'Choose a date and time in the future.');
      const s = db.slots.find((x) => x.counsellor === session.user && x.at === at);
      if (s && s.status !== 'Closed') return fieldError(form, 'date', 'You already have a slot at that time.');
      if (s) s.status = 'Open'; else db.slots.push({ counsellor: session.user, at, status: 'Open' });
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

  function engSheet(e) {
    openSheet(`${sheetHead(e ? 'Change engagement details' : 'Register engagement', e ? 'The QR code stays the same.' : 'Saved under you, with its own QR code for the publicity.')}
      ${field('name', 'Engagement name', textInput('name', e?.name))}${field('org', 'Institution or organisation', textInput('org', e?.org))}
      <div class="grid-2">${field('date', 'Engagement date', `<input class="input" id="f-date" name="date" type="date" min="${todayDate()}" value="${esc(e?.date || '')}">`)}${field('state', 'State', select('state', STATES, e?.state || 'Selangor'))}</div>
      ${sheetFoot(e ? 'Save changes' : 'Register')}`, (fd, form) => {
      const name = required(fd, form, 'name', 'Enter the engagement name.'); if (!name) return false;
      const org = required(fd, form, 'org', 'Enter the institution or organisation.'); if (!org) return false;
      const date = required(fd, form, 'date', 'Choose the engagement date.'); if (!date) return false;
      if (date < todayDate()) return fieldError(form, 'date', 'The date can’t be in the past.');
      if (e) { Object.assign(e, { name, org, date, state: fd.get('state') }); save(); toast('Engagement updated. The QR code is the same.'); return; }
      const id = nextId('eng', 'ENG');
      db.engagements.unshift({ id, name, org, date, state: fd.get('state'), ta: session.user, status: 'Active', scans: 0, registered: 0 });
      save(); go(`#/engagement/${id}`); toast(`${id} registered with its QR code.`);
    });
  }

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
  document.addEventListener('input', (e) => { if (e.target.dataset.input === 'query') { ui.query = e.target.value; render(); } });
  document.addEventListener('change', (e) => { if (e.target.dataset.change === 'day') { ui.day = Number(e.target.value); render(); } });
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
