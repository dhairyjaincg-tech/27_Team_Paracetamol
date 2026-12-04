/* ============================================================================
   engine.js  -  the TickTalk scoring engine ("the brain")
   ----------------------------------------------------------------------------
   WHAT THIS FILE DOES:
   It takes ONE ticket object and returns a score from 5 to 95, a risk level,
   a verdict (WAIT / WATCH / SWITCH), an Act-By date, and the 6 factors that
   changed the score. Every factor also carries a friendly message in simple
   English, which the Result page shows in the "Why this score" list and in the
   "Ticket Talks" chat.

   THE 6 FACTORS (all rules are explained below, one by one):
     1. How big is the current waiting list (smaller = better)
     2. How much the WL has moved already (bigger movement = better)
     3. How many days are left before the journey (more days = better)
     4. Which WL category the ticket has (GNWL is the friendliest)
     5. Route trend, simulated from the train number
     6. Season, simulated from the journey month and day

   HONESTY RULE: this is an ILLUSTRATIVE RULE-BASED demo, not a real railway
   probability. The pages always show the "Simulated demo score" badge.
   The engine is deterministic: the same ticket always gives the same score.
   ============================================================================ */


/* ---------------------------------------------------------------------------
   1. DATE HELPERS
   --------------------------------------------------------------------------- */
const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                     "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function parseIsoDate(isoDate) {
  // "2026-12-14" -> a real Date object (local time, no timezone surprises).
  const parts = String(isoDate).split("-");
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

function toIsoDate(date) {
  // A Date object -> "2026-12-14".
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const monthText = month < 10 ? "0" + month : String(month);
  const dayText = day < 10 ? "0" + day : String(day);
  return date.getFullYear() + "-" + monthText + "-" + dayText;
}

function daysBetween(fromDate, toDate) {
  // How many whole days between two date strings (negative = toDate is past).
  const oneDay = 1000 * 60 * 60 * 24;
  const start = parseIsoDate(fromDate);
  const end = parseIsoDate(toDate);
  return Math.round((end - start) / oneDay);
}

function formatDate(isoDate) {
  // "2026-12-14" -> "14 Dec 2026" (easy to read on the result summary).
  const date = parseIsoDate(isoDate);
  return date.getDate() + " " + MONTH_NAMES[date.getMonth()] + " " + date.getFullYear();
}

function addDays(isoDate, days) {
  // Moves a date forward or back by some days and gives back a date string.
  const date = parseIsoDate(isoDate);
  date.setDate(date.getDate() + days);
  return toIsoDate(date);
}

function todayIso() {
  // Today's date as "YYYY-MM-DD", used by the Act-By date and the date input.
  return toIsoDate(new Date());
}


/* ---------------------------------------------------------------------------
   2. FACTOR 1 - CURRENT WAITING LIST
   A small WL is better, but the class matters too: a 3A seat is easier than a
   1A seat, so we divide the WL by a class factor first ("effective WL").
   --------------------------------------------------------------------------- */
function getClassFactor(travelClass) {
  // 1A has very few seats, so the same WL number is much harder there.
  if (travelClass === "1A") return 0.6;
  if (travelClass === "2A") return 0.8;
  if (travelClass === "SL") return 1.3;
  return 1.0;                       // 3A, CC and 3E
}

function scoreCurrentWl(ticket) {
  const effectiveWl = ticket.currentWL / getClassFactor(ticket.travelClass);
  let points = -22;
  let message = "";

  if (effectiveWl <= 5) {
    points = 30;
    message = "Only " + ticket.currentWL + " people are ahead of you. That is a small queue.";
  } else if (effectiveWl <= 10) {
    points = 22;
    message = "A short queue of " + ticket.currentWL + " passengers. Better than average.";
  } else if (effectiveWl <= 20) {
    points = 12;
    message = "A medium queue (" + ticket.currentWL + " ahead). Still possible to clear.";
  } else if (effectiveWl <= 35) {
    points = 2;
    message = "The queue is " + ticket.currentWL + " long. It can move, but slowly.";
  } else if (effectiveWl <= 60) {
    points = -10;
    message = "A long queue of " + ticket.currentWL + " passengers makes this harder.";
  } else {
    points = -22;
    message = "The queue is very long (" + ticket.currentWL + " ahead). That lowers the chance.";
  }

  return {
    key: "currentWl",
    label: "Current WL (" + ticket.currentWL + ")",
    points: points,
    type: points > 0 ? "positive" : (points < 0 ? "negative" : "neutral"),
    message: message
  };
}


/* ---------------------------------------------------------------------------
   3. FACTOR 2 - HOW MUCH THE WL HAS MOVED
   Movement = (initial WL - current WL) / initial WL.
   20 places moved out of 30 is very good (0.67), 0 moved is a bad sign.
   --------------------------------------------------------------------------- */
