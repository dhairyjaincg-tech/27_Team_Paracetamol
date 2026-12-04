/* ============================================================================
   data.js  -  Simulated Railway Data & Demo PNR Lookup
   ============================================================================ */

/* ---------------------------------------------------------------------------
   1. STATIONS, CLASSES & QUOTAS
   --------------------------------------------------------------------------- */
const STATIONS = [
  "Rajkot",
  "Ahmedabad",
  "Surat",
  "Vadodara",
  "Mumbai",
  "Delhi",
  "Jaipur",
  "Pune"
];

const TRAVEL_CLASSES = [
  { code: "SL", name: "SL - Sleeper" },
  { code: "3A", name: "3A - AC 3 Tier" },
  { code: "2A", name: "2A - AC 2 Tier" },
  { code: "1A", name: "1A - AC First Class" },
  { code: "CC", name: "CC - Chair Car" },
  { code: "3E", name: "3E - AC 3 Economy" }
];

const WL_CATEGORIES = [
  { code: "GNWL", name: "GNWL - General Waitlist" },
  { code: "PQWL", name: "PQWL - Pooled Quota" },
  { code: "RLWL", name: "RLWL - Remote Location" },
  { code: "TQWL", name: "TQWL - Tatkal Quota" }
];


/* ---------------------------------------------------------------------------
   2. SAMPLE TRAINS
   --------------------------------------------------------------------------- */
const TRAINS = {
  "12951": { name: "Mumbai Central - New Delhi Rajdhani", from: "Mumbai", to: "Delhi" },
  "12957": { name: "Swarna Jayanti Rajdhani", from: "Ahmedabad", to: "Delhi" },
  "12009": { name: "Mumbai - Ahmedabad Shatabdi", from: "Mumbai", to: "Ahmedabad" },
  "19031": { name: "Gujarat Mail", from: "Ahmedabad", to: "Mumbai" },
  "22945": { name: "Saurashtra Mail", from: "Rajkot", to: "Mumbai" },
  "12471": { name: "Swaraj Express", from: "Ahmedabad", to: "Delhi" }
};


/* ---------------------------------------------------------------------------
   3. ALTERNATIVE TRAINS, BUSES & CONNECTING SPLIT PATHS
   --------------------------------------------------------------------------- */
const ALTERNATIVE_TRAINS = [
  {
    id: "alt-t1", kind: "train", number: "12951",
    name: "Rajdhani Express", type: "Rajdhani",
    dep: "17:00", arr: "08:35", duration: "15h 35m",
    seat: "3A", fare: 2890
  },
  {
    id: "alt-t2", kind: "train", number: "12953",
    name: "Duronto Express", type: "Duronto",
    dep: "17:40", arr: "09:55", duration: "16h 15m",
    seat: "2A", fare: 3980
  },
  {
    id: "alt-t3", kind: "train", number: "12009",
    name: "Shatabdi Express", type: "Shatabdi",
    dep: "06:25", arr: "13:10", duration: "6h 45m",
    seat: "CC", fare: 1240
  },
  {
    id: "alt-t4", kind: "train", number: "19019",
    name: "Superfast Express", type: "Superfast",
    dep: "22:05", arr: "14:30", duration: "16h 25m",
    seat: "SL", fare: 685
  },
  {
    id: "alt-t5", kind: "train", number: "22945",
    name: "Mail Express", type: "Mail",
    dep: "20:15", arr: "11:50", duration: "15h 35m",
    seat: "SL", fare: 640
  },
  {
    id: "alt-t6", kind: "train", number: "12471",
    name: "Intercity Express", type: "Intercity",
    dep: "11:35", arr: "04:20", duration: "16h 45m",
    seat: "3A", fare: 2140
  }
];

const ALTERNATIVE_BUSES = [
  {
    id: "alt-b1", kind: "bus", number: "VOLVO-12",
    name: "Volvo Sleeper Coach", type: "Volvo Sleeper",
    dep: "22:30", arr: "05:45", duration: "7h 15m",
    seat: "Sleeper (2+1)", fare: 890
  },
  {
    id: "alt-b2", kind: "bus", number: "AC-08",
    name: "AC Sleeper Coach", type: "AC Sleeper",
    dep: "21:00", arr: "06:30", duration: "9h 30m",
    seat: "Sleeper (2+1)", fare: 1150
  },
  {
    id: "alt-b3", kind: "bus", number: "EXP-31",
    name: "AC Seater Coach", type: "AC Seater",
    dep: "06:15", arr: "14:20", duration: "8h 05m",
    seat: "Seater (2+2)", fare: 760
  },
  {
    id: "alt-b4", kind: "bus", number: "NONAC-04",
    name: "Volvo Multi-Axle Coach", type: "Volvo Multi-Axle",
    dep: "23:45", arr: "05:20", duration: "5h 35m",
    seat: "Seater (2+2)", fare: 540
  }
];

