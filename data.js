/* ClubHQ reference data and sample-data generator. All people, events, amounts and bank details here are fictional sample data. */
(function () {
  const BODIES = [
    ['arthniti', 'Arthniti', 'club', 'Economics and public policy', 200000],
    ['anasys', 'Anasys', 'club', 'Analytics', 250000],
    ['consult', 'Consulting Club', 'club', 'Consulting', 300000],
    ['eco', 'ECO Club', 'club', '', 120000],
    ['fin', 'Finance Club', 'club', 'Finance', 300000],
    ['hridhaan', 'Hridhaan Club', 'club', '', 120000],
    ['igniters', 'Igniters Club', 'club', '', 120000],
    ['jeev', 'JeevAshray Club', 'club', 'Animal welfare', 150000],
    ['mantra', 'Mantra', 'club', 'Marketing', 300000],
    ['ops', 'Operations Club', 'club', 'Operations', 250000],
    ['pixel', 'Pixel Club', 'club', '', 100000],
    ['prodx', 'ProdX Club', 'club', 'Product management', 250000],
    ['samvaad', 'Samvaad Club', 'club', '', 120000],
    ['sports', 'Sports Club', 'club', 'Sports and fitness', 400000],
    ['social', 'Social Impact Club', 'club', 'Social impact', 150000],
    ['acad', 'Academic Committee', 'committee', '', 100000],
    ['admission', 'Admission Committee', 'committee', '', 80000],
    ['alumni', 'Alumni Committee', 'committee', 'Alumni relations', 250000],
    ['hmc', 'Hostel & Mess Committee', 'committee', '', 100000],
    ['itc', 'IT Committee', 'committee', '', 100000],
    ['irc', 'IR Committee', 'committee', 'International relations', 150000],
    ['placecom', 'Placement Committee', 'committee', '', 200000],
    ['mpr', 'Media & PR Committee', 'committee', '', 150000],
    ['rang', 'RANG', 'committee', 'Cultural committee', 600000],
    ['sac', "Students' Affairs Committee", 'committee', '', 1200000],
    ['saksham', 'Saksham Students Committee', 'committee', '', 150000],
    ['bsi', 'Biodiversity & Sustainability Initiative', 'committee', 'Sustainability', 120000],
    ['ecell', 'Entrepreneurship Cell', 'committee', 'Entrepreneurship', 450000],
  ].map(([id, name, kind, tag, alloc], i) => ({ id, name, kind, tag, alloc, hue: (i * 47) % 360 }));

  const ROOMS = [];
  for (let i = 1; i <= 5; i++) ROOMS.push({ id: 'CR-10' + i, name: 'CR-10' + i, bldg: 'Gyanshila', cap: 70, kind: 'classroom', note: 'PGP1 section ' + 'ABCDE'[i - 1] });
  for (let i = 1; i <= 5; i++) ROOMS.push({ id: 'CR-20' + i, name: 'CR-20' + i, bldg: 'Gyanshila', cap: 70, kind: 'classroom', note: 'PGP2 section ' + 'ABCDE'[i - 1] });
  for (let i = 1; i <= 6; i++) ROOMS.push({ id: 'GD-' + i, name: 'GD room ' + i, bldg: 'Conference rooms', cap: 15, kind: 'gd', note: 'GD / case discussion' });
  ROOMS.push({ id: 'MDC-HALL', name: 'MDC hall', bldg: 'MDC', cap: 150, kind: 'hall', note: 'Management Development Centre' });
  ROOMS.push({ id: 'MADAI', name: 'Madai auditorium', bldg: 'Madai', cap: 500, kind: 'auditorium', note: 'Auditorium' });
  ROOMS.push({ id: 'CAFE', name: 'Cafeteria', bldg: 'Cafeteria', cap: 40, kind: 'informal', note: 'Informal meetings / backup' });

  const STAGES = ['Results announced', 'Consent & bank details', 'Post-event report submitted', 'SAC verified', 'SA Office verified', 'Chairperson approved', 'Transfer processed', 'Money credited'];
  const SLA = [0, 2, 2, 2, 2, 2, 3, 1];
  const ROUND_TYPES = ['Application / CV', 'Task / case', 'Group discussion', 'Personal interview'];
  const EVENT_TYPES = ['Competition', 'Workshop', 'Guest lecture', 'Induction drive', 'Flagship', 'Cultural', 'Social', 'Other'];

  async function sha256(str) {
    try {
      if (crypto && crypto.subtle) {
        const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
        return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
      }
    } catch (e) { }
    let out = '';
    for (let k = 0; k < 8; k++) {
      let h = 2166136261 ^ k;
      for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
      out += (h >>> 0).toString(16).padStart(8, '0');
    }
    return out;
  }
  const GENESIS = '0'.repeat(64);
  const payload = (prizeId, e, amount) => JSON.stringify([prizeId, e.stage, e.at, e.by, e.note || '', e.stage === 1 ? amount : null]);
  async function chainEntry(prize, chain, stage, by, at, note) {
    const prev = chain.length ? chain[chain.length - 1].hash : GENESIS;
    const e = { stage, at, by, note: note || '', prev };
    e.hash = await sha256(prev + payload(prize.id, e, prize.amount));
    return e;
  }
  async function verifyChain(prize, chain) {
    let prev = GENESIS;
    for (let i = 0; i < chain.length; i++) {
      const e = chain[i];
      if (e.prev !== prev) return { ok: false, at: i };
      const h = await sha256(prev + payload(prize.id, e, prize.amount));
      if (h !== e.hash) return { ok: false, at: i };
      prev = h;
    }
    return { ok: true, at: -1 };
  }

  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const pd = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
  const fd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return fd(d); };
  const ts = (s, hh) => { const d = pd(s); d.setHours(hh || 12, 0, 0, 0); return d.getTime(); };

  async function build() {
    const r = rng(20261205);
    const pick = a => a[Math.floor(r() * a.length)];
    const FIRST = ['Aarav', 'Ananya', 'Ishaan', 'Diya', 'Rohan', 'Meera', 'Kabir', 'Saanvi', 'Arjun', 'Tanvi', 'Vivaan', 'Riya', 'Aditya', 'Nisha', 'Karan', 'Pooja', 'Siddharth', 'Aditi', 'Nikhil', 'Sneha', 'Yash', 'Shreya', 'Rahul', 'Ira', 'Dev', 'Kritika', 'Harsh', 'Mahima', 'Varun', 'Neel', 'Pranav', 'Trisha', 'Om', 'Lavanya', 'Aryan', 'Simran', 'Kunal', 'Bhavya', 'Raghav', 'Zoya', 'Abhinav', 'Charu', 'Manav', 'Esha', 'Parth', 'Gauri', 'Rudra', 'Anvi', 'Samar', 'Naina', 'Atharv', 'Ritika', 'Ved', 'Mitali', 'Hrithik', 'Sana', 'Tejas', 'Anika'];
    const LAST = ['Sharma', 'Iyer', 'Patel', 'Reddy', 'Mehta', 'Nair', 'Das', 'Kulkarni', 'Bose', 'Gupta', 'Rao', 'Mishra', 'Pillai', 'Chatterjee', 'Joshi', 'Saxena', 'Menon', 'Agarwal', 'Pandey', 'Sinha', 'Bhat', 'Kapoor', 'Mohanty', 'Shetty', 'Verma', 'Dutta', 'Naidu', 'Khanna', 'Tiwari', 'Ghosh'];
    const used = new Set();
    const name = () => { for (; ;) { const n = pick(FIRST) + ' ' + pick(LAST); if (!used.has(n)) { used.add(n); return n; } } };
    const anchor = '2026-12-05';
    const people = [];
    const created = i => ts(addD('2026-11-16', Math.min(19, Math.floor(Math.pow(r(), 0.7) * 20))), 10 + (i % 8));
    for (let i = 1; i <= 30; i++) people.push({ id: 's' + String(i).padStart(2, '0'), name: name(), role: 'student', bodyId: '', memberOf: '', roll: '26MBA' + String(100 + i * 7).padStart(3, '0'), batch: 'PGP1', section: 'ABCDE'[i % 5], sample: true, createdAt: created(i) });
    BODIES.forEach((b, i) => { if (b.id === 'sac') return; people.push({ id: 'poc_' + b.id, name: name(), role: 'poc', bodyId: b.id, memberOf: b.id, roll: '25MBA' + String(200 + i * 5).padStart(3, '0'), batch: 'PGP2', section: 'ABCDE'[i % 5], sample: true, createdAt: created(i + 40) }); });
    people.push({ id: 'sac1', name: name(), role: 'sac', bodyId: 'sac', memberOf: 'sac', roll: '25MBA301', batch: 'PGP2', section: 'B', sample: true, createdAt: ts('2026-11-17', 11) });
    people.push({ id: 'sac2', name: name(), role: 'sac', bodyId: 'sac', memberOf: 'sac', roll: '25MBA318', batch: 'PGP2', section: 'D', sample: true, createdAt: ts('2026-11-17', 12) });
    const staff = [['sao1', 'sao', 'Ms. Kavita Rane', 'Student Affairs Office'], ['chair1', 'chair', 'Prof. Arvind Menon', 'Chairperson, Student Affairs'], ['pgp1', 'pgp', 'Mr. Deepak Verma', 'PGP Office'], ['plc1', 'placement', 'Ms. Neha Saxena', 'Placement Office'], ['acc1', 'accounts', 'Mr. Sanjay Pillai', 'Accounts Office']];
    staff.forEach(([id, role, n, t]) => people.push({ id, name: n, role, bodyId: '', memberOf: '', roll: '', batch: 'Staff', section: t, sample: true, createdAt: ts('2026-11-18', 9) }));
    const P = Object.fromEntries(people.map(p => [p.id, p]));

    // ---------- recruitment (July 2026 season, completed) ----------
    const apps = [], rounds = [], drives = [];
    const season = ['consult', 'fin', 'mantra', 'ops', 'anasys', 'prodx', 'jeev', 'sports', 'pixel', 'ecell'];
    const studs = people.filter(p => p.role === 'student');
    const free = studs.slice(20); // s21..s30 stay unaffiliated for the open drives
    let si = 0;
    season.forEach((bid, bi) => {
      const types = bi % 3 === 0 ? ['Application / CV', 'Group discussion', 'Personal interview'] : bi % 3 === 1 ? ['Application / CV', 'Task / case', 'Personal interview'] : ['Application / CV', 'Personal interview'];
      drives.push({ id: bid, bodyId: bid, open: false, title: 'PGP1 recruitment 2026', deadline: '2026-07-10', roundTypes: types, note: '' });
      types.slice(1).forEach((t, k) => rounds.push({ id: 'r_' + bid + k, bodyId: bid, type: t, title: t + ' round', date: addD('2026-07-13', bi % 5 + k * 3), start: String(17 + (bi % 4)).padStart(2, '0') + ':00', end: String(18 + (bi % 4)).padStart(2, '0') + ':30', room: { status: 'allotted', roomId: k === 0 ? 'GD-' + (1 + bi % 6) : 'CR-20' + (1 + bi % 5), size: 15 }, createdBy: 'poc_' + bid, at: ts('2026-07-08', 15) }));
      const n = 6 + Math.floor(r() * 4);
      for (let k = 0; k < n; k++) {
        const s = studs[(si + k * 3) % 20];
        if (apps.find(a => a.id === bid + '__' + s.id)) continue;
        apps.push({ id: bid + '__' + s.id, bodyId: bid, pid: s.id, sop: 'I want to contribute to ' + BODIES.find(b => b.id === bid).name + ' events and learn from the core team.', status: 'rejected', roundIdx: Math.floor(r() * types.length), at: ts('2026-07-0' + (2 + k % 7), 20), history: [] });
      }
      si += 2;
    });
    // first-selection-wins: assign 20 students to bodies
    studs.slice(0, 20).forEach((s, i) => {
      const mine = apps.filter(a => a.pid === s.id);
      let a = mine[0];
      if (!a) { const bid = season[i % season.length]; a = { id: bid + '__' + s.id, bodyId: bid, pid: s.id, sop: 'Keen to join the team.', status: 'rejected', roundIdx: 0, at: ts('2026-07-05', 21), history: [] }; apps.push(a); mine.push(a); }
      a.status = 'selected'; a.roundIdx = (drives.find(d => d.id === a.bodyId) || { roundTypes: [1, 2, 3] }).roundTypes.length; a.note = 'Selected';
      s.memberOf = a.bodyId;
      mine.slice(1).forEach(o => { o.status = 'closed'; o.note = 'Closed: selected by ' + BODIES.find(b => b.id === a.bodyId).name; });
    });
    // open sample drives (extended round) so clash detection can be demonstrated
    const open = [['irc', ['Application / CV', 'Group discussion', 'Personal interview']], ['alumni', ['Application / CV', 'Personal interview']], ['saksham', ['Application / CV', 'Task / case', 'Group discussion']]];
    open.forEach(([bid, types]) => drives.push({ id: bid, bodyId: bid, open: true, title: 'PGP1 recruitment 2026: extended round (sample)', deadline: '2026-12-07', roundTypes: types, note: 'Open sample drive for the demo' }));
    BODIES.forEach(b => { if (!drives.find(d => d.id === b.id)) drives.push({ id: b.id, bodyId: b.id, open: false, title: 'PGP1 recruitment 2026', deadline: '2026-07-10', roundTypes: ['Application / CV', 'Personal interview'], note: '' }); });
    const openApplicants = { irc: [0, 1, 2, 3, 4, 5], alumni: [2, 3, 4, 6, 7], saksham: [0, 4, 5, 7, 8, 9] };
    Object.entries(openApplicants).forEach(([bid, idx]) => idx.forEach(i => { const s = free[i]; apps.push({ id: bid + '__' + s.id, bodyId: bid, pid: s.id, sop: 'Interested in ' + BODIES.find(b => b.id === bid).name + '.', status: 'applied', roundIdx: 1, at: ts(addD('2026-12-01', i % 4), 19), history: [] }); }));
    rounds.push({ id: 'r_irc_gd', bodyId: 'irc', type: 'Group discussion', title: 'Group discussion round', date: '2026-12-08', start: '18:00', end: '19:00', room: { status: 'allotted', roomId: 'GD-2', size: 12 }, createdBy: 'poc_irc', at: ts('2026-12-03', 18) });
    rounds.push({ id: 'r_alumni_pi', bodyId: 'alumni', type: 'Personal interview', title: 'Personal interview round', date: '2026-12-08', start: '19:30', end: '21:00', room: { status: 'requested', roomId: '', size: 8 }, createdBy: 'poc_alumni', at: ts('2026-12-04', 12) });

    // ---------- events ----------
    const E = [
      ['e01', 'sac', 'Orientation and clubs fair', 'Induction drive', '2026-06-22', 'MADAI', 'nocomp', 145000],
      ['e02', 'consult', 'Consulting Club induction', 'Induction drive', '2026-06-26', 'CR-101', 'nocomp', 9000],
      ['e03', 'fin', 'Finance Club induction', 'Induction drive', '2026-06-27', 'CR-102', 'nocomp', 8000],
      ['e04', 'mantra', 'Mantra induction', 'Induction drive', '2026-06-29', 'CR-103', 'nocomp', 7500],
      ['e05', 'sports', 'Sports Club induction', 'Induction drive', '2026-06-30', 'MDC-HALL', 'nocomp', 12000],
      ['e06', 'jeev', 'JeevAshray induction', 'Induction drive', '2026-07-02', 'CR-104', 'nocomp', 6000],
      ['e07', 'prodx', 'ProdX induction', 'Induction drive', '2026-07-03', 'CR-105', 'nocomp', 7000],
      ['e08', 'consult', 'Stratagem: consulting case challenge', 'Competition', '2026-08-22', 'MDC-HALL', 'paid', 38000, [30000, 20000, 10000]],
      ['e09', 'fin', 'Bull Run: finance quiz', 'Competition', '2026-09-12', 'CR-201', 'paid', 21000, [15000, 10000, 5000]],
      ['e10', 'mantra', 'Brandstorm: marketing plan contest', 'Competition', '2026-09-26', 'MDC-HALL', 'acc', 35000, [25000, 15000, 10000]],
      ['e11', 'ops', 'Ops Arena: operations simulation', 'Competition', '2026-10-10', 'CR-202', 'mid_sao', 27000, [20000, 12000, 8000]],
      ['e12', 'anasys', 'Datathon: analytics hackathon', 'Competition', '2026-10-24', 'CR-203', 'mid_sac', 31000, [18000, 12000, 6000]],
      ['e13', 'prodx', 'PM Sprint: product teardown', 'Competition', '2026-11-07', 'CR-204', 'consent', 19000, [15000, 10000, 5000]],
      ['e14', 'arthniti', 'Niti Manthan: policy case', 'Competition', '2026-11-28', 'CR-205', 'consent0', 16000, [12000, 8000, 5000]],
      ['e15', 'samvaad', 'Vaad-Vivaad: debate', 'Competition', '2026-11-01', 'MDC-HALL', 'chair', 14000, [10000, 6000, 4000]],
      ['e16', 'anasys', 'Power BI workshop', 'Workshop', '2026-08-08', 'CR-101', 'nocomp', 12000],
      ['e17', 'consult', 'Guest talk: life at a strategy firm', 'Guest lecture', '2026-09-05', 'MDC-HALL', 'nocomp', 9000],
      ['e18', 'jeev', 'Adoption and vaccination drive', 'Social', '2026-10-03', 'CAFE', 'nocomp', 11000],
      ['e19', 'bsi', 'Campus plantation drive', 'Social', '2026-10-17', 'CAFE', 'nocomp', 15000],
      ['e20', 'ecell', "Startup founders' panel", 'Guest lecture', '2026-11-14', 'MDC-HALL', 'overdue', 22000],
      ['e21', 'rang', 'Independence Day cultural night', 'Cultural', '2026-08-15', 'MADAI', 'nocomp', 60000],
      ['e22', 'pixel', 'Pixel photo walk and contest', 'Competition', '2026-11-08', 'CAFE', 'paidlow', 64000, [6000, 4000, 2000]],
      ['e23', 'fin', 'Valuation workshop', 'Workshop', '2026-12-09', 'CR-201', 'open', 9000],
      ['e24', 'mantra', 'Ad-Mad show', 'Competition', '2026-12-11', 'MDC-HALL', 'open', 26000, [12000, 8000, 5000]],
      ['e25', 'sports', 'Box cricket cup', 'Competition', '2026-12-18', 'CAFE', 'open', 30000, [10000, 6000, 0]],
      ['e26', 'hmc', 'Mess menu town hall', 'Other', '2026-12-12', '', 'open_room', 3000],
      ['e27', 'ecell', 'Ignite: B-plan competition', 'Competition', '2026-12-21', 'MDC-HALL', 'open', 52000, [25000, 15000, 10000]],
      ['e28', 'consult', 'Market sizing workshop', 'Workshop', '2027-01-09', '', 'p_sac', 8000],
      ['e29', 'ops', 'Guest lecture: supply chains at scale', 'Guest lecture', '2027-01-16', '', 'p_place', 15000],
      ['e30', 'sac', 'Mirai: the annual fest', 'Flagship', '2027-01-23', '', 'p_chair', 520000, [50000, 30000, 20000]],
      ['e31', 'anasys', 'Data Duel: analytics case', 'Competition', '2027-01-30', '', 'p_sao', 24000, [15000, 10000, 5000]],
      ['e32', 'social', 'Social impact fellowship talk', 'Guest lecture', '2027-01-12', '', 'rejected', 7000],
      ['e33', 'jeev', 'Paws and Claws fundraiser', 'Social', '2027-02-06', 'CAFE', 'open', 9000],
      ['e34', 'sac', 'Yukti: the business conclave', 'Flagship', '2027-02-13', '', 'p_sao', 310000],
      ['e35', 'sac', 'TEDx IIM Raipur', 'Flagship', '2027-03-06', '', 'draft', 280000],
    ];
    const events = [], prizes = [], expenses = [], regs = [];
    const descr = {
      Competition: 'An inter-B-school competition with a qualifier and a final round judged by faculty and industry panellists.',
      Workshop: 'A hands-on session for PGP1 and PGP2 students, run by the core team with an external resource person.',
      'Guest lecture': 'An interactive session with an industry leader, followed by Q&A.',
      'Induction drive': 'Introduction to the club, its year plan and the recruitment process for the new batch.',
      Flagship: 'A flagship institute event organised by SAC with all clubs and committees.',
      Cultural: 'An evening of performances by students across both batches.',
      Social: 'A community activity open to all students, staff and faculty.',
      Other: 'An open forum for students.'
    };
    const extInst = ['IIM Indore', 'IIM Nagpur', 'XLRI Jamshedpur', 'IIM Kozhikode', 'MDI Gurgaon', 'IIM Udaipur', 'NITIE Mumbai', 'IIM Trichy', 'IIFT Delhi', 'SIBM Pune'];
    const teamNames = ['Team Catalyst', 'The Outliers', 'Team Kaizen', 'Brand Barons', 'Quant Squad', 'Team Pivot', 'Market Movers', 'Team Arthashastra', 'The Debaters', 'Lens Crafters', 'Team Synergy', 'Data Dynamos'];
    let tn = 0;
    const time = { 'Induction drive': ['18:00', '19:30'], Workshop: ['18:00', '20:00'], 'Guest lecture': ['18:30', '20:00'], Competition: ['17:30', '21:30'], Flagship: ['17:00', '23:00'], Cultural: ['19:00', '22:30'], Social: ['17:00', '19:00'], Other: ['20:00', '21:00'] };
    for (const row of E) {
      const [id, bid, nm, type, date, roomId, sc, est, pz] = row;
      const poc = 'poc_' + bid === 'poc_sac' ? 'sac1' : 'poc_' + bid;
      const chain = type === 'Guest lecture' ? ['placement', 'sac', 'sao', 'chair'] : ['sac', 'sao', 'chair'];
      const room = roomId ? ROOMS.find(x => x.id === roomId) : null;
      const lines = [
        { item: type === 'Competition' ? 'Printing, certificates and trophies' : 'Printing and stationery', amount: Math.round(est * 0.3 / 100) * 100, remark: '' },
        { item: 'Refreshments', amount: Math.round(est * 0.35 / 100) * 100, remark: '' },
        { item: type === 'Guest lecture' ? 'Speaker travel and memento' : 'Decor, sound and logistics', amount: 0, remark: '' },
      ];
      lines[2].amount = est - lines[0].amount - lines[1].amount;
      const created = Math.min(ts(addD(date, -18), 16), ts(addD(anchor, -14), 16));
      const ev = {
        id, bodyId: bid, name: nm, type, date, start: time[type][0], end: time[type][1], description: descr[type], budgetHead: type === 'Flagship' ? 'SAC flagship events' : 'Club events', costLines: lines,
        funding: [{ source: 'Support required from IIM Raipur', amount: est, remark: '' }], sponsorship: [], requirements: type === 'Competition' ? ['Projector and mic', 'Judges’ table'] : ['Projector and mic'],
        expected: room ? Math.min(room.cap, type === 'Flagship' ? 450 : 60) : 60, reg: { open: false, mode: 'solo', teamSize: 1, capacity: 0, fee: 0, external: false }, prizes: pz || [],
        status: 'approved', chain, stage: chain.length, approvals: [], room: { status: 'none', roomId: '', size: 0 }, promo: { status: 'none', channels: [], text: '', need: [], acts: {} },
        post: null, results: null, createdBy: poc, createdAt: created, sample: true
      };
      if (type === 'Competition') ev.reg = { open: true, mode: 'team', teamSize: 3, capacity: 40, fee: 0, external: true };
      if (type === 'Workshop') ev.reg = { open: true, mode: 'solo', teamSize: 1, capacity: 60, fee: id === 'e16' || id === 'e23' ? 100 : 0, external: false };
      if (['Guest lecture', 'Social', 'Other', 'Cultural', 'Induction drive'].includes(type)) ev.reg = { open: true, mode: 'solo', teamSize: 1, capacity: room ? room.cap : 70, fee: id === 'e33' ? 50 : 0, external: false };
      if (id === 'e25') ev.reg = { open: true, mode: 'team', teamSize: 6, capacity: 12, fee: 300, external: false };
      if (id === 'e22') ev.reg = { open: true, mode: 'solo', teamSize: 1, capacity: 50, fee: 0, external: true };
      if (id === 'e24') { ev.reg.capacity = 4; ev.reg.external = false; }
      ev.approvals.push({ step: 'submit', decision: 'submitted', by: poc, at: created });
      const gaps = { placement: 1, sac: 1.5, sao: 3, chair: 2 };
      let t = created;
      const appr = (n) => { for (let k = 0; k < n; k++) { const st = chain[k]; t += (gaps[st] + r()) * 864e5; ev.approvals.push({ step: st, decision: 'approved', by: { sac: 'sac1', sao: 'sao1', chair: 'chair1', placement: 'plc1' }[st], at: Math.round(t), remark: '' }); } };
      if (sc.startsWith('p_') || sc === 'draft' || sc === 'rejected') {
        ev.status = sc === 'draft' ? 'draft' : sc === 'rejected' ? 'rejected' : 'pending';
        const atStage = { p_sac: 0, p_place: 0, p_sao: chain.indexOf('sao'), p_chair: chain.indexOf('chair'), draft: 0, rejected: 0 }[sc];
        if (sc === 'draft') { ev.approvals = []; ev.stage = 0; } else { t = ts(addD(anchor, -10), 11); ev.approvals[0].at = t; appr(atStage); ev.stage = atStage; }
        if (sc === 'rejected') { ev.approvals.push({ step: 'sac', decision: 'rejected', by: 'sac2', at: ts(addD(anchor, -3), 17), remark: 'Budget head missing and speaker not confirmed. Please resubmit with details.' }); }
        ev.room = sc === 'draft' || sc === 'rejected' ? ev.room : { status: 'requested', roomId: '', size: type === 'Flagship' ? 450 : 60, at: ts(addD(anchor, -5), 10) };
        ev.reg.open = false;
      } else {
        appr(chain.length);
        if (room) ev.room = { status: 'allotted', roomId: room.id, size: Math.min(room.cap, 60), at: Math.round(t), by: 'pgp1' };
        if (sc === 'open_room') ev.room = { status: 'requested', roomId: '', size: 50, at: ts(addD(anchor, -1), 13) };
      }
      if (sc === 'open') {
        ev.promo = { status: 'approved', channels: ['poster', 'social'], text: 'Register now on ClubHQ!', need: ['sac', 'sao', 'mpr'], acts: { sac: { by: 'sac1', at: ts(addD(anchor, -4), 12), decision: 'approved' }, sao: { by: 'sao1', at: ts(addD(anchor, -3), 12), decision: 'approved' }, mpr: { by: 'poc_mpr', at: ts(addD(anchor, -3), 15), decision: 'approved' } } };
        if (id === 'e27' || id === 'e24') ev.promo = { status: 'pending', channels: ['poster', 'social', 'mail'], text: id === 'e27' ? 'Got a startup idea? Pitch it at Ignite, the E-Cell B-plan competition. Cash prizes worth ₹50,000. Teams of up to 4, open to all B-schools.' : 'Ad-Mad is back! Teams of 3 make a 2-minute ad live on stage.', need: ['sac', 'sao', 'mpr', 'it'], acts: { sac: { by: 'sac1', at: ts(addD(anchor, -1), 12), decision: 'approved' } } };
      }
      // completed events
      const done = date < anchor && ev.status === 'approved';
      if (done) {
        const regN = type === 'Flagship' || type === 'Induction drive' ? 0 : 6 + Math.floor(r() * 30);
        const att = Math.round(regN * (0.62 + r() * 0.3));
        if (sc !== 'overdue' && sc !== 'consent' && sc !== 'consent0') {
          const pchain = ['sac', 'sao', 'chair'];
          const sub = ts(addD(date, 4), 18);
          const post = { status: 'approved', chain: pchain, stage: 3, approvals: [{ step: 'submit', decision: 'submitted', by: poc, at: sub }], registered: regN, attended: att, participants: att, checklist: { eval: true, judge: type === 'Competition', announce: true, consent: type === 'Competition', result: type === 'Competition', bank: type === 'Competition', bills: true }, lines: [], judges: type === 'Competition' ? [{ name: 'Prof. ' + pick(LAST), from: 'Faculty, IIM Raipur' }, { name: pick(FIRST) + ' ' + pick(LAST), from: 'Industry (sample)' }] : [], submittedAt: sub, utilized: 0 };
          let pt = sub;
          let steps = 3;
          if (sc === 'mid_sao') steps = 1;
          if (sc === 'mid_sac') steps = 0;
          for (let k = 0; k < steps; k++) { pt += (1.5 + r() * 2) * 864e5; post.approvals.push({ step: pchain[k], decision: 'approved', by: { sac: 'sac1', sao: 'sao1', chair: 'chair1' }[pchain[k]], at: Math.round(pt), remark: '' }); }
          post.stage = steps; post.status = steps === 3 ? 'approved' : 'submitted';
          lines.forEach((l, k) => { const act = Math.round(l.amount * (0.85 + r() * 0.25) / 10) * 10; post.lines.push({ item: l.item, billNo: 'INV-' + id.slice(1) + '-' + (k + 1), billDate: date, gst: !(sc === 'mid_sac' && k === 2), qty: 1, rate: act, amount: act, category: l.item === 'Refreshments' ? 'refreshments' : 'event' }); });
          post.utilized = post.lines.reduce((s, l) => s + l.amount, 0);
          ev.post = post;
          post.lines.forEach((l, k) => expenses.push({ id: 'x_' + id + '_' + k, bodyId: bid, eventId: id, category: l.category, desc: l.item + ' · ' + nm, amount: l.amount, billNo: l.billNo, gst: l.gst, date, status: post.status === 'approved' ? 'approved' : 'pending', by: poc, at: sub, approvedBy: post.status === 'approved' ? 'chair1' : '', approvedAt: post.status === 'approved' ? Math.round(pt) : 0 }));
        } else {
          ev.post = null;
        }
        ev.stats = { registered: regN, attended: att };
        if (pz && pz.length) {
          ev.results = { announcedAt: ts(date, 22), winners: [] };
          for (let k = 0; k < 3; k++) {
            if (!pz[k]) continue;
            const internal = (id === 'e09' && k === 0) || (id === 'e11' && k === 0) || (id === 'e13' && k === 1) || (id === 'e15' && k === 2) || (id === 'e22' && k === 0);
            const s = internal ? (id === 'e09' ? P.s01 : id === 'e11' ? P.s01 : id === 'e13' ? P.s03 : id === 'e15' ? P.s05 : P.s02) : null;
            const w = { pos: k + 1, name: s ? s.name : pick(FIRST) + ' ' + pick(LAST), team: ev.reg.mode === 'team' ? teamNames[tn++ % teamNames.length] : '', institute: s ? 'IIM Raipur' : pick(extInst), amount: pz[k], personId: s ? s.id : '' };
            ev.results.winners.push(w);
            const prize = { id: 'pz_' + id + '_' + (k + 1), eventId: id, bodyId: bid, pos: k + 1, name: w.name, team: w.team, institute: w.institute, personId: w.personId, amount: pz[k], bank: null, consent: { received: false, declaration: false }, stage: 1, chain: [], createdAt: ts(date, 22), sample: true };
            const target = { paid: 8, paidlow: 8, acc: 7, chair: 6, mid_sao: 4, mid_sac: 3, consent: k === 0 ? 2 : 1, consent0: 1 }[sc] || 1;
            const day = [0, 0, 2, 4, 6, 8, 10, 12, 13];
            const actor = [null, poc, poc, poc, 'sac1', 'sao1', 'chair1', 'acc1', s ? s.id : poc];
            const stageAt = st => {
              if (st === 3 && ev.post) return ev.post.submittedAt;
              if (st >= 4 && st <= 6 && ev.post) { const a = ev.post.approvals[st - 3]; if (a) return a.at; }
              if (st === 7 && ev.post && ev.post.approvals[3]) return ev.post.approvals[3].at + 2 * 864e5;
              if (st === 8 && ev.post && ev.post.approvals[3]) return ev.post.approvals[3].at + 3 * 864e5;
              return ts(addD(date, day[st]), st === 1 ? 22 : 15);
            };
            for (let st = 1; st <= target; st++) {
              if (st === 2) { prize.bank = { holder: w.name, acct: String(30000000000 + Math.floor(r() * 9e9)), ifsc: 'DEMO000' + (1000 + Math.floor(r() * 8999)), bank: 'Sample Bank', branch: w.institute.split(' ').pop() }; prize.consent = { received: true, declaration: false }; }
              prize.chain.push(await chainEntry(prize, prize.chain, st, actor[st], Math.round(stageAt(st)), st === 1 ? 'Prize ₹' + pz[k] + ' for position ' + (k + 1) : ''));
            }
            prize.stage = target;
            if (target >= 7) expenses.push({ id: 'x_' + prize.id, bodyId: bid, eventId: id, category: 'prize', desc: 'Prize money · ' + w.name + ' · ' + nm, amount: pz[k], billNo: '', gst: true, date: fd(new Date(stageAt(7))), status: 'approved', by: 'acc1', at: Math.round(stageAt(7)), approvedBy: 'acc1', approvedAt: Math.round(stageAt(7)) });
            prizes.push(prize);
          }
        }
      }
      events.push(ev);
    }
    // registrations for a few events (open + recent)
    const regPlan = { e23: 14, e24: 4, e25: 9, e27: 7, e33: 11, e22: 12, e16: 18, e26: 6 };
    for (const [eid, n] of Object.entries(regPlan)) {
      const ev = events.find(e => e.id === eid);
      const past = ev.date < anchor;
      for (let k = 0; k < n; k++) {
        const pl = people.filter(p => p.batch === 'PGP1' || p.batch === 'PGP2'); const s = pl[(k * 7 + eid.charCodeAt(2)) % pl.length];
        const team = ev.reg.mode === 'team' ? { name: teamNames[(k + 3) % teamNames.length] + (k > 11 ? ' ' + k : ''), members: [s.name, pick(FIRST) + ' ' + pick(LAST)].concat(ev.reg.teamSize > 2 ? [pick(FIRST) + ' ' + pick(LAST)] : []) } : null;
        const ext = ev.reg.external && k % 3 === 2;
        const status = k >= ev.reg.capacity ? 'waitlist' : 'registered';
        regs.push({ id: eid + '__' + (ext ? 'x' + k : s.id), eventId: eid, pid: ext ? '' : s.id, ext: ext ? { name: pick(FIRST) + ' ' + pick(LAST), institute: pick(extInst) } : null, team, status, paid: ev.reg.fee ? k % 4 !== 3 : false, attended: past ? k % 5 !== 4 : false, at: ts(addD(ev.date, -6 + (k % 5)), 20) });
      }
    }
    // other expenses: refreshments for drives, guests, misc, sponsorship
    const extra = [
      ['consult', 'sponsorship', 'Sponsorship: Stratagem title sponsor (sample)', 50000, '2026-08-10', 'approved'],
      ['fin', 'sponsorship', 'Sponsorship: Bull Run quiz partner (sample)', 40000, '2026-09-01', 'approved'],
      ['ecell', 'sponsorship', 'Sponsorship: Ignite incubator partner (sample)', 75000, '2026-11-25', 'approved'],
      ['mantra', 'sponsorship', 'Sponsorship: Ad-Mad media partner (sample)', 30000, '2026-12-02', 'pending'],
      ['consult', 'refreshments', 'Refreshments for recruitment GD panel', 4200, '2026-07-15', 'approved'],
      ['fin', 'refreshments', 'Refreshments for recruitment interviews', 3600, '2026-07-16', 'approved'],
      ['ops', 'refreshments', 'Refreshments for guest speaker visit', 2800, '2026-09-18', 'approved'],
      ['ecell', 'refreshments', 'Refreshments for founders’ panel guests', 5400, '2026-11-14', 'pending'],
      ['pixel', 'misc', 'Camera and lens rental for photo walk', 9800, '2026-11-27', 'approved'],
      ['pixel', 'misc', 'Printing of exhibition prints', 7400, '2026-12-01', 'pending'],
      ['sports', 'misc', 'Cricket kit and balls', 18500, '2026-11-20', 'approved'],
      ['sac', 'misc', 'Mirai planning: venue advance', 120000, '2026-11-30', 'approved'],
      ['rang', 'misc', 'Costume rental for cultural night', 22000, '2026-08-12', 'approved'],
      ['alumni', 'refreshments', 'Alumni meet planning call refreshments', 1500, '2026-11-26', 'approved'],
      ['jeev', 'misc', 'Pet food and vaccines for rescued animals', 14500, '2026-11-10', 'approved'],
    ];
    extra.forEach((x, k) => expenses.push({ id: 'x_extra_' + k, bodyId: x[0], eventId: '', category: x[1], desc: x[2], amount: x[3], billNo: x[1] === 'sponsorship' ? '' : 'BILL-' + (500 + k), gst: true, date: x[4], status: x[5], by: x[0] === 'sac' ? 'sac1' : 'poc_' + x[0], at: ts(x[4], 14), approvedBy: x[5] === 'approved' ? 'sac1' : '', approvedAt: x[5] === 'approved' ? ts(addD(x[4], 2), 11) : 0 }));
    // ideas and votes
    const ideas = [
      ['Inter-IIM esports night', 'sports'], ['Excel speed-run championship', 'anasys'], ['Alumni mock-interview marathon before placements', 'alumni'], ['Stray dog feeding roster with QR check-ins', 'jeev'],
      ['Monthly founders’ coffee chat', 'ecell'], ['Chhattisgarh crafts pop-up during Mirai', 'rang'], ['Live case on a Raipur MSME', 'consult'], ['Budget 2027 watch party with analysis', 'arthniti'],
      ['Zero-waste mess week', 'bsi'], ['Product teardown of a campus app', 'prodx']];
    const ideaDocs = [], votes = [];
    ideas.forEach(([t, b], k) => {
      const by = studs[(k * 3) % 30].id;
      const idea = { id: 'i' + (k + 1), title: t, desc: 'Suggested by a student on the idea board.', bodyId: b, by, at: ts(addD('2026-11-10', k * 2), 21), status: k === 2 || k === 3 ? 'adopted' : 'open', adoptedBy: k === 2 || k === 3 ? 'poc_' + b : '', eventId: '' };
      ideaDocs.push(idea);
      const nv = [14, 9, 21, 17, 6, 11, 8, 5, 12, 4][k];
      for (let v = 0; v < nv; v++) { const pl = people.filter(x => x.batch.startsWith('PGP')); const p = pl[(v * 5 + k) % pl.length]; if (!votes.find(x => x.id === idea.id + '__' + p.id)) votes.push({ id: idea.id + '__' + p.id, ideaId: idea.id, pid: p.id, at: idea.at + v * 36e5 }); }
    });
    // TAM ratings
    const tam = [];
    people.filter(p => p.batch.startsWith('PGP')).slice(0, 26).forEach((p, k) => tam.push({ id: p.id, pid: p.id, pu: [5, 4, 4, 5, 3, 4, 5, 4][k % 8], peou: [4, 4, 3, 5, 4, 4, 3, 5][k % 8], at: p.createdAt + 864e5 }));
    const blocks = [
      ['b1', '2026-12-14', 'Summer placements: day 1'], ['b2', '2026-12-15', 'Summer placements: day 2'], ['b3', '2026-12-16', 'Summer placements: day 3'], ['b4', '2027-01-05', 'Pre-placement talks']
    ].map(([id, date, title]) => ({ id, date, title, by: 'plc1', at: ts('2026-11-20', 11) }));
    return { people, events, rounds, apps, drives, regs, prizes, expenses, ideas: ideaDocs, votes, tam, blocks };
  }

  window.CHQ = { BODIES, ROOMS, STAGES, SLA, ROUND_TYPES, EVENT_TYPES, sha256, chainEntry, verifyChain, build };
})();