function scoreMovement(ticket) {
  let ratio = 0;
  if (ticket.initialWL > 0) {
    ratio = (ticket.initialWL - ticket.currentWL) / ticket.initialWL;
  }

  const moved = ticket.initialWL - ticket.currentWL;
  let points = -10;
  let message = "";

  if (ratio >= 0.5) {
    points = 15;
    message = "Your WL moved up by " + moved + " places. That's a very good sign.";
  } else if (ratio >= 0.25) {
    points = 8;
    message = "Your WL moved up by " + moved + " places. That's a good sign.";
  } else if (ratio >= 0.1) {
    points = 3;
    message = "Your WL moved up by " + moved + " places. Some progress, keep watching.";
  } else if (ratio > 0) {
    points = -5;
    message = "Only " + moved + " place(s) moved so far. The queue is moving slowly.";
  } else {
    points = -10;
    message = "Your WL has not moved at all. That is not a good sign.";
  }

  return {
    key: "movement",
    label: "WL movement",
    points: points,
    type: points > 0 ? "positive" : (points < 0 ? "negative" : "neutral"),
    message: message
  };
}


/* ---------------------------------------------------------------------------
   4. FACTOR 3 - DAYS LEFT BEFORE THE JOURNEY
   More days means more time for the chart to clear the queue.
   --------------------------------------------------------------------------- */
function scoreDaysLeft(ticket) {
  const days = daysBetween(todayIso(), ticket.date);
  const safeDays = days < 0 ? 0 : days;

  let points = 0;
  let message = "";

  if (safeDays >= 15) {
    points = 10;
    message = safeDays + " days are left. There is plenty of time for the queue to clear.";
  } else if (safeDays >= 7) {
    points = 5;
    message = safeDays + " days are left. That is enough time to keep waiting.";
  } else if (safeDays >= 3) {
    points = 0;
    message = "Only " + safeDays + " days are left. Time is finishing, so watch closely.";
  } else if (safeDays >= 1) {
    points = -8;
    message = "Just " + safeDays + " day(s) left. Late cancellations are your only hope.";
  } else {
    points = -15;
    message = "The journey date has arrived. There is almost no room left to wait.";
  }

  return {
    key: "daysLeft",
    label: "Days left (" + safeDays + ")",
    points: points,
    type: points > 0 ? "positive" : (points < 0 ? "negative" : "neutral"),
    message: message
  };
}


/* ---------------------------------------------------------------------------
   5. FACTOR 4 - WL CATEGORY
   GNWL tickets clear first, TQWL tickets are the toughest.
   --------------------------------------------------------------------------- */
function scoreCategory(ticket) {
  let points = 8;
  let message = "GNWL is the friendliest category. Most seats go to this queue first.";

  if (ticket.category === "PQWL") {
    points = 2;
    message = "PQWL is a pooled quota, so the queue clears more slowly.";
  } else if (ticket.category === "RLWL") {
    points = -4;
    message = "RLWL is a remote location quota. Fewer seats are shared with this queue.";
  } else if (ticket.category === "TQWL") {
    points = -10;
    message = "TQWL (Tatkal) is the hardest queue. Very few seats are left for it.";
  }

  return {
    key: "category",
    label: "Category (" + ticket.category + ")",
    points: points,
    type: points > 0 ? "positive" : (points < 0 ? "negative" : "neutral"),
    message: message
  };
}


/* ---------------------------------------------------------------------------
   6. FACTOR 5 - ROUTE TREND  (simulated, from the train number)
   We use trainNumber % 3 so the same train always gives the same trend.
   --------------------------------------------------------------------------- */
function scoreRouteTrend(ticket) {
  const number = Number(ticket.trainNumber) || 0;
  const remainder = number % 3;

  let points = -8;
  let message = "This route is crowded on most days, so the queue clears slowly.";

  if (remainder === 0) {
    points = 5;
    message = "This route had many cancellations lately, so the queue can move faster.";
  } else if (remainder === 1) {
    points = 0;
    message = "Demand on this route is normal. No extra push either way.";
  }

  return {
    key: "route",
    label: "Route trend",
    points: points,
    type: points > 0 ? "positive" : (points < 0 ? "negative" : "neutral"),
    message: message
  };
}


/* ---------------------------------------------------------------------------
   7. FACTOR 6 - SEASON  (simulated, from the journey month and day)
   Holiday months and weekends bring more travellers, so the score goes down.
   --------------------------------------------------------------------------- */
function scoreSeason(ticket) {
  const date = parseIsoDate(ticket.date);
  const month = date.getMonth() + 1;          // 1 = January, 12 = December
  const day = date.getDay();                  // 0 = Sunday, 5 = Friday
  const busyMonth = (month === 3 || month === 5 || month === 6 || month === 10 || month === 11);
  const busyDay = (day === 5 || day === 0);

  let points = 2;
  let message = "This is a quieter travel period, which helps a little.";

  if (busyMonth || busyDay) {
    points = -6;
    message = "Holiday season or a weekend means more travellers, so the queue is slower.";
  }

  return {
    key: "season",
    label: "Season",
    points: points,
    type: points > 0 ? "positive" : (points < 0 ? "negative" : "neutral"),
    message: message
  };
}


