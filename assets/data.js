/* Demo data for the caseworker mobile app – Talent & Counselling. Everything is mock data, kept in this browser only. */
(function () {
  'use strict';

  /** People who can sign in to the caseworker app. The Administrator works on the web only, and jobseekers use the jobseeker app. */
  const USERS = [
    {
      id: 'aina', name: 'Aina binti Kassim', initials: 'AK', email: 'aina.k@perkeso.gov.my', office: 'PERKESO Shah Alam',
      access: [{ dept: 'talent', role: 'ta', roleLabel: 'TA (Talent caseworker)', scope: 'State (Talent State) · Selangor', chips: ['TA (Talent State)', 'Selangor'], referral: 'TA-SGR-0012' }],
    },
    {
      id: 'rohana', name: 'Rohana binti Ismail', initials: 'RI', email: 'rohana.ismail@perkeso.gov.my', office: 'PERKESO Negeri Selangor',
      access: [
        { dept: 'talent', role: 'sup', roleLabel: 'TA Supervisor', scope: 'State (Talent State) · Selangor', chips: ['TA Supervisor', 'Selangor (Talent State)'] },
        { dept: 'counselling', role: 'sup', roleLabel: 'TA Supervisor', scope: 'Counselling · Selangor', chips: ['TA Supervisor', 'Counselling · Selangor'] },
      ],
    },
    {
      id: 'sharifah', name: 'Puan Sharifah binti Alwi', initials: 'SA', email: 'sharifah.alwi@perkeso.gov.my', office: 'PERKESO Shah Alam',
      access: [{ dept: 'counselling', role: 'counsellor', roleLabel: 'Counsellor', scope: 'Own booking requests and cases', chips: ['Counsellor', 'PERKESO Shah Alam'] }],
    },
    {
      id: 'daniel', name: 'Encik Daniel Raj', initials: 'DR', email: 'daniel.raj@perkeso.gov.my', office: 'PERKESO Petaling Jaya',
      access: [{ dept: 'counselling', role: 'counsellor', roleLabel: 'Counsellor', scope: 'Own booking requests and cases', chips: ['Counsellor', 'PERKESO Petaling Jaya'] }],
    },
    {
      id: 'hasnah', name: 'Hasnah binti Yusuf', initials: 'HY', email: 'hasnah.yusuf@perkeso.gov.my', office: 'PERKESO Shah Alam',
      access: [{ dept: 'counselling', role: 'caseworker', roleLabel: 'Caseworker', scope: 'Own jobseeker cases (Case Management)', chips: ['Caseworker', 'Case Management'] }],
    },
  ];

  const TAS = { aina: { name: 'Aina binti Kassim', referral: 'TA-SGR-0012' }, kamal: { name: 'Kamal bin Ahmad', referral: 'TA-SGR-0015' } };
  const COUNSELLORS = {
    sharifah: { name: 'Puan Sharifah binti Alwi', short: 'Puan Sharifah', office: 'PERKESO Shah Alam' },
    daniel: { name: 'Encik Daniel Raj', short: 'Encik Daniel', office: 'PERKESO Petaling Jaya' },
  };
  const RULES = { reminders: 3, retentionMonths: 12, noShowLimit: 3, resultMax: 2000 };

  /** People with a MYFutureJobs profile, for the IC check when an upload is approved (SRS-TA-004). */
  const JOBSEEKER_ICS = ['010911105522', '010319105512', '940612105577', '000317105432', '930304145871', '960514105533'];

  /** Supply and demand by state (SRS-TA-002). */
  const DEMAND = {
    Selangor: [
      ['Data Analyst', 320, 140], ['Software Developer', 410, 230], ['Electrical Technician', 210, 95], ['Staff Nurse', 150, 40], ['Logistics Executive', 260, 180],
    ],
  };

  /** Job postings open for invitation (SRS-TA-005). */
  const POSTINGS = [
    { id: 'JP-58120', title: 'Junior Data Analyst', employer: 'Syarikat Maju Teknologi Sdn Bhd', location: 'Cyberjaya, Selangor', closes: '2026-12-17' },
    { id: 'JP-58177', title: 'Graduate Software Developer', employer: 'Teknologi Awan Sdn Bhd', location: 'Petaling Jaya, Selangor', closes: '2026-12-25' },
    { id: 'JP-57902', title: 'Logistics Executive', employer: 'Pelabuhan Logistik Bhd', location: 'Pelabuhan Klang, Selangor', closes: '2026-12-06' },
    { id: 'JP-58233', title: 'Staff Nurse', employer: 'Hospital Damai Sdn Bhd', location: 'Shah Alam, Selangor', closes: '2027-01-01' },
  ];

  const pad = (n) => String(n).padStart(2, '0');
  /** A date relative to today, so upcoming appointments always fall in the next few days. */
  function rel(days, time) {
    const t = new Date(); t.setDate(t.getDate() + days);
    return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}T${time}`;
  }
  const act = (at, by, text) => ({ at, by, text });

  function seed() {
    const talent = [
      { ic: '030512101234', name: 'Muhammad Danish bin Rosli', email: 'danish.rosli@student.example.my', ta: 'aina', source: 'Bulk upload', ref: 'UP-2026-00014', status: 'Talent', invited: '2026-11-07T10:00', reminders: 2, keptUntil: '2027-11-07', registered: null },
      { ic: '020821141122', name: 'Lee Jia Wen', email: 'jiawen.lee@student.example.my', ta: 'aina', source: 'Bulk upload', ref: 'UP-2026-00014', status: 'Talent', invited: '2026-11-07T10:00', reminders: 1, keptUntil: '2027-11-07', registered: null },
      { ic: '031103105566', name: 'Nur Aisyah binti Zakaria', email: 'aisyah.z@student.example.my', ta: 'aina', source: 'Bulk upload', ref: 'UP-2026-00014', status: 'Jobseeker', invited: '2026-11-07T10:00', reminders: 0, keptUntil: '2027-11-07', registered: '2026-11-09T20:15', completeness: 80 },
      { ic: '020214101987', name: 'Nurul Huda binti Rahman', email: 'nurulhuda.r@student.example.my', ta: 'aina', source: 'Engagement QR code', ref: 'ENG-2026-00005', status: 'Jobseeker', invited: null, reminders: 0, keptUntil: null, registered: '2026-11-12T11:40', completeness: 65 },
      { ic: '030707141235', name: 'Kavin a/l Suresh', email: 'kavin.s@student.example.my', ta: 'aina', source: 'Bulk upload', ref: 'UP-2026-00016', status: 'Talent', invited: '2026-11-12T09:00', reminders: 3, keptUntil: '2027-11-12', registered: null },
      { ic: '011208105590', name: 'Ong Wei Kiat', email: 'weikiat.ong@student.example.my', ta: 'aina', source: 'Engagement QR code', ref: 'ENG-2026-00005', status: 'Jobseeker', invited: null, reminders: 0, keptUntil: null, registered: '2026-11-13T09:05', completeness: 90 },
      { ic: '020611105544', name: 'Siti Mariam binti Osman', email: 'mariam.o@student.example.my', ta: 'aina', source: 'Bulk upload', ref: 'UP-2026-00016', status: 'Talent', invited: '2026-11-12T09:00', reminders: 1, keptUntil: '2027-11-12', registered: null },
      { ic: '020904101266', name: 'Haziq bin Rahim', email: 'haziq.r@example.my', ta: 'kamal', source: 'Bulk upload', ref: 'UP-2026-00012', status: 'Talent', invited: '2026-11-02T09:00', reminders: 2, keptUntil: '2027-11-02', registered: null },
      { ic: '010527141088', name: 'Priya a/p Nair', email: 'priya.n@example.my', ta: 'kamal', source: 'Bulk upload', ref: 'UP-2026-00012', status: 'Jobseeker', invited: '2026-11-02T09:00', reminders: 0, keptUntil: '2027-11-02', registered: '2026-11-04T10:00', completeness: 70 },
    ].map((t) => ({ ...t, state: 'Selangor', history: [act(t.invited || t.registered, 'System', t.invited ? `Talent record created from ${t.ref}; invitation emailed` : `Registered through the QR code of ${t.ref}`)] }));

    const uploads = [
      {
        id: 'UP-2026-00019', file: 'kk_klang_students.csv', owner: 'Kolej Komuniti Klang (Student Affairs)', by: 'aina', at: '2026-11-26T16:20', state: 'Selangor', consent: true, status: 'Waiting for approval',
        rows: [
          { name: 'Aqil Haikal bin Nordin', ic: '031014101122' }, { name: 'Yap Hui Min', ic: '030201141456' }, { name: 'Lee Jia Wen', ic: '020821141122' },
          { name: 'Muhammad Irfan bin Hassan', ic: '010911105522' }, { name: 'Puteri Balqis binti Azman', ic: '030425105599' },
        ],
      },
      {
        id: 'UP-2026-00016', file: 'uitm_final_year_batch2.csv', owner: 'UiTM Career Centre', by: 'aina', at: '2026-11-10T11:00', state: 'Selangor', consent: true, status: 'Approved',
        decidedBy: 'Rohana binti Ismail', decidedAt: '2026-11-12T09:00', result: { newTalent: 2, alreadyTalent: 0, jobseeker: 0 },
        rows: [{ name: 'Kavin a/l Suresh', ic: '030707141235' }, { name: 'Siti Mariam binti Osman', ic: '020611105544' }],
      },
      {
        id: 'UP-2026-00014', file: 'uitm_final_year_batch1.csv', owner: 'UiTM Career Centre', by: 'aina', at: '2026-11-05T15:00', state: 'Selangor', consent: true, status: 'Approved',
        decidedBy: 'Rohana binti Ismail', decidedAt: '2026-11-07T10:00', result: { newTalent: 3, alreadyTalent: 0, jobseeker: 1 },
        rows: [
          { name: 'Muhammad Danish bin Rosli', ic: '030512101234' }, { name: 'Lee Jia Wen', ic: '020821141122' }, { name: 'Nur Aisyah binti Zakaria', ic: '031103105566' },
          { name: 'Ong Wei Kiat', ic: '011208105590', outcome: 'Already a jobseeker' },
        ],
        errors: [{ row: 5, name: 'Kavin Suresh', ic: '03070714123', error: 'IC must be 12 digits' }],
      },
      {
        id: 'UP-2026-00011', file: 'iem_members.csv', owner: 'IEM Selangor branch', by: 'aina', at: '2026-10-26T10:00', state: 'Selangor', consent: true, status: 'Rejected',
        decidedBy: 'Rohana binti Ismail', decidedAt: '2026-10-28T09:30', reason: 'The consent letter covers current students only. Please remove the working members and upload again.',
        rows: [{ name: 'Faris bin Zulkifli', ic: '990102105511' }, { name: 'Chong Mei Yin', ic: '981223145522' }],
      },
    ];

    const engagements = [
      { id: 'ENG-2026-00008', name: 'Graduate employability clinic', org: 'Universiti Selangor (UNISEL)', date: '2026-12-10', state: 'Selangor', ta: 'aina', status: 'Active', scans: 0, registered: 0 },
      { id: 'ENG-2026-00007', name: 'Final-year career talk', org: 'Universiti Teknologi MARA, Shah Alam', date: '2026-12-03', state: 'Selangor', ta: 'aina', status: 'Active', scans: 0, registered: 0 },
      { id: 'ENG-2026-00005', name: 'Industry visit – logistics', org: 'Kolej Komuniti Klang', date: '2026-11-12', state: 'Selangor', ta: 'aina', status: 'Active', scans: 18, registered: 6 },
      { id: 'ENG-2026-00004', name: 'Engineering society meet-up', org: 'Institution of Engineers Malaysia (Selangor branch)', date: '2026-11-29', state: 'Selangor', ta: 'aina', status: 'Cancelled', scans: 0, registered: 0 },
    ];

    const invitations = [
      { id: 'INV-2026-00008', posting: 'JP-58120', jobseekers: ['031103105566', '010527141088'], by: 'Aina binti Kassim', at: '2026-11-24T11:00' },
      { id: 'INV-2026-00006', posting: 'JP-57902', jobseekers: ['020214101987', '011208105590'], by: 'Aina binti Kassim', at: '2026-11-17T15:00' },
    ];

    const events = [
      { id: 'EV-2026-00030', name: 'MYFutureJobs Career Fair – Shah Alam', date: '2026-12-12', state: 'Selangor', venue: 'Dewan Besar, PERKESO Shah Alam', by: 'Event Management' },
      { id: 'EV-2026-00028', name: 'Digital careers day – Petaling Jaya', date: '2026-12-05', state: 'Selangor', venue: 'PJ Civic Centre', by: 'Event Management' },
    ];

    // ----- Counselling -----
    const requests = [
      { id: 'BK-2026-00039', counsellor: 'sharifah', jobseeker: 'Amirul Hakim bin Daud', ic: '940612105577', type: 'Face-to-face', slot: rel(2, '14:30'), received: rel(-1, '15:23'), route: 'Met the criteria', education: 'Diploma in Mechanical Engineering', state: 'Selangor', status: 'Pending' },
      { id: 'BK-2026-00038', counsellor: 'sharifah', jobseeker: 'Saravanan a/l Muthu', ic: '880214105512', type: 'Face-to-face', slot: rel(3, '14:30'), received: rel(-2, '21:40'), route: 'Met the criteria', education: 'SPM', state: 'Selangor', status: 'Pending' },
      { id: 'BK-2026-00031', counsellor: 'sharifah', jobseeker: 'Wong Mei Yee', ic: '960514105533', type: 'Online', slot: '2026-11-12T10:00', received: '2026-11-11T20:15', route: 'Met the criteria', education: 'Degree in Business', state: 'Selangor', status: 'Accepted', caseId: 'CC-2026-00021' },
      { id: 'BK-2026-00024', counsellor: 'sharifah', jobseeker: 'Farah Nadia binti Zulkifli', ic: '970822105500', type: 'Face-to-face', slot: '2026-10-22T14:30', received: '2026-10-19T11:00', route: 'Offered after time without a job', education: 'Diploma in Hospitality', state: 'Selangor', status: 'Accepted', caseId: 'CC-2026-00018' },
      { id: 'BK-2026-00029', counsellor: 'sharifah', jobseeker: 'Kumar a/l Rajan', ic: '850909105533', type: 'Online', slot: '2026-11-15T10:00', received: '2026-11-12T13:00', route: 'Met the criteria', education: 'Degree in Marine Engineering', state: 'Selangor', status: 'Declined' },
      { id: 'BK-2026-00035', counsellor: 'daniel', jobseeker: 'Tan Siew Ling', ic: '930304145871', type: 'Face-to-face', slot: '2026-11-18T14:30', received: '2026-11-15T16:00', route: 'Referred by a caseworker', education: 'Degree in Accounting', state: 'Selangor', status: 'Accepted', caseId: 'CC-2026-00023' },
      { id: 'BK-2026-00022', counsellor: 'daniel', jobseeker: 'Muhammad Irfan bin Hassan', ic: '010911105522', type: 'Face-to-face', slot: '2026-10-16T14:30', received: '2026-10-11T08:30', route: 'Met the criteria', education: 'SPM', state: 'Selangor', status: 'Cancelled' },
    ];

    const cases = [
      {
        id: 'CC-2026-00021', counsellor: 'sharifah', jobseeker: 'Wong Mei Yee', ic: '960514105533', state: 'Selangor', education: 'Degree in Business', withoutJob: '5 months', score: 16, eis: true,
        opened: '2026-11-12T09:00', status: 'Open', noShows: 0, type: 'Online', route: 'Met the criteria',
        appointment: { at: rel(2, '10:00'), type: 'Online', place: '', tool: 'Microsoft Teams', link: 'https://teams.example.my/l/meetup/mfj-cc21', status: 'Scheduled' },
        sessions: [
          { at: '2026-11-20T10:00', result: 'First project done and resume updated. Added an action to prepare three achievement stories.' },
          { at: '2026-11-12T10:00', result: 'Goal: move from retail into data analysis. Agreed to build two small projects and apply for junior roles.' },
        ],
        actions: [
          { id: 'x1', text: 'Build a small portfolio project with public retail data', status: 'Done' },
          { id: 'x2', text: 'Apply for five junior data analyst roles', status: 'To do' },
          { id: 'x3', text: 'Prepare three achievement stories (STAR)', status: 'To do' },
          { id: 'x4', text: 'Attend the career fair (invitation sent)', status: 'To do', event: 'EV-2026-00030' },
        ],
        history: [
          act('2026-11-20T10:40', 'Puan Sharifah binti Alwi', 'Recorded the session result; added to the ECP (EIS)'),
          act('2026-11-12T10:45', 'Puan Sharifah binti Alwi', 'Recorded the session result and gave the career action plan'),
          act('2026-11-12T09:00', 'System', 'Case opened when the booking was accepted'),
        ],
      },
      {
        id: 'CC-2026-00023', counsellor: 'daniel', jobseeker: 'Tan Siew Ling', ic: '930304145871', state: 'Selangor', education: 'Degree in Accounting', withoutJob: '3 months', score: 19, eis: true,
        opened: '2026-11-16T09:00', status: 'Open', noShows: 0, type: 'Face-to-face', route: 'Referred by a caseworker',
        appointment: { at: rel(0, '14:30'), type: 'Face-to-face', place: 'PERKESO Petaling Jaya, Room 1', status: 'Scheduled' },
        sessions: [{ at: '2026-11-18T14:30', result: 'Mapped transferable skills after the restructuring; she will attend the career fair.' }],
        actions: [{ id: 'x1', text: 'Attend the career fair and speak to three finance employers', status: 'To do', event: 'EV-2026-00030' }],
        history: [act('2026-11-16T09:00', 'System', 'Case opened when the booking was accepted')],
      },
      {
        id: 'CC-2026-00018', counsellor: 'sharifah', jobseeker: 'Farah Nadia binti Zulkifli', ic: '970822105500', state: 'Selangor', education: 'Diploma in Hospitality', withoutJob: '7 months', score: 21, eis: false,
        opened: '2026-10-20T10:00', status: 'Closed', closedAt: '2026-11-08T16:00', closeReason: 'Goals reached', noShows: 0, type: 'Face-to-face', route: 'Offered after time without a job',
        appointment: null, sessions: [
          { at: '2026-11-05T10:00', result: 'Accepted a front-office role. Goals reached.' },
          { at: '2026-10-22T14:30', result: 'Explored hospitality and front-office roles. Farah prefers guest-facing work.' },
        ],
        actions: [{ id: 'x1', text: 'Apply for front-office roles in Shah Alam hotels', status: 'Done' }],
        rating: { stars: 5, comment: 'Puan Sharifah helped me see which jobs fit me. I got an offer within three weeks.', at: '2026-11-09T09:00' },
        history: [act('2026-11-08T16:00', 'Puan Sharifah binti Alwi', 'Closed the case: goals reached')],
      },
    ];

    /** Counsellor slots across the next three weeks (weekdays after day 3, matching the web demo). */
    const slots = [];
    for (const c of ['sharifah', 'daniel']) {
      for (let dd = 0; dd <= 21; dd++) {
        const dt = new Date(); dt.setDate(dt.getDate() + dd);
        if (dd > 3 && (dt.getDay() === 0 || dt.getDay() === 6)) continue;
        for (const time of ['10:00', '14:30']) slots.push({ counsellor: c, at: rel(dd, time), status: 'Open' });
      }
    }
    const book = (c, at) => { const s = slots.find((x) => x.counsellor === c && x.at === at); if (s) s.status = 'Booked'; };
    book('sharifah', rel(2, '10:00')); book('sharifah', rel(2, '14:30')); book('sharifah', rel(3, '14:30')); book('daniel', rel(0, '14:30'));
    const closeSlot = (c, dd, time) => { const s = slots.find((x) => x.counsellor === c && x.at === rel(dd, time)); if (s) s.status = 'Closed'; };
    closeSlot('sharifah', 1, '14:30'); closeSlot('sharifah', 8, '14:30'); closeSlot('daniel', 9, '10:00');

    /** Jobseekers in the caseworker's own cases (Case Management), for referral (SRS-CO-001). */
    const caseload = [
      { name: 'Muhammad Irfan bin Hassan', ic: '010911105522', eis: true, booking: 'Booking inactive' },
      { name: 'Aiman bin Rosli', ic: '000317105432', eis: false, booking: 'Booking inactive' },
      { name: 'Tan Siew Ling', ic: '930304145871', eis: true, booking: 'Referred', referredAt: '2026-11-14T10:00', reason: 'Lost her job in a restructuring and is unsure which roles fit.' },
      { name: 'Amirul Hakim bin Daud', ic: '940612105577', eis: false, booking: 'Booking active' },
      { name: 'Wong Mei Yee', ic: '960514105533', eis: true, booking: 'Booking active' },
    ];

    const alerts = [
      { id: 'a1', user: 'aina', dept: 'talent', at: '2026-11-26T16:21', icon: 'upload', title: 'Upload sent for approval', body: 'UP-2026-00019 · kk_klang_students.csv · 5 valid rows', link: '#/upload/UP-2026-00019', kind: 'Uploads', read: false },
      { id: 'a2', user: 'aina', dept: 'talent', at: '2026-11-13T09:05', icon: 'people', title: 'Talent became a jobseeker', body: 'Ong Wei Kiat registered through ENG-2026-00005', link: '#/talent/011208105590', kind: 'Talent', read: true },
      { id: 'a3', user: 'rohana', dept: 'talent', at: '2026-11-26T16:21', icon: 'upload', title: 'Upload waiting for your approval', body: 'UP-2026-00019 · Aina binti Kassim · 5 valid rows', link: '#/upload/UP-2026-00019', kind: 'Uploads', read: false },
      { id: 'a4', user: 'rohana', dept: 'counselling', at: rel(0, '08:00'), icon: 'calendar', title: 'Encik Daniel Raj is on medical leave today', body: 'Tan Siew Ling · 2:30 pm may need another counsellor', link: '#/basket', kind: 'Appointments', read: false },
      { id: 'a5', user: 'sharifah', dept: 'counselling', at: rel(-1, '15:23'), icon: 'calendar', title: 'New booking request', body: 'BK-2026-00039 · Amirul Hakim bin Daud · face-to-face', link: '#/request/BK-2026-00039', kind: 'Requests', read: false },
      { id: 'a6', user: 'sharifah', dept: 'counselling', at: '2026-11-21T19:10', icon: 'ok', title: 'Wong Mei Yee updated an action', body: 'CC-2026-00021 · portfolio project marked done', link: '#/cc/CC-2026-00021/plan', kind: 'Cases', read: true },
      { id: 'a7', user: 'hasnah', dept: 'counselling', at: '2026-11-20T10:40', icon: 'form', title: 'Counselling result added to the ECP', body: 'Wong Mei Yee · EIS · Puan Sharifah binti Alwi', link: '#/eis', kind: 'EIS', read: false },
    ];

    return { talent, uploads, engagements, invitations, events, requests, cases, slots, caseload, alerts, ecp: [], settings: { notifications: true }, next: { eng: 9, inv: 9, cc: 24, ev: 31 } };
  }

  window.MFJ_DATA = { USERS, TAS, COUNSELLORS, RULES, JOBSEEKER_ICS, DEMAND, POSTINGS, seed, rel };
})();