const JUNCTION_HUBS = ["Vadodara", "Surat", "Ahmedabad", "Pune", "Jaipur"];

function getConnectingAlternatives(fromStation, toStation) {
  const from = fromStation || "Mumbai";
  const to = toStation || "Delhi";
  const validHubs = JUNCTION_HUBS.filter(function (hub) {
    return hub !== from && hub !== to;
  });

  const hubA = validHubs[0] || "Vadodara";
  const hubB = validHubs[1] || "Ahmedabad";
  const hubC = validHubs[2] || "Surat";

  return [
    {
      id: "alt-c1",
      kind: "connecting",
      number: "SPLIT-01",
      name: "Via " + hubA + " Jn",
      type: "Train + Volvo Bus",
      hub: hubA,
      layover: "45m transfer at " + hubA,
      tag: "Fastest Combo",
      dep: "16:20",
      arr: "06:45",
      duration: "14h 25m",
      seat: "3A + Volvo Sleeper",
      fare: 2340,
      leg1: { mode: "train", label: "Train 12933 · Karnavati Exp", route: from + " → " + hubA, time: "16:20 – 21:15", seat: "3A / CC" },
      leg2: { mode: "bus", label: "Volvo AC Sleeper (VOLVO-18)", route: hubA + " → " + to, time: "22:00 – 06:45", seat: "Sleeper (2+1)" }
    },
    {
      id: "alt-c2",
      kind: "connecting",
      number: "SPLIT-02",
      name: "Via " + hubB + " Jn",
      type: "Train + Train",
      hub: hubB,
      layover: "55m layover at " + hubB,
      tag: "High Seat Odds",
      dep: "06:10",
      arr: "21:40",
      duration: "15h 30m",
      seat: "CC + 3A",
      fare: 2680,
      leg1: { mode: "train", label: "Train 12009 · Shatabdi Exp", route: from + " → " + hubB, time: "06:10 – 12:30", seat: "Chair Car (CC)" },
      leg2: { mode: "train", label: "Train 12957 · Swarna Jayanti", route: hubB + " → " + to, time: "13:25 – 21:40", seat: "AC 3 Tier (3A)" }
    },
    {
      id: "alt-c3",
      kind: "connecting",
      number: "SPLIT-03",
      name: "Via " + hubC + " Hub",
      type: "Train + AC Bus",
      hub: hubC,
      layover: "35m transfer at " + hubC,
      tag: "Best Value",
      dep: "20:05",
      arr: "09:20",
      duration: "13h 15m",
      seat: "SL + AC Seater",
      fare: 1290,
      leg1: { mode: "train", label: "Train 19031 · Express Mail", route: from + " → " + hubC, time: "20:05 – 23:45", seat: "Sleeper (SL)" },
      leg2: { mode: "bus", label: "AC Seater Coach (EXP-22)", route: hubC + " → " + to, time: "00:20 – 09:20", seat: "Seater (2+2)" }
    }
  ];
}


/* ---------------------------------------------------------------------------
   4. DATE HELPERS
   --------------------------------------------------------------------------- */
function padTwo(number) {
  return number < 10 ? "0" + number : String(number);
}

function isoDateAfterDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date.getFullYear() + "-" + padTwo(date.getMonth() + 1) + "-" + padTwo(date.getDate());
}


/* ---------------------------------------------------------------------------
   5. DEMO PNRs & SIMULATED PNR LOOKUP
   Three pre-configured 10-digit demo PNRs cover WAIT, WATCH, and SWITCH.
   Any other 10-digit PNR deterministically generates a realistic ticket.
   --------------------------------------------------------------------------- */
