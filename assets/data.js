/* Demo data for the caseworker mobile app – Talent & Counselling. Everything is mock data, kept in this browser only. */
(function () {
  'use strict';

  /** People who can sign in to the caseworker app. The Administrator works on the web only, and jobseekers use the jobseeker app. */
  const USERS = [
    {
      id: 'aina', name: 'Aina binti Kassim', initials: 'AK', email: 'aina.k@perkeso.gov.my', office: 'PERKESO Shah Alam',
      access: [{ dept: 'talent', role: 'ta', scopeType: 'state', state: 'Selangor', roleLabel: 'TA (Talent State)', scope: 'State (Talent State) · Selangor', chips: ['TA (Talent State)', 'Selangor'], referral: 'TA-SGR-0012' }],
    },
    {
      id: 'faizal', name: 'Faizal bin Omar', initials: 'FO', email: 'faizal.o@perkeso.gov.my', office: 'PERKESO HQ',
      access: [{ dept: 'talent', role: 'ta', scopeType: 'national', roleLabel: 'TA (Talent HQ)', scope: 'National (Talent HQ) · All states', chips: ['TA (Talent HQ)', 'All states'], referral: 'TA-HQ-0003' }],
    },
    {
      id: 'azman-hq', name: 'Azman bin Yusof', initials: 'AY', email: 'azman.hq@example.test', office: 'PERKESO HQ',
      access: [{ dept: 'talent', role: 'sup', scopeType: 'national', roleLabel: 'TA Supervisor (HQ)', scope: 'All states (Talent HQ)', chips: ['TA Supervisor (HQ)', 'All states'], referral: 'TA-SUP-HQ' }],
    },
    {
      id: 'rohana', name: 'Rohana binti Ismail', initials: 'RI', email: 'rohana.ismail@perkeso.gov.my', office: 'PERKESO Negeri Selangor',
      access: [
        { dept: 'talent', role: 'sup', scopeType: 'state', state: 'Selangor', roleLabel: 'TA Supervisor', scope: 'State (Talent State) · Selangor', chips: ['TA Supervisor', 'Selangor (Talent State)'], referral: 'TA-SUP-SGR' },
        { dept: 'counselling', role: 'sup', scopeType: 'state', state: 'Selangor', roleLabel: 'TA Supervisor', scope: 'Counselling · Selangor', chips: ['TA Supervisor', 'Counselling · Selangor'] },
      ],
    },
    {
      id: 'sharifah', name: 'Puan Sharifah binti Alwi', initials: 'SA', email: 'sharifah.alwi@perkeso.gov.my', office: 'PERKESO Shah Alam',
      access: [{ dept: 'counselling', role: 'counsellor', scopeType: 'own', state: 'Selangor', roleLabel: 'Counsellor', scope: 'Own booking requests and cases', chips: ['Counsellor', 'PERKESO Shah Alam'] }],
    },
    {
      id: 'daniel', name: 'Encik Daniel Raj', initials: 'DR', email: 'daniel.raj@perkeso.gov.my', office: 'PERKESO Petaling Jaya',
      access: [{ dept: 'counselling', role: 'counsellor', scopeType: 'own', state: 'Selangor', roleLabel: 'Counsellor', scope: 'Own booking requests and cases', chips: ['Counsellor', 'PERKESO Petaling Jaya'] }],
    },
    {
      id: 'hasnah', name: 'Hasnah binti Yusuf', initials: 'HY', email: 'hasnah.yusuf@perkeso.gov.my', office: 'PERKESO Shah Alam',
      access: [{ dept: 'counselling', role: 'caseworker', scopeType: 'own', state: 'Selangor', roleLabel: 'Caseworker', scope: 'Own jobseeker cases (Case Management)', chips: ['Caseworker', 'Case Management'] }],
    },
  ];

  const ALL_STATES = ['Selangor', 'Kuala Lumpur', 'Johor', 'Pulau Pinang', 'Perak', 'Sabah', 'Sarawak'];

  const TAS = {
    aina: { name: 'Aina binti Kassim', referral: 'TA-SGR-0012' },
    faizal: { name: 'Faizal bin Omar', referral: 'TA-HQ-0003' },
    rohana: { name: 'Rohana binti Ismail', referral: 'TA-SUP-SGR' },
    kamal: { name: 'Kamal bin Ahmad', referral: 'TA-SGR-0015' },
  };
  const COUNSELLORS = {
    sharifah: { name: 'Puan Sharifah binti Alwi', short: 'Puan Sharifah', office: 'PERKESO Shah Alam' },
    daniel: { name: 'Encik Daniel Raj', short: 'Encik Daniel', office: 'PERKESO Petaling Jaya' },
  };
  const RULES = { reminders: 3, retentionMonths: 12, noShowLimit: 3, resultMax: 2000 };

  /** People with a MYFutureJobs profile, for the IC check when an upload is approved (SRS-TA-004). */
  const JOBSEEKER_ICS = ['010911105522', '010319105512', '940612105577', '000317105432', '930304145871', '960514105533'];

  const PARTNER_CATEGORIES = [
    'University / IPT',
    'TVET Institution',
    'Company / Employer',
    'Government Agency',
    'Professional Body / Association',
    'Other',
  ];

  const AUDIENCE_OPTIONS = [
    { value: 'Student', label: 'Student', sub: 'Student Journey' },
    { value: 'Jobseeker', label: 'Jobseeker', sub: 'Jobseeker Journey' },
    { value: 'Both', label: 'Both', sub: 'Participant chooses after login' },
  ];

  const AI_INDUSTRY_DEMAND = {
    Selangor: [
      { industry: 'Manufacturing', demand: 238, supply: 145 },
      { industry: 'Logistics', demand: 120, supply: 152 },
      { industry: 'ICT', demand: 95, supply: 110 },
      { industry: 'Business Services', demand: 81, supply: 104 },
    ],
    Johor: [
      { industry: 'Logistics', demand: 184, supply: 119 },
      { industry: 'Manufacturing', demand: 161, supply: 139 },
      { industry: 'Wholesale Trade', demand: 91, supply: 105 },
      { industry: 'Hospitality', demand: 65, supply: 75 },
    ],
    Penang: [
      { industry: 'ICT', demand: 155, supply: 97 },
      { industry: 'Electronics', demand: 133, supply: 92 },
      { industry: 'Professional Services', demand: 103, supply: 117 },
      { industry: 'Retail', demand: 61, supply: 74 },
    ],
    'Pulau Pinang': [
      { industry: 'ICT', demand: 155, supply: 97 },
      { industry: 'Electronics', demand: 133, supply: 92 },
      { industry: 'Professional Services', demand: 103, supply: 117 },
      { industry: 'Retail', demand: 61, supply: 74 },
    ],
  };

  // ----- TA Referral Records (7 records matching web) -----
  const REFERRAL_RECORDS = [
    { id: 'MFJ-DEMO-003', name: 'NUR SYAFIQAH BINTI OMAR', nric: '******-**-2245', email: 'syafiqah.demo@example.com', channel: 'Engagement', source: 'Engagement Universiti A', jobseekerStatus: 'New', mfjStatus: 'Complete', registrationDate: '21/01/2027', lastUpdatedDate: '23/01/2027', inclusiveTags: ['OKU'] },
    { id: 'MFJ-DEMO-004', name: 'DANIAL HAKIM BIN YUSOF', nric: '******-**-8371', email: 'danial.demo@example.com', channel: 'Engagement', source: 'Engagement Universiti A', jobseekerStatus: 'Existing', mfjStatus: 'Incomplete', registrationDate: '08/09/2025', lastUpdatedDate: '25/01/2027', inclusiveTags: [] },
    { id: 'MFJ-DEMO-005', name: 'SITI NURAIN BINTI ZAKI', nric: '******-**-4501', email: 'nurain.demo@example.com', channel: 'Strategic Partner Data Submission', source: 'Institusi TVET A', jobseekerStatus: 'New', mfjStatus: 'Complete', registrationDate: '05/02/2027', lastUpdatedDate: '07/02/2027', inclusiveTags: ['Inmates'] },
    { id: 'MFJ-DEMO-006', name: 'MUHAMMAD IMRAN BIN SALIM', nric: '******-**-6221', email: 'imran.demo@example.com', channel: 'Strategic Partner Data Submission', source: 'Institusi TVET A', jobseekerStatus: 'Existing', mfjStatus: 'Complete', registrationDate: '17/04/2023', lastUpdatedDate: '07/02/2027', inclusiveTags: ['Warga Emas'] },
    { id: 'MFJ-DEMO-007', name: 'AMIR DANISH BIN AZMAN', nric: '******-**-1001', email: 'amir.demo@example.com', channel: 'Event', source: 'Career Launch Seremban', jobseekerStatus: 'New', mfjStatus: 'Complete', registrationDate: '10/02/2027', lastUpdatedDate: '11/02/2027', inclusiveTags: [] },
    { id: 'MFJ-DEMO-008', name: 'NUR FATIHAH BINTI RAZAK', nric: '******-**-1002', email: 'fatihah.demo@example.com', channel: 'Event', source: 'Career Launch Seremban', jobseekerStatus: 'Existing', mfjStatus: 'Complete', registrationDate: '09/05/2023', lastUpdatedDate: '11/02/2027', inclusiveTags: [] },
    { id: 'MFJ-DEMO-009', name: 'IZZAT HAZIQ BIN AHMAD', nric: '******-**-1003', email: 'izzat.demo@example.com', channel: 'Engagement', source: 'Talent Sourcing Universiti B', jobseekerStatus: 'Existing', mfjStatus: 'Complete', registrationDate: '11/05/2024', lastUpdatedDate: '13/02/2027', inclusiveTags: ['Veteran'] },
  ];

  // ----- Case Management Referrals (OB Public 6-Month Monitoring) -----
  const CM_CASES = [
    {
      id: 'CM-2027-001',
      name: 'Jobseeker A (Sample)',
      occupation: 'Information Technology',
      desiredOccupation: 'IT Support Executive',
      state: 'Negeri Sembilan',
      eisInterviews: 6,
      defaultMonth: 3,
      defaultInterviews: 1,
      defaultSessions: 1,
      snapshot: { profilePct: 85, resumeUpdated: '06 Jan 2027', apps: 5, interviewActivity: 3, trainingViewed: 4, lastActive: '2 days ago' },
      matchedVacancies: [
        { id: 'cm-mv-1', title: 'IT Support Executive', company: 'Maybank', salary: 'RM2,500 – RM3,200', matchScore: 95, matchReason: 'Qualification, skills and location matched' },
        { id: 'cm-mv-2', title: 'Technical Support Officer', company: 'Telekom Malaysia (TM)', salary: 'RM2,800 – RM3,500', matchScore: 88, matchReason: 'Qualification and occupation matched' },
        { id: 'cm-mv-3', title: 'IT Helpdesk Executive', company: 'Grab Malaysia', salary: 'RM2,500 – RM3,000', matchScore: 82, matchReason: 'Skills and experience matched' },
      ],
    },
    {
      id: 'CM-2027-002',
      name: 'Jobseeker B (Sample)',
      occupation: 'Administration',
      desiredOccupation: 'Administrative Executive',
      state: 'Negeri Sembilan',
      eisInterviews: 7,
      defaultMonth: 6,
      defaultInterviews: 2,
      defaultSessions: 2,
      snapshot: { profilePct: 100, resumeUpdated: '19 Dec 2026', apps: 7, interviewActivity: 5, trainingViewed: 2, lastActive: '1 day ago' },
      matchedVacancies: [
        { id: 'cm-mv-4', title: 'Administrative Executive', company: 'CIMB Group', salary: 'RM2,400 – RM3,200', matchScore: 94, matchReason: 'Qualification, skills and location matched' },
        { id: 'cm-mv-5', title: 'HR & Office Coordinator', company: 'AirAsia', salary: 'RM2,600 – RM3,400', matchScore: 88, matchReason: 'Qualification and occupation matched' },
        { id: 'cm-mv-6', title: 'Operations Clerk', company: 'Pos Malaysia', salary: 'RM2,000 – RM2,600', matchScore: 84, matchReason: 'Skills and experience matched' },
      ],
    },
    {
      id: 'CM-2027-003',
      name: 'Jobseeker C (Sample)',
      occupation: 'Engineering',
      desiredOccupation: 'Electrical Maintenance Engineer',
      state: 'Negeri Sembilan',
      eisInterviews: 8,
      defaultMonth: 2,
      defaultInterviews: 0,
      defaultSessions: 1,
      snapshot: { profilePct: 90, resumeUpdated: '12 Jan 2027', apps: 4, interviewActivity: 2, trainingViewed: 6, lastActive: '6 days ago' },
      matchedVacancies: [
        { id: 'cm-mv-7', title: 'Electrical Maintenance Engineer', company: 'Tenaga Nasional (TNB)', salary: 'RM3,600 – RM4,800', matchScore: 95, matchReason: 'Qualification, skills and location matched' },
        { id: 'cm-mv-8', title: 'Process Engineer', company: 'PETRONAS', salary: 'RM3,400 – RM4,500', matchScore: 88, matchReason: 'Qualification and occupation matched' },
        { id: 'cm-mv-9', title: 'QA Engineer', company: 'Sime Darby', salary: 'RM3,200 – RM4,200', matchScore: 85, matchReason: 'Skills and experience matched' },
      ],
    },
  ];

  // Additional synthetic OB cases adapted from the web prototype. Map owners to mobile demo accounts.
  const obMonitoringMockReferrals = [
  {
    number: 8, taId: "u1", state: "Selangor", name: "Ahmad Hakimi (Sample)", receivedOn: "2026-12-01",
    occupation: "Information Technology", desiredOccupation: "IT Support Executive",
    month: 1, interviews: 0, sessions: 0, company: "Northline Systems", salary: "RM2,700 – RM3,400",
  },
  {
    number: 9, taId: "u1", state: "Selangor", name: "Mei Xin Lim (Sample)", receivedOn: "2026-12-04",
    occupation: "Logistics", desiredOccupation: "Inventory Coordinator",
    month: 1, interviews: 0, sessions: 1, company: "Meranti Logistics", salary: "RM2,500 – RM3,300",
  },
  {
    number: 10, taId: "u1", state: "Selangor", name: "Nur Aisyah (Sample)", receivedOn: "2026-11-01",
    occupation: "Administration", desiredOccupation: "Administrative Executive",
    month: 2, interviews: 1, sessions: 0, company: "Awan Office Services", salary: "RM2,400 – RM3,200",
  },
  {
    number: 11, taId: "u1", state: "Selangor", name: "Muhammad Amir (Sample)", receivedOn: "2026-10-01",
    occupation: "Manufacturing", desiredOccupation: "Maintenance Technician",
    month: 3, interviews: 1, sessions: 1, company: "Teras Precision", salary: "RM2,800 – RM3,600",
  },
  {
    number: 12, taId: "u1", state: "Selangor", name: "Kavitha Nair (Sample)", receivedOn: "2026-09-08",
    occupation: "Healthcare", desiredOccupation: "Medical Laboratory Technologist",
    month: 4, interviews: 2, sessions: 1, company: "Vista Diagnostics", salary: "RM3,000 – RM4,000",
  },
  {
    number: 13, taId: "u1", state: "Selangor", name: "Siti Farhana (Sample)", receivedOn: "2026-08-01",
    occupation: "Finance", desiredOccupation: "Accounts Executive",
    month: 5, interviews: 2, sessions: 1, company: "Bayu Shared Services", salary: "RM3,100 – RM4,200",
  },
  {
    number: 14, taId: "u1", state: "Selangor", name: "Harith Zain (Sample)", receivedOn: "2026-08-12",
    occupation: "Customer Service", desiredOccupation: "Customer Service Associate",
    month: 5, interviews: 1, sessions: 2, company: "Jalur Services", salary: "RM2,600 – RM3,400",
  },
  {
    number: 15, taId: "u1", state: "Selangor", name: "Daniel Lee (Sample)", receivedOn: "2026-07-01",
    occupation: "Information Technology", desiredOccupation: "Software Developer",
    month: 6, interviews: 2, sessions: 2, company: "Nadi Digital", salary: "RM3,800 – RM5,000",
  },
  {
    number: 16, taId: "u2", state: "Kuala Lumpur", name: "Nadia Rahman (Sample)", receivedOn: "2026-12-03",
    occupation: "Marketing", desiredOccupation: "Digital Marketing Executive",
    month: 2, interviews: 0, sessions: 0, company: "Sora Creative", salary: "RM3,000 – RM4,000",
  },
  {
    number: 17, taId: "u2", state: "Pulau Pinang", name: "Jason Tan (Sample)", receivedOn: "2026-09-10",
    occupation: "Electronics", desiredOccupation: "Quality Assurance Engineer",
    stage: "E1", month: 1, interviews: 1, sessions: 2, company: "Selat Microelectronics", salary: "RM3,600 – RM4,800",
  },
  {
    number: 18, taId: "u2", state: "Sarawak", name: "Melissa Ting (Sample)", receivedOn: "2026-07-06",
    occupation: "Hospitality", desiredOccupation: "Guest Services Executive",
    month: 3, interviews: 1, sessions: 2, company: "Kenyalang Hospitality", salary: "RM2,600 – RM3,500",
  },
  {
    number: 19, taId: "u4", state: "Johor", name: "Ravi Kumar (Sample)", receivedOn: "2026-11-09",
    occupation: "Construction", desiredOccupation: "Site Safety Assistant",
    month: 2, interviews: 0, sessions: 1, company: "Selatan BuildWorks", salary: "RM2,800 – RM3,600",
  },
  {
    number: 20, taId: "u4", state: "Johor", name: "Izzati Rosli (Sample)", receivedOn: "2026-08-06",
    occupation: "Logistics", desiredOccupation: "Transport Coordinator",
    stage: "E1", month: 2, interviews: 2, sessions: 2, company: "Sentosa Freight", salary: "RM2,900 – RM3,800",
  },
  {
    number: 21, taId: "u2", state: "Kuala Lumpur", name: "Jobseeker F (Sample)", receivedOn: "2026-12-01",
    occupation: "Customer Service", desiredOccupation: "Customer Service Executive",
    month: 6, interviews: 0, sessions: 0, company: "Meranti Services", salary: "RM2,500 – RM3,300",
  },
  {
    number: 22, taId: "u2", state: "Kuala Lumpur", name: "Jobseeker G (Sample)", receivedOn: "2026-08-10",
    occupation: "Sales", desiredOccupation: "Account Executive",
    stage: "E2", month: 2, interviews: 2, sessions: 1, company: "Jalur Commerce", salary: "RM3,000 – RM4,200",
  },
  {
    number: 23, taId: "u1", state: "Selangor", name: "Extension 1 Referral (Sample)", receivedOn: "2026-04-01",
    occupation: "Logistics", desiredOccupation: "Logistics Coordinator",
    stage: "E1", month: 1, interviews: 1, sessions: 2, company: "Meranti Logistics", salary: "RM2,500 – RM3,300",
  },
  {
    number: 24, taId: "u1", state: "Selangor", name: "Extension 2 Referral (Sample)", receivedOn: "2026-02-01",
    occupation: "Administration", desiredOccupation: "Office Coordinator",
    stage: "E2", month: 2, interviews: 2, sessions: 1, company: "Awan Office Services", salary: "RM2,400 – RM3,200",
  },
  {
    number: 25, taId: "u2", state: "Kuala Lumpur", name: "Farah Noor (Sample)", receivedOn: "2026-04-16",
    occupation: "Finance", desiredOccupation: "Accounts Assistant",
    stage: "E1", month: 2, interviews: 1, sessions: 1, company: "Bayu Shared Services", salary: "RM2,500 – RM3,200",
  },
  {
    number: 26, taId: "u2", state: "Pulau Pinang", name: "Irfan Lau (Sample)", receivedOn: "2026-03-15",
    occupation: "Electronics", desiredOccupation: "Test Technician",
    stage: "E1", month: 3, interviews: 2, sessions: 1, company: "Selat Microelectronics", salary: "RM2,800 – RM3,600",
  },
  {
    number: 27, taId: "u2", state: "Kuala Lumpur", name: "Saras Devi (Sample)", receivedOn: "2026-02-12",
    occupation: "Retail", desiredOccupation: "Store Supervisor",
    stage: "E2", month: 1, interviews: 0, sessions: 2, company: "Jalur Commerce", salary: "RM2,700 – RM3,500",
  },
  {
    number: 28, taId: "u2", state: "Sarawak", name: "Hana Liew (Sample)", receivedOn: "2026-01-10",
    occupation: "Hospitality", desiredOccupation: "Front Office Coordinator",
    stage: "E2", month: 3, interviews: 2, sessions: 2, company: "Kenyalang Hospitality", salary: "RM2,700 – RM3,500",
  },
  {
    number: 29, taId: "u1", state: "Selangor", name: "Hakim Rosli (Sample)", receivedOn: "2026-04-03",
    occupation: "Logistics", desiredOccupation: "Distribution Coordinator",
    stage: "E1", month: 2, interviews: 2, sessions: 1, company: "Meranti Logistics", salary: "RM2,700 – RM3,500",
  },
  {
    number: 30, taId: "u1", state: "Selangor", name: "Nurin Tan (Sample)", receivedOn: "2026-03-07",
    occupation: "Healthcare", desiredOccupation: "Clinic Administrator",
    stage: "E1", month: 3, interviews: 1, sessions: 2, company: "Vista Diagnostics", salary: "RM2,600 – RM3,300",
  },
  {
    number: 31, taId: "u1", state: "Selangor", name: "Alyssa Wong (Sample)", receivedOn: "2026-02-06",
    occupation: "Customer Service", desiredOccupation: "Client Support Executive",
    stage: "E2", month: 1, interviews: 1, sessions: 0, company: "Awan Office Services", salary: "RM2,600 – RM3,400",
  },
  {
    number: 32, taId: "u1", state: "Selangor", name: "Rajan Lim (Sample)", receivedOn: "2026-01-06",
    occupation: "Manufacturing", desiredOccupation: "Production Planner",
    stage: "E2", month: 3, interviews: 2, sessions: 2, company: "Teras Precision", salary: "RM3,000 – RM4,000",
  },
];
  const OB_MOBILE_OWNERS = { u1: 'aina', u2: 'faizal', u4: 'faizal' };
  let legacyCaseDay = 5;
  for (const item of CM_CASES) {
    item.owner = item.state === 'Selangor' ? 'aina' : 'faizal';
    item.receivedOn = item.receivedOn || `2026-11-${String(legacyCaseDay++).padStart(2,'0')}`;
  }
  CM_CASES.push(...obMonitoringMockReferrals.map((f) => ({
    id: 'CM-2027-' + String(f.number).padStart(3,'0'), name: f.name, state: f.state, owner: OB_MOBILE_OWNERS[f.taId],
    receivedOn: f.receivedOn, occupation: f.occupation, desiredOccupation: f.desiredOccupation, defaultStage: f.stage || 'IM',
    defaultMonth: f.month, defaultInterviews: f.interviews, defaultSessions: f.sessions,
    matchedVacancies: [{ id: 'ob-vac-' + f.number, title: f.desiredOccupation, company: f.company,
      salary: f.salary, matchScore: 85, matchReason: 'Sample occupation match' }],
  })));


  // ----- Talent Match Hub Sectors,Logos & Job Details -----
  const COMPANY_STYLES = {
    Maybank: { bg: '#ffc800', fg: '#111827', text: 'MB' },
    'PETRONAS Digital': { bg: '#00a19c', fg: '#ffffff', text: 'PD' },
    PETRONAS: { bg: '#00a19c', fg: '#ffffff', text: 'P' },
    'Grab Malaysia': { bg: '#00b14f', fg: '#ffffff', text: 'Grab' },
    'Telekom Malaysia (TM)': { bg: '#00529b', fg: '#ffffff', text: 'TM', accent: '#f37021' },
    'Tenaga Nasional (TNB)': { bg: '#1c4fa1', fg: '#ffffff', text: 'TNB', accent: '#e11d48' },
    'Sime Darby': { bg: '#c8102e', fg: '#ffffff', text: 'SD' },
    'CIMB Group': { bg: '#d71920', fg: '#ffffff', text: 'CIMB' },
    AirAsia: { bg: '#e60012', fg: '#ffffff', text: 'AA' },
    'Pos Malaysia': { bg: '#e31837', fg: '#ffffff', text: 'POS', accent: '#1d3557' },
    'KPJ Healthcare': { bg: '#007a87', fg: '#ffffff', text: 'KPJ' },
    'Sunway Medical Centre': { bg: '#0054a6', fg: '#ffffff', text: 'SMC', accent: '#f58220' },
    'IHH Healthcare': { bg: '#0b3d91', fg: '#ffffff', text: 'IHH', accent: '#00a896' },
  };

  const JOB_DETAILS = {
    'IT Support Executive': {
      applicants: 28, employmentType: 'Full-time', workMode: 'On-site',
      description: 'Provide day-to-day technical support for end-user workstations, enterprise applications, and office networks across branch operations.',
      responsibilities: [
        'Troubleshoot hardware, software, and network connectivity issues promptly.',
        'Log, track, and resolve support tickets within agreed service levels.',
        'Assist with onboarding workstation setup, access provisioning, and asset inventory.',
      ],
    },
    'Technical Support Officer': {
      applicants: 19, employmentType: 'Full-time', workMode: 'Hybrid',
      description: 'Support core IT infrastructure, escalate complex system incidents, and maintain high availability for internal and customer-facing services.',
      responsibilities: [
        'Monitor network and application alerts and perform L1/L2 diagnostics.',
        'Coordinate with engineering teams to resolve recurring technical faults.',
        'Prepare incident summaries and update standard operating procedures.',
      ],
    },
    'IT Helpdesk Executive': {
      applicants: 34, employmentType: 'Full-time', workMode: 'Hybrid',
      description: 'Act as the first point of contact for staff technical inquiries, delivering fast remote and desk-side troubleshooting.',
      responsibilities: [
        'Respond to service desk requests via portal, chat, and phone.',
        'Guide users through password resets, VPN configuration, and software installations.',
        'Maintain accurate knowledge base articles for common issues.',
      ],
    },
    'Software Developer': {
      applicants: 42, employmentType: 'Full-time', workMode: 'Hybrid',
      description: 'Design, build, and maintain modern web and backend applications supporting digital business initiatives.',
      responsibilities: [
        'Develop clean, maintainable features using TypeScript, React, and REST APIs.',
        'Collaborate with product managers, designers, and QA engineers in agile sprints.',
        'Participate in code reviews, automated testing, and production deployments.',
      ],
    },
    'Data Analyst': {
      applicants: 31, employmentType: 'Full-time', workMode: 'Hybrid',
      description: 'Transform operational and customer datasets into actionable dashboards and insights for leadership teams.',
      responsibilities: [
        'Query and validate large datasets using SQL and Python.',
        'Build recurring performance dashboards and ad-hoc business analyses.',
        'Present clear recommendations to commercial and operations stakeholders.',
      ],
    },
    'Electrical Maintenance Engineer': {
      applicants: 16, employmentType: 'Full-time', workMode: 'On-site',
      description: 'Oversee preventive and corrective maintenance of plant electrical systems, switchgear, and automated PLC equipment.',
      responsibilities: [
        'Plan and execute scheduled electrical inspections and preventive maintenance.',
        'Diagnose PLC and control-panel faults to minimise unplanned downtime.',
        'Ensure full compliance with Malaysian occupational safety and electrical standards.',
      ],
    },
    'Process Engineer': {
      applicants: 22, employmentType: 'Full-time', workMode: 'On-site',
      description: 'Optimise production workflows, improve yield, and implement lean manufacturing standards across plant lines.',
      responsibilities: [
        'Analyse cycle times, bottlenecks, and scrap rates to improve throughput.',
        'Lead continuous improvement initiatives and root-cause investigations.',
        'Document updated work instructions and train line technicians.',
      ],
    },
    'QA Engineer': {
      applicants: 18, employmentType: 'Full-time', workMode: 'On-site',
      description: 'Maintain product quality assurance standards through systematic inspection, testing, and supplier audits.',
      responsibilities: [
        'Conduct incoming, in-process, and final quality checks against specifications.',
        'Investigate non-conformance reports and verify corrective actions.',
        'Maintain ISO quality documentation and calibration records.',
      ],
    },
    'Administrative Executive': {
      applicants: 39, employmentType: 'Full-time', workMode: 'On-site',
      description: 'Coordinate daily office administration, vendor management, and executive documentation across departments.',
      responsibilities: [
        'Manage correspondence, meeting schedules, and official records.',
        'Coordinate procurement of office supplies and facility maintenance requests.',
        'Support departmental reporting and compliance filing.',
      ],
    },
    'HR & Office Coordinator': {
      applicants: 27, employmentType: 'Full-time', workMode: 'Hybrid',
      description: 'Support recruitment coordination, employee onboarding, and general office operations.',
      responsibilities: [
        'Schedule candidate interviews and maintain applicant tracking records.',
        'Prepare onboarding documentation and coordinate orientation sessions.',
        'Assist staff with leave, claims, and general HR inquiries.',
      ],
    },
    'Operations Clerk': {
      applicants: 24, employmentType: 'Full-time', workMode: 'On-site',
      description: 'Handle daily operational data entry, shipment documentation, and inventory coordination.',
      responsibilities: [
        'Verify delivery orders, manifests, and dispatch logs accurately.',
        'Update operational tracking spreadsheets and internal systems.',
        'Liaise with warehouse and transport teams to resolve discrepancies.',
      ],
    },
    'Staff Nurse': {
      applicants: 14, employmentType: 'Full-time', workMode: 'On-site',
      description: 'Deliver compassionate clinical nursing care, patient monitoring, and ward coordination in accordance with Ministry of Health standards.',
      responsibilities: [
        'Assess patient vital signs, administer prescribed medication, and update clinical charts.',
        'Assist specialists during procedures and coordinate discharge education.',
        'Uphold strict infection control and patient safety protocols.',
      ],
    },
    'Clinic Assistant': {
      applicants: 21, employmentType: 'Full-time', workMode: 'On-site',
      description: 'Support front-desk patient registration, appointment scheduling, and basic clinical preparation.',
      responsibilities: [
        'Register patients, verify medical records, and manage clinic queues.',
        'Prepare consultation rooms and assist doctors with basic clinical tasks.',
        'Handle billing, panel claims, and medication dispensing instructions.',
      ],
    },
    'Medical Lab Technologist': {
      applicants: 12, employmentType: 'Full-time', workMode: 'On-site',
      description: 'Perform clinical laboratory testing, specimen analysis, and quality control to support accurate diagnosis.',
      responsibilities: [
        'Process and analyse blood, tissue, and microbiology specimens accurately.',
        'Operate and calibrate automated diagnostic laboratory analysers.',
        'Verify test results and maintain strict laboratory safety standards.',
      ],
    },
  };

  const SECTORS = [
    {
      id: 'it', name: 'Information Technology', supply: 100, demand: 300, demandIndustry: 'ICT',
      insight: {
        analysis: 'Job demand exceeds available talent supply by 200 openings. The current talent pool is insufficient to meet the total vacancy demand.',
        actions: [
          'Prioritise matching the existing 100 IT talents with available vacancies.',
          'Identify additional talent acquisition requirements to address the remaining demand.',
        ],
      },
      talents: [
        {
          id: 't-ahmad', name: 'Ahmad', qualification: 'Diploma in IT', qualificationLevel: 'Diploma', occupation: 'IT Support',
          skills: ['IT Support', 'Networking', 'Helpdesk'], experience: 'Fresh Graduate', employmentStatus: 'Fresh Graduate', resume: 'Ahmad_Resume.pdf',
          matchedVacancies: [
            { id: 'mv-1', title: 'IT Support Executive', company: 'Maybank', salary: 'RM2,500 – RM3,200', matchScore: 95, matchReason: 'Qualification, skills and location matched' },
            { id: 'mv-2', title: 'Technical Support Officer', company: 'Telekom Malaysia (TM)', salary: 'RM2,800 – RM3,500', matchScore: 88, matchReason: 'Qualification and occupation matched' },
            { id: 'mv-3', title: 'IT Helpdesk Executive', company: 'Grab Malaysia', salary: 'RM2,500 – RM3,000', matchScore: 82, matchReason: 'Skills and experience matched' },
          ],
        },
        {
          id: 't-sarah', name: 'Sarah', qualification: 'Degree in Computer Science', qualificationLevel: 'Degree', occupation: 'Software Developer',
          skills: ['JavaScript', 'TypeScript', 'SQL'], experience: '2 years experience', employmentStatus: 'Employed (Seeking)', resume: 'Sarah_CV.pdf',
          matchedVacancies: [
            { id: 'mv-4', title: 'Software Developer', company: 'PETRONAS Digital', salary: 'RM3,500 – RM5,000', matchScore: 96, matchReason: 'Qualification, skills and location matched' },
            { id: 'mv-5', title: 'Data Analyst', company: 'Grab Malaysia', salary: 'RM3,000 – RM4,500', matchScore: 89, matchReason: 'Qualification and analytical skills matched' },
            { id: 'mv-6', title: 'Technical Support Officer', company: 'Telekom Malaysia (TM)', salary: 'RM2,800 – RM3,500', matchScore: 84, matchReason: 'Qualification and occupation matched' },
          ],
        },
        {
          id: 't-kumar', name: 'Kumar', qualification: 'Degree in Information Technology', qualificationLevel: 'Degree', occupation: 'Data Analyst',
          skills: ['SQL', 'Python', 'Data Reporting'], experience: '1 year experience', employmentStatus: 'Unemployed', resume: 'Kumar_Resume.pdf',
          matchedVacancies: [
            { id: 'mv-7', title: 'Data Analyst', company: 'Grab Malaysia', salary: 'RM3,000 – RM4,500', matchScore: 94, matchReason: 'Qualification, skills and location matched' },
            { id: 'mv-8', title: 'IT Support Executive', company: 'Maybank', salary: 'RM2,500 – RM3,200', matchScore: 86, matchReason: 'Qualification and occupation matched' },
            { id: 'mv-9', title: 'Software Developer', company: 'PETRONAS Digital', salary: 'RM3,500 – RM5,000', matchScore: 81, matchReason: 'Skills and experience matched' },
          ],
        },
        {
          id: 't-aisyah', name: 'Aisyah', qualification: 'Diploma in IT', qualificationLevel: 'Diploma', occupation: 'Helpdesk Technician',
          skills: ['Helpdesk', 'IT Support'], experience: 'Fresh Graduate', employmentStatus: 'Fresh Graduate',
          matchedVacancies: [
            { id: 'mv-10', title: 'IT Helpdesk Executive', company: 'Grab Malaysia', salary: 'RM2,500 – RM3,000', matchScore: 93, matchReason: 'Qualification, skills and location matched' },
            { id: 'mv-11', title: 'IT Support Executive', company: 'Maybank', salary: 'RM2,500 – RM3,200', matchScore: 85, matchReason: 'Skills and experience matched' },
          ],
        },
      ],
      vacancies: [
        {
          id: 'v-it-1', title: 'IT Support Executive', employer: 'Maybank', salary: 'RM2,500 – RM3,200', openings: 50,
          matches: [
            { id: 't-ahmad', name: 'Ahmad', qualification: 'Diploma in IT', occupation: 'IT Support', fit: 'Meets requirements' },
            { id: 't-sarah', name: 'Sarah', qualification: 'Degree in Computer Science', occupation: 'Software Developer', fit: 'Meets requirements' },
            { id: 't-kumar', name: 'Kumar', qualification: 'Degree in IT', occupation: 'Data Analyst', fit: 'Meets requirements' },
            { id: 't-aisyah', name: 'Aisyah', qualification: 'Diploma in IT', occupation: 'Helpdesk Technician', fit: 'Partial skill match' },
          ],
        },
        {
          id: 'v-it-2', title: 'Software Developer', employer: 'PETRONAS Digital', salary: 'RM3,500 – RM5,000', openings: 100,
          matches: [
            { id: 't-sarah', name: 'Sarah', qualification: 'Degree in Computer Science', occupation: 'Software Developer', fit: 'Meets requirements' },
            { id: 't-kumar', name: 'Kumar', qualification: 'Degree in IT', occupation: 'Data Analyst', fit: 'Meets requirements' },
            { id: 't-ahmad', name: 'Ahmad', qualification: 'Diploma in IT', occupation: 'IT Support', fit: 'Partial skill match' },
          ],
        },
        {
          id: 'v-it-3', title: 'Data Analyst', employer: 'Grab Malaysia', salary: 'RM3,000 – RM4,500', openings: 80,
          matches: [
            { id: 't-kumar', name: 'Kumar', qualification: 'Degree in IT', occupation: 'Data Analyst', fit: 'Meets requirements' },
            { id: 't-sarah', name: 'Sarah', qualification: 'Degree in Computer Science', occupation: 'Software Developer', fit: 'Meets requirements' },
            { id: 't-aisyah', name: 'Aisyah', qualification: 'Diploma in IT', occupation: 'Helpdesk Technician', fit: 'Partial skill match' },
          ],
        },
        {
          id: 'v-it-4', title: 'Technical Support Officer', employer: 'Telekom Malaysia (TM)', salary: 'RM2,800 – RM3,500', openings: 70,
          matches: [
            { id: 't-ahmad', name: 'Ahmad', qualification: 'Diploma in IT', occupation: 'IT Support', fit: 'Meets requirements' },
            { id: 't-aisyah', name: 'Aisyah', qualification: 'Diploma in IT', occupation: 'Helpdesk Technician', fit: 'Meets requirements' },
            { id: 't-kumar', name: 'Kumar', qualification: 'Degree in IT', occupation: 'Data Analyst', fit: 'Partial skill match' },
          ],
        },
      ],
    },
    {
      id: 'eng', name: 'Engineering', supply: 200, demand: 150, demandIndustry: 'Manufacturing',
      insight: {
        analysis: 'Available talent supply exceeds current job demand by 50 talents. The talent pool is sufficient to cover active vacancies.',
        actions: [
          'Prioritise matching the 200 engineering talents with the 150 open vacancies.',
          'Engage regional manufacturing employers to source additional roles for surplus talents.',
        ],
      },
      talents: [
        {
          id: 't-hafiz', name: 'Hafiz', qualification: 'Degree in Electrical Engineering', qualificationLevel: 'Degree', occupation: 'Electrical Engineer',
          skills: ['PLC', 'Electrical Maintenance', 'AutoCAD'], experience: '2 years experience', employmentStatus: 'Employed (Seeking)', resume: 'Hafiz_Resume.pdf',
          matchedVacancies: [
            { id: 'mv-e1', title: 'Electrical Maintenance Engineer', company: 'Tenaga Nasional (TNB)', salary: 'RM3,600 – RM4,800', matchScore: 95, matchReason: 'Qualification, skills and location matched' },
            { id: 'mv-e2', title: 'Process Engineer', company: 'PETRONAS', salary: 'RM3,400 – RM4,500', matchScore: 88, matchReason: 'Qualification and occupation matched' },
          ],
        },
        {
          id: 't-meiling', name: 'Mei Ling', qualification: 'Degree in Mechanical Engineering', qualificationLevel: 'Degree', occupation: 'Process Engineer',
          skills: ['Lean Manufacturing', 'AutoCAD', 'QA Inspection'], experience: '1 year experience', employmentStatus: 'Unemployed', resume: 'MeiLing_CV.pdf',
          matchedVacancies: [
            { id: 'mv-e3', title: 'Process Engineer', company: 'PETRONAS', salary: 'RM3,400 – RM4,500', matchScore: 94, matchReason: 'Qualification, skills and location matched' },
            { id: 'mv-e4', title: 'QA Engineer', company: 'Sime Darby', salary: 'RM3,200 – RM4,200', matchScore: 85, matchReason: 'Skills and experience matched' },
          ],
        },
        {
          id: 't-rajesh', name: 'Rajesh', qualification: 'Diploma in Mechatronics', qualificationLevel: 'Diploma', occupation: 'Maintenance Technician',
          skills: ['PLC', 'Electrical Maintenance'], experience: 'Fresh Graduate', employmentStatus: 'Fresh Graduate',
          matchedVacancies: [
            { id: 'mv-e5', title: 'Electrical Maintenance Engineer', company: 'Tenaga Nasional (TNB)', salary: 'RM3,600 – RM4,800', matchScore: 87, matchReason: 'Skills and location matched' },
          ],
        },
      ],
      vacancies: [
        {
          id: 'v-eng-1', title: 'Process Engineer', employer: 'PETRONAS', salary: 'RM3,400 – RM4,500', openings: 60,
          matches: [
            { id: 't-meiling', name: 'Mei Ling', qualification: 'Degree in Mechanical Engineering', occupation: 'Process Engineer', fit: 'Meets requirements' },
            { id: 't-hafiz', name: 'Hafiz', qualification: 'Degree in Electrical Engineering', occupation: 'Electrical Engineer', fit: 'Meets requirements' },
            { id: 't-rajesh', name: 'Rajesh', qualification: 'Diploma in Mechatronics', occupation: 'Maintenance Technician', fit: 'Partial skill match' },
          ],
        },
        {
          id: 'v-eng-2', title: 'Electrical Maintenance Engineer', employer: 'Tenaga Nasional (TNB)', salary: 'RM3,600 – RM4,800', openings: 50,
          matches: [
            { id: 't-hafiz', name: 'Hafiz', qualification: 'Degree in Electrical Engineering', occupation: 'Electrical Engineer', fit: 'Meets requirements' },
            { id: 't-rajesh', name: 'Rajesh', qualification: 'Diploma in Mechatronics', occupation: 'Maintenance Technician', fit: 'Meets requirements' },
          ],
        },
        {
          id: 'v-eng-3', title: 'QA Engineer', employer: 'Sime Darby', salary: 'RM3,200 – RM4,200', openings: 40,
          matches: [
            { id: 't-meiling', name: 'Mei Ling', qualification: 'Degree in Mechanical Engineering', occupation: 'Process Engineer', fit: 'Meets requirements' },
            { id: 't-hafiz', name: 'Hafiz', qualification: 'Degree in Electrical Engineering', occupation: 'Electrical Engineer', fit: 'Partial skill match' },
          ],
        },
      ],
    },
    {
      id: 'admin', name: 'Administration', supply: 300, demand: 100, demandIndustry: 'Business Services',
      insight: {
        analysis: 'Available talent supply exceeds current job demand by 200 talents. The talent pool is sufficient to cover active vacancies.',
        actions: [
          'Prioritise matching shortlisted administration talents with the 100 active vacancies.',
          'Cross-match surplus administrative talents to adjacent operations and support roles.',
        ],
      },
      talents: [
        {
          id: 't-izzah', name: 'Nurul Izzah', qualification: 'Degree in Business Administration', qualificationLevel: 'Degree', occupation: 'Administrative Executive',
          skills: ['Office Administration', 'Document Control', 'Scheduling'], experience: '1 year experience', employmentStatus: 'Unemployed', resume: 'NurulIzzah_Resume.pdf',
          matchedVacancies: [
            { id: 'mv-a1', title: 'Administrative Executive', company: 'CIMB Group', salary: 'RM2,400 – RM3,200', matchScore: 94, matchReason: 'Qualification, skills and location matched' },
            { id: 'mv-a2', title: 'HR & Office Coordinator', company: 'AirAsia', salary: 'RM2,600 – RM3,400', matchScore: 88, matchReason: 'Qualification and occupation matched' },
          ],
        },
        {
          id: 't-daniel', name: 'Daniel Tan', qualification: 'Diploma in Office Management', qualificationLevel: 'Diploma', occupation: 'Operations Clerk',
          skills: ['Office Administration', 'Data Entry'], experience: 'Fresh Graduate', employmentStatus: 'Fresh Graduate',
          matchedVacancies: [
            { id: 'mv-a3', title: 'Operations Clerk', company: 'Pos Malaysia', salary: 'RM2,000 – RM2,600', matchScore: 92, matchReason: 'Qualification, skills and location matched' },
            { id: 'mv-a4', title: 'Administrative Executive', company: 'CIMB Group', salary: 'RM2,400 – RM3,200', matchScore: 84, matchReason: 'Skills and experience matched' },
          ],
        },
      ],
      vacancies: [
        {
          id: 'v-adm-1', title: 'Administrative Executive', employer: 'CIMB Group', salary: 'RM2,400 – RM3,200', openings: 45,
          matches: [
            { id: 't-izzah', name: 'Nurul Izzah', qualification: 'Degree in Business Administration', occupation: 'Administrative Executive', fit: 'Meets requirements' },
            { id: 't-daniel', name: 'Daniel Tan', qualification: 'Diploma in Office Management', occupation: 'Operations Clerk', fit: 'Partial skill match' },
          ],
        },
        {
          id: 'v-adm-2', title: 'HR & Office Coordinator', employer: 'AirAsia', salary: 'RM2,600 – RM3,400', openings: 30,
          matches: [
            { id: 't-izzah', name: 'Nurul Izzah', qualification: 'Degree in Business Administration', occupation: 'Administrative Executive', fit: 'Meets requirements' },
          ],
        },
        {
          id: 'v-adm-3', title: 'Operations Clerk', employer: 'Pos Malaysia', salary: 'RM2,000 – RM2,600', openings: 25,
          matches: [
            { id: 't-daniel', name: 'Daniel Tan', qualification: 'Diploma in Office Management', occupation: 'Operations Clerk', fit: 'Meets requirements' },
            { id: 't-izzah', name: 'Nurul Izzah', qualification: 'Degree in Business Administration', occupation: 'Administrative Executive', fit: 'Meets requirements' },
          ],
        },
      ],
    },
    {
      id: 'health', name: 'Healthcare', supply: 50, demand: 180, demandIndustry: 'Business Services',
      insight: {
        analysis: 'Job demand exceeds available talent supply by 130 openings. The current talent pool is insufficient to meet the total vacancy demand.',
        actions: [
          'Prioritise matching the existing 50 healthcare talents with urgent clinical vacancies.',
          'Identify additional talent acquisition requirements to address the remaining demand.',
        ],
      },
      talents: [
        {
          id: 't-aminah', name: 'Siti Aminah', qualification: 'Diploma in Nursing', qualificationLevel: 'Diploma', occupation: 'Staff Nurse',
          skills: ['Patient Care', 'Clinical Triage', 'Ward Support'], experience: '2 years experience', employmentStatus: 'Employed (Seeking)', resume: 'SitiAminah_CV.pdf',
          matchedVacancies: [
            { id: 'mv-h1', title: 'Staff Nurse', company: 'KPJ Healthcare', salary: 'RM3,000 – RM4,200', matchScore: 96, matchReason: 'Qualification, skills and location matched' },
            { id: 'mv-h2', title: 'Clinic Assistant', company: 'IHH Healthcare', salary: 'RM2,200 – RM2,800', matchScore: 86, matchReason: 'Skills and experience matched' },
          ],
        },
        {
          id: 't-kavitha', name: 'Kavitha', qualification: 'Degree in Biomedical Science', qualificationLevel: 'Degree', occupation: 'Medical Lab Technologist',
          skills: ['Diagnostics', 'Lab Analysis'], experience: 'Fresh Graduate', employmentStatus: 'Fresh Graduate', resume: 'Kavitha_Resume.pdf',
          matchedVacancies: [
            { id: 'mv-h3', title: 'Medical Lab Technologist', company: 'Sunway Medical Centre', salary: 'RM2,800 – RM3,800', matchScore: 95, matchReason: 'Qualification, skills and location matched' },
          ],
        },
      ],
      vacancies: [
        {
          id: 'v-hlt-1', title: 'Staff Nurse', employer: 'KPJ Healthcare', salary: 'RM3,000 – RM4,200', openings: 90,
          matches: [
            { id: 't-aminah', name: 'Siti Aminah', qualification: 'Diploma in Nursing', occupation: 'Staff Nurse', fit: 'Meets requirements' },
            { id: 't-kavitha', name: 'Kavitha', qualification: 'Degree in Biomedical Science', occupation: 'Medical Lab Technologist', fit: 'Partial skill match' },
          ],
        },
        {
          id: 'v-hlt-2', title: 'Medical Lab Technologist', employer: 'Sunway Medical Centre', salary: 'RM2,800 – RM3,800', openings: 50,
          matches: [
            { id: 't-kavitha', name: 'Kavitha', qualification: 'Degree in Biomedical Science', occupation: 'Medical Lab Technologist', fit: 'Meets requirements' },
          ],
        },
        {
          id: 'v-hlt-3', title: 'Clinic Assistant', employer: 'IHH Healthcare', salary: 'RM2,200 – RM2,800', openings: 40,
          matches: [
            { id: 't-aminah', name: 'Siti Aminah', qualification: 'Diploma in Nursing', occupation: 'Staff Nurse', fit: 'Meets requirements' },
            { id: 't-kavitha', name: 'Kavitha', qualification: 'Degree in Biomedical Science', occupation: 'Medical Lab Technologist', fit: 'Partial skill match' },
          ],
        },
      ],
    },
  ];

  // ----- Talent Reports -----
  const TALENT_REPORTS = [
    {
      id: 'engagement',
      title: 'Engagement Programme Performance',
      totalProgrammes: 12,
      totalRegistrations: 486,
      byState: [
        { label: 'Selangor', value: 5 },
        { label: 'Johor', value: 3 },
        { label: 'Perak', value: 2 },
        { label: 'Pahang', value: 2 },
      ],
      byPartner: [
        { label: 'Education', value: 5 },
        { label: 'Industry', value: 4 },
        { label: 'Community', value: 3 },
      ],
      byAudience: [
        { label: 'Jobseekers', value: 7 },
        { label: 'Students', value: 3 },
        { label: 'OKU', value: 2 },
      ],
      programmes: [
        { name: 'Career Readiness Drive', registrations: 132 },
        { name: 'Campus Career Connect', registrations: 108 },
        { name: 'Industry Open Day', registrations: 96 },
        { name: 'Community Job Outreach', registrations: 150 },
      ],
    },
    {
      id: 'events',
      title: 'Career Event & Outreach Summary',
      totalProgrammes: 8,
      totalRegistrations: 340,
      byState: [
        { label: 'Selangor', value: 3 },
        { label: 'Kuala Lumpur', value: 2 },
        { label: 'Penang', value: 2 },
        { label: 'Johor', value: 1 },
      ],
      byPartner: [
        { label: 'Industry', value: 4 },
        { label: 'Education', value: 3 },
        { label: 'Community', value: 1 },
      ],
      byAudience: [
        { label: 'Jobseekers', value: 5 },
        { label: 'Students', value: 2 },
        { label: 'OKU', value: 1 },
      ],
      programmes: [
        { name: 'Graduate IT Hiring Fair', registrations: 115 },
        { name: 'Engineering Career Connect', registrations: 92 },
        { name: 'Jobs & Skills Expo', registrations: 78 },
        { name: 'Career Discovery Day', registrations: 55 },
      ],
    },
  ];

  // ----- Counselling Reports (excluding Assessment & Eligibility) -----
  const COUNSELLING_PERIODS = [
    {
      id: '2026-11',
      label: '01/11/2026 – 30/11/2026',
      bookingRequests: 1750, bookingTrend: '+10% vs previous period',
      accepted: 1520, unableToAccept: 230, avgResponseHrs: '2.5 hrs',
      attended: 1620, attendedTrend: '+9% vs previous period',
      attendanceSlices: { attended: 87, noNotice: 7, earlierNotice: 6 },
      cancellations: 120, closedAtLimit: 12,
      totalSessions: 2120, sessionsTrend: '+11% vs previous period',
      onlinePct: 70, followUps: 540,
      overallRating: '4.6', ratingTrend: '+0.1 vs previous period',
      counsellorRatings: [
        { name: 'Nur Aisyah', score: 4.8 },
        { name: 'Ahmad Faiz', score: 4.7 },
        { name: 'Siti Rahman', score: 4.5 },
        { name: 'Tan Mei Ling', score: 4.4 },
      ],
    },
    {
      id: '2026-10',
      label: '01/10/2026 – 31/10/2026',
      bookingRequests: 1590, bookingTrend: '+6% vs previous period',
      accepted: 1367, unableToAccept: 223, avgResponseHrs: '2.7 hrs',
      attended: 1486, attendedTrend: '+5% vs previous period',
      attendanceSlices: { attended: 85, noNotice: 8, earlierNotice: 7 },
      cancellations: 134, closedAtLimit: 14,
      totalSessions: 1910, sessionsTrend: '+7% vs previous period',
      onlinePct: 68, followUps: 495,
      overallRating: '4.5', ratingTrend: '+0.1 vs previous period',
      counsellorRatings: [
        { name: 'Nur Aisyah', score: 4.7 },
        { name: 'Ahmad Faiz', score: 4.6 },
        { name: 'Siti Rahman', score: 4.5 },
        { name: 'Tan Mei Ling', score: 4.3 },
      ],
    },
    {
      id: '2026-09',
      label: '01/09/2026 – 30/09/2026',
      bookingRequests: 1500, bookingTrend: '+4% vs previous period',
      accepted: 1290, unableToAccept: 210, avgResponseHrs: '2.9 hrs',
      attended: 1415, attendedTrend: '+4% vs previous period',
      attendanceSlices: { attended: 84, noNotice: 9, earlierNotice: 7 },
      cancellations: 142, closedAtLimit: 15,
      totalSessions: 1785, sessionsTrend: '+5% vs previous period',
      onlinePct: 66, followUps: 460,
      overallRating: '4.4', ratingTrend: '+0.2 vs previous period',
      counsellorRatings: [
        { name: 'Nur Aisyah', score: 4.6 },
        { name: 'Ahmad Faiz', score: 4.5 },
        { name: 'Siti Rahman', score: 4.4 },
        { name: 'Tan Mei Ling', score: 4.2 },
      ],
    },
  ];

  const COUNSELLING_STATE_WEIGHTS = {
    Selangor: 0.34, 'Kuala Lumpur': 0.22, Johor: 0.16, 'Pulau Pinang': 0.11, Perak: 0.07, Sabah: 0.05, Sarawak: 0.05,
  };

  // ----- Malaysian Public Holidays (Selangor 2026–2027) -----
  const HOLIDAYS = {
    Selangor: [
      { date: '2026-01-01', name: "New Year's Day" },
      { date: '2026-02-01', name: 'Thaipusam' },
      { date: '2026-02-17', name: 'Chinese New Year' },
      { date: '2026-02-18', name: 'Chinese New Year (second day)' },
      { date: '2026-03-07', name: 'Nuzul Al-Quran' },
      { date: '2026-03-21', name: 'Hari Raya Aidilfitri' },
      { date: '2026-03-22', name: 'Hari Raya Aidilfitri (second day)' },
      { date: '2026-05-01', name: 'Labour Day' },
      { date: '2026-05-27', name: 'Hari Raya Aidiladha' },
      { date: '2026-05-31', name: 'Wesak Day' },
      { date: '2026-06-01', name: "Yang di-Pertuan Agong's Official Birthday" },
      { date: '2026-06-17', name: 'Awal Muharram' },
      { date: '2026-08-25', name: "Prophet Muhammad's Birthday (Maulidur Rasul)" },
      { date: '2026-08-31', name: 'National Day' },
      { date: '2026-09-16', name: 'Malaysia Day' },
      { date: '2026-11-08', name: 'Deepavali' },
      { date: '2026-12-11', name: "Sultan of Selangor's Birthday" },
      { date: '2026-12-25', name: 'Christmas Day' },
      { date: '2027-01-01', name: "New Year's Day" },
      { date: '2027-01-22', name: 'Thaipusam' },
      { date: '2027-02-06', name: 'Chinese New Year' },
      { date: '2027-02-07', name: 'Chinese New Year (second day)' },
      { date: '2027-02-24', name: 'Nuzul Al-Quran' },
      { date: '2027-03-10', name: 'Hari Raya Aidilfitri' },
      { date: '2027-03-11', name: 'Hari Raya Aidilfitri (second day)' },
      { date: '2027-05-01', name: 'Labour Day' },
      { date: '2027-05-17', name: 'Hari Raya Aidiladha' },
      { date: '2027-05-20', name: 'Wesak Day' },
      { date: '2027-06-06', name: 'Awal Muharram' },
      { date: '2027-06-07', name: "Yang di-Pertuan Agong's Official Birthday" },
      { date: '2027-08-15', name: "Prophet Muhammad's Birthday (Maulidur Rasul)" },
      { date: '2027-08-31', name: 'National Day' },
      { date: '2027-09-16', name: 'Malaysia Day' },
      { date: '2027-10-28', name: 'Deepavali' },
      { date: '2027-12-11', name: "Sultan of Selangor's Birthday" },
      { date: '2027-12-25', name: 'Christmas Day' },
    ],
  };

  const pad = (n) => String(n).padStart(2, '0');
  /** A date relative to today, so upcoming appointments always fall in the next few days. */
  function rel(days, time) {
    const t = new Date(); t.setDate(t.getDate() + days);
    return `${t.getFullYear()}-${pad(t.getMonth() + 1)}-${pad(t.getDate())}T${time}`;
  }
  function relDay(days) { return rel(days, '00:00').slice(0, 10); }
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
      { id: 'ENG-2026-00007', name: 'Final-year career talk', org: 'Universiti Teknologi MARA, Shah Alam', partnerCategory: 'University / IPT', audience: 'Student', demandIndustry: 'ICT', remarks: 'Final-year ICT and computing students career readiness and MFJ 2.0 onboarding.', date: relDay(6), state: 'Selangor', ta: 'aina', status: 'Active', scans: 0, registered: 0 },
      { id: 'ENG-2026-00004', name: 'Engineering society meet-up', org: 'Institution of Engineers Malaysia (Selangor branch)', partnerCategory: 'Professional Body / Association', audience: 'Both', demandIndustry: 'Manufacturing', remarks: 'Outreach to graduate and practising engineers in Selangor.', date: relDay(2), state: 'Selangor', ta: 'aina', status: 'Cancelled', scans: 0, registered: 0 },
      { id: 'ENG-2026-00005', name: 'Industry visit – logistics', org: 'Kolej Komuniti Klang', partnerCategory: 'TVET Institution', audience: 'Student', demandIndustry: 'Logistics', remarks: 'Targeted talent sourcing for Selangor port and warehouse operations.', date: relDay(-15), state: 'Selangor', ta: 'aina', status: 'Active', scans: 18, registered: 6 },
      { id: 'ENG-2026-00003', name: 'Graduate outreach', org: 'Universiti Malaysia Sabah', partnerCategory: 'University / IPT', audience: 'Jobseeker', demandIndustry: 'Business Services', remarks: 'Graduating cohort onboarding and profile completion drive.', date: relDay(-19), state: 'Sabah', ta: 'faizal', status: 'Active', scans: 35, registered: 11 },
    ];

    const events = [
      { id: 'EV-2026-00030', name: 'MYFutureJobs Career Fair – Shah Alam', date: relDay(10), state: 'Selangor', venue: 'Dewan Besar, PERKESO Shah Alam', by: 'Aina binti Kassim', createdAt: rel(-3, '10:00') },
      { id: 'EV-2026-00028', name: 'Digital Careers Day – Petaling Jaya', date: relDay(4), state: 'Selangor', venue: 'PJ Civic Centre', by: 'Rohana binti Ismail', createdAt: rel(-5, '14:20') },
    ];

    const cmState = {};
    CM_CASES.forEach((c) => {
      cmState[c.id] = {
        stage: c.defaultStage || 'IM',
        recommended: [],
        month: c.defaultMonth,
        interviews: c.defaultInterviews,
        sessions: c.defaultSessions,
        assessment: '',
        recommendation: '',
        justification: '',
      };
    });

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

    return {
      talent, uploads, engagements, invitations: [], events, cmState,
      requests, cases, slots, caseload, alerts, ecp: [],
      settings: { notifications: true },
      next: { eng: 9, inv: 9, cc: 24, ev: 31 },
    };
  }

  window.MFJ_DATA = {
    USERS, ALL_STATES, TAS, COUNSELLORS, RULES, JOBSEEKER_ICS,
    PARTNER_CATEGORIES, AUDIENCE_OPTIONS, AI_INDUSTRY_DEMAND,
    REFERRAL_RECORDS, CM_CASES, COMPANY_STYLES, JOB_DETAILS, SECTORS,
    TALENT_REPORTS, COUNSELLING_PERIODS, COUNSELLING_STATE_WEIGHTS, HOLIDAYS,
    seed, rel, relDay,
  };
})();