/* ---------------------------------------------------------------------------
   8. RISK + VERDICT + ACT-BY DATE
   Score >= 70 -> good signs -> WAIT
   Score 40-69 -> uncertain -> WATCH (keep a backup ready)
   Score <  40 -> high risk -> SWITCH (book an alternative now)
   --------------------------------------------------------------------------- */
function getRisk(score) {
  // Turns a number into a level, a label and the CSS chip class.
  if (score >= 70) {
    return { risk: "good", riskLabel: "Good signs", chip: "chip-good" };
  }
  if (score >= 40) {
    return { risk: "uncertain", riskLabel: "Uncertain", chip: "chip-warn" };
  }
  return { risk: "high", riskLabel: "High risk", chip: "chip-bad" };
}

function getVerdict(score) {
  // The one-word advice the passenger came for.
  if (score >= 70) {
    return { verdict: "WAIT", note: "Waiting looks reasonable. Keep an eye on the chart." };
  }
  if (score >= 40) {
    return { verdict: "WATCH", note: "It can go either way. Keep a backup option ready." };
  }
  return { verdict: "SWITCH", note: "The signs are not good. Book another option now." };
}

function getActByDate(risk, journeyDate) {
  // high risk -> today, uncertain -> 3 days before, good -> 1 day before.
  // It is never earlier than today.
  let target = todayIso();

  if (risk === "good") {
    target = addDays(journeyDate, -1);
  } else if (risk === "uncertain") {
    target = addDays(journeyDate, -3);
  }

  if (daysBetween(todayIso(), target) < 0) {
    target = todayIso();
  }
  return target;
}


/* ---------------------------------------------------------------------------
   9. THE MAIN FUNCTION  calculateScore(ticket)
   Returns { score, risk, riskLabel, chip, verdict, verdictNote,
             actByDate, factors, summary }
   --------------------------------------------------------------------------- */
function calculateScore(ticket) {
  // Builds the 6 factors, adds their points to the base of 50, then clamps 5-95.
  const factors = [
    scoreCurrentWl(ticket),
    scoreMovement(ticket),
    scoreDaysLeft(ticket),
    scoreCategory(ticket),
    scoreRouteTrend(ticket),
    scoreSeason(ticket)
  ];

  let score = 50;                       // BASE SCORE: every ticket starts here
  for (let i = 0; i < factors.length; i++) {
    score = score + factors[i].points;
  }
  if (score < 5) score = 5;             // never show 0% or 100% - we cannot know
  if (score > 95) score = 95;

  const riskInfo = getRisk(score);
  const verdictInfo = getVerdict(score);
  const actByDate = getActByDate(riskInfo.risk, ticket.date);

  return {
    score: score,
    risk: riskInfo.risk,
    riskLabel: riskInfo.riskLabel,
    chip: riskInfo.chip,
    verdict: verdictInfo.verdict,
    verdictNote: verdictInfo.note,
    actByDate: actByDate,
    factors: factors,
    summary: buildSummary(score, riskInfo)
  };
}

function buildSummary(score, riskInfo) {
  // One friendly line that the result page and the chat use.
  let line = "Your score is " + score + " out of 95. ";
  if (riskInfo.risk === "good") {
    line = line + "The signs are in your favour, so waiting is a fair choice.";
  } else if (riskInfo.risk === "uncertain") {
    line = line + "It could go either way, so keep a backup ready.";
  } else {
    line = line + "The signs are weak, so a backup booking is safer.";
  }
  return line;
}


/* ---------------------------------------------------------------------------
   10. SHARED HONESTY TEXT  (used on the result and alternatives pages)
   --------------------------------------------------------------------------- */
const SCORE_DISCLAIMER =
  "This is an illustrative rule-based demo score, not a real railway probability. " +
  "It cannot promise that your ticket will be confirmed. Always check the official " +
  "railway app before travelling.";

const CHART_NOTE =
  "Chart is usually prepared a few hours before departure; do not wait for it if risk is high.";


/* ---------------------------------------------------------------------------
   11. EXTRA HELPERS used by the pages
   --------------------------------------------------------------------------- */
function getPositiveFactors(result) {
  // Only the factors that helped the score (used for green chat bubbles).
  const list = [];
  for (let i = 0; i < result.factors.length; i++) {
    if (result.factors[i].points > 0) {
      list.push(result.factors[i]);
    }
  }
  return list;
}

function getNegativeFactors(result) {
  // Only the factors that lowered the score (red / amber chat bubbles).
  const list = [];
  for (let i = 0; i < result.factors.length; i++) {
    if (result.factors[i].points < 0) {
      list.push(result.factors[i]);
    }
  }
  return list;
}

function getDaysToDecide(actByDate) {
  // "Decide within X days" for the verdict card.
  const days = daysBetween(todayIso(), actByDate);
  return days < 0 ? 0 : days;
}