const DEMO_PNRS = {
  "4128956321": {
    pnr: "4128956321",
    trainNumber: "12951",
    from: "Mumbai",
    to: "Delhi",
    date: isoDateAfterDays(9),
    travelClass: "3A",
    category: "GNWL",
    initialWL: 24,
    currentWL: 14,
    hintLabel: "Good signs (WAIT)"
  },
  "6519042817": {
    pnr: "6519042817",
    trainNumber: "12009",
    from: "Mumbai",
    to: "Ahmedabad",
    date: isoDateAfterDays(8),
    travelClass: "SL",
    category: "PQWL",
    initialWL: 45,
    currentWL: 40,
    hintLabel: "Uncertain (WATCH)"
  },
  "8245109364": {
    pnr: "8245109364",
    trainNumber: "22945",
    from: "Rajkot",
    to: "Mumbai",
    date: isoDateAfterDays(2),
    travelClass: "SL",
    category: "RLWL",
    initialWL: 60,
    currentWL: 59,
    hintLabel: "High risk (SWITCH)"
  }
};

const SAMPLE_TICKET = DEMO_PNRS["4128956321"];

function lookupTicketByPnr(rawPnr) {
  const cleanPnr = String(rawPnr || "").trim();
  if (DEMO_PNRS[cleanPnr]) {
    return Object.assign({}, DEMO_PNRS[cleanPnr], { isDemoPreset: true });
  }

  // Deterministic simulated PNR lookup for any other 10-digit PNR
  const seed = Number(cleanPnr.slice(-5)) || 12345;
  const trainKeys = Object.keys(TRAINS);
  const trainNumber = trainKeys[seed % trainKeys.length];
  const trainInfo = TRAINS[trainNumber];

  const classes = ["3A", "SL", "2A", "CC", "3E"];
  const categories = ["GNWL", "PQWL", "RLWL", "TQWL"];
  const initialWL = 12 + (seed % 48);
  const cleared = 1 + (seed % Math.max(2, Math.floor(initialWL * 0.65)));
  const currentWL = Math.max(1, initialWL - cleared);
  const daysAhead = 2 + (seed % 16);

  return {
    pnr: cleanPnr,
    trainNumber: trainNumber,
    from: trainInfo.from,
    to: trainInfo.to,
    date: isoDateAfterDays(daysAhead),
    travelClass: classes[seed % classes.length],
    category: categories[(seed >> 2) % categories.length],
    initialWL: initialWL,
    currentWL: currentWL,
    isDemoPreset: false
  };
}


/* ---------------------------------------------------------------------------
   6. DEMO USER & SAMPLE SAVED TICKETS
   --------------------------------------------------------------------------- */
const DEMO_USER = {
  name: "Aarav Patel",
  email: "demo@ticktalk.app",
  password: "demo123"
};

const DEMO_TICKETS = [
  {
    id: "demo-t1",
    pnr: "4128956321",
    trainNumber: "12951",
    from: "Mumbai",
    to: "Delhi",
    date: isoDateAfterDays(9),
    travelClass: "3A",
    category: "GNWL",
    initialWL: 24,
    currentWL: 14,
    savedAt: Date.now() - 1000 * 60 * 60 * 3
  },
  {
    id: "demo-t2",
    pnr: "6519042817",
    trainNumber: "12009",
    from: "Mumbai",
    to: "Ahmedabad",
    date: isoDateAfterDays(8),
    travelClass: "SL",
    category: "PQWL",
    initialWL: 45,
    currentWL: 40,
    savedAt: Date.now() - 1000 * 60 * 60 * 26
  },
  {
    id: "demo-t3",
    pnr: "8245109364",
    trainNumber: "22945",
    from: "Rajkot",
    to: "Mumbai",
    date: isoDateAfterDays(2),
    travelClass: "SL",
    category: "RLWL",
    initialWL: 60,
    currentWL: 59,
    savedAt: Date.now() - 1000 * 60 * 12
  }
];


/* ---------------------------------------------------------------------------
   7. PUBLIC HELPERS
   --------------------------------------------------------------------------- */
function getTrainName(trainNumber) {
  return TRAINS[trainNumber] ? TRAINS[trainNumber].name : "Train " + trainNumber;
}

function getClassInfo(code) {
  return TRAVEL_CLASSES.find(function (c) { return c.code === code; }) || { code: code, name: code };
}

function getSampleTicket() {
  return Object.assign({}, SAMPLE_TICKET);
}

function getAlternatives(fromStation, toStation) {
  return ALTERNATIVE_TRAINS.concat(ALTERNATIVE_BUSES, getConnectingAlternatives(fromStation, toStation));
}
