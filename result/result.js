/* ============================================================================
   result.js  -  Result Dashboard Renderer & What-If Simulator
   ============================================================================ */

const RING_LENGTH = 502.65;
let ticket = null;
let currentResult = null;
let ticketSaved = false;


/* ---------------------------------------------------------------------------
   1. SUMMARY BAR
   --------------------------------------------------------------------------- */
function summaryItem(label, value) {
  return '<div class="summary-item"><span>' + label + '</span><strong>' + value + '</strong></div>';
}

function renderSummary() {
  const days = daysBetween(todayIso(), ticket.date);
  const daysText = days < 0 ? "Journey date passed" : (days === 0 ? "Today" : days + " days left");
  const pnrText = escapeHtml(ticket.pnr || "4128956321");

  document.getElementById("summaryBar").innerHTML =
    summaryItem("PNR Number", '<span class="mono">' + pnrText + "</span>") +
    summaryItem("Train", escapeHtml(ticket.trainNumber) + " &middot; " + escapeHtml(getTrainName(ticket.trainNumber))) +
    summaryItem("Route", escapeHtml(ticket.from) + " &rarr; " + escapeHtml(ticket.to)) +
    summaryItem("Journey date", formatDate(ticket.date)) +
    summaryItem("Class / quota", escapeHtml(ticket.travelClass) + " &middot; " + escapeHtml(ticket.category)) +
    summaryItem("Time left", daysText);
}


/* ---------------------------------------------------------------------------
   2. SCORE RING & VERDICT
   --------------------------------------------------------------------------- */
function paintRingEmpty(risk) {
  const fill = document.getElementById("ringFill");
  fill.setAttribute("class", "ring-fill ring-" + risk);
  fill.style.strokeDasharray = RING_LENGTH;
  fill.style.strokeDashoffset = RING_LENGTH;
}

function paintRing(score, risk) {
  const fill = document.getElementById("ringFill");
  fill.setAttribute("class", "ring-fill ring-" + risk);
  fill.style.strokeDasharray = RING_LENGTH;
  fill.style.strokeDashoffset = RING_LENGTH - (RING_LENGTH * (score / 95));
}

function countRingNumber(score) {
  const box = document.getElementById("ringScore");
  let current = 0;
  box.textContent = "0";
  const step = Math.max(1, Math.round(score / 24));

  const timer = setInterval(function () {
    current = Math.min(score, current + step);
    box.textContent = current;
    if (current >= score) clearInterval(timer);
  }, 28);
}

function renderRiskInfo(result) {
  const chip = document.getElementById("riskChip");
  const text = document.getElementById("riskText");
  chip.className = "badge risk-chip " + result.chip;
  chip.textContent = result.riskLabel;

  if (result.risk === "good") text.textContent = "The signs are in your favour.";
  else if (result.risk === "uncertain") text.textContent = "It could go either way, so stay alert.";
  else text.textContent = "The signs are weak. A backup plan is safer.";
}

function renderVerdict(result) {
  const card = document.getElementById("verdictCard");
  card.className = "card verdict-card verdict-" + result.risk;

  document.getElementById("verdictWord").textContent = result.verdict;
  document.getElementById("verdictNote").textContent = result.verdictNote;
  document.getElementById("actByDate").textContent = formatDate(result.actByDate);

  const days = getDaysToDecide(result.actByDate);
  document.getElementById("decideDays").textContent = days === 0 ? "Today" : (days === 1 ? "1 day" : days + " days");
  document.getElementById("chartNote").textContent = CHART_NOTE;
}


/* ---------------------------------------------------------------------------
   3. INFO TILES & WARNING BANNER
   --------------------------------------------------------------------------- */
function tileHtml(label, value, note) {
  return '<div class="tile"><span class="tile-label">' + label + '</span>' +
         '<span class="tile-value">' + value + '</span>' +
         '<span class="tile-note">' + note + '</span></div>';
}

function renderTiles(scoreTicket) {
  const moved = scoreTicket.initialWL - scoreTicket.currentWL;
  const days = Math.max(0, daysBetween(todayIso(), scoreTicket.date));
  const movementText = moved > 0 ? "+" + moved : String(moved);

  document.getElementById("tiles").innerHTML =
    tileHtml("Initial WL", scoreTicket.initialWL, "when booked") +
    tileHtml("Current WL", scoreTicket.currentWL, "current queue") +
    tileHtml("Movement", movementText, moved > 0 ? "places cleared" : "no movement yet") +
    tileHtml("Days left", days, "until journey");
}

function renderWarning(result) {
  const banner = document.getElementById("warningBanner");
  banner.className = "warning-banner filled warn-" + result.risk;

  let title = "Good signs";
  let message = "Your ticket is moving in the right direction. Waiting is a fair choice - check again tomorrow.";
  let action = "";

  if (result.risk === "uncertain") {
    title = "Uncertain - keep a backup ready";
    message = "This one can go either way. Note the Act-By date and keep one alternative open.";
    action = '<a class="btn btn-outline" href="../alternatives/alternatives.html">See alternatives</a>';
  }

  if (result.risk === "high") {
    title = "High risk - do not wait for the chart";
    message = "The queue is long and time is short. Booking an alternative now is the safer decision.";
    action = '<span class="btn-go-wrap"><a class="btn-go alert" href="../alternatives/alternatives.html">' +
             'Book Alternative Now <span class="btn-icon">' + ICONS.arrow + '</span></a></span>';
  }

  banner.innerHTML =
    '<div class="warning-inner"><div class="warning-text">' +
    '<strong>' + title + '</strong><p>' + message + '</p></div>' + action + '</div>';
}


/* ---------------------------------------------------------------------------
   4. TICKET TALKS (CHAT BUBBLES WITH SVG ICONS)
   --------------------------------------------------------------------------- */
function buildChatMessages(result) {
  const messages = [{
    tone: "chat-neutral",
    iconSvg: ICONS.info,
    text: "Hi! I checked PNR " + (ticket.pnr || "4128956321") + " on train " + ticket.trainNumber +
          " (" + ticket.travelClass + "). You started at WL " + ticket.initialWL + " and are currently at WL " + ticket.currentWL + "."
  }];

  result.factors.forEach(function (factor) {
    let tone = "chat-neutral";
    let iconSvg = ICONS.info;
    let pointsText = "no change";

    if (factor.points > 0) {
      tone = "chat-good";
      iconSvg = ICONS.checkCircle;
      pointsText = "+" + factor.points + " pts";
    } else if (factor.points < 0) {
      tone = "chat-bad";
      iconSvg = ICONS.alert;
      pointsText = factor.points + " pts";
    }

    messages.push({ tone: tone, iconSvg: iconSvg, text: factor.message + " (" + pointsText + ")" });
  });

  messages.push({
    tone: "chat-final",
    iconSvg: ICONS.arrow,
    text: "My verdict: " + result.verdict + ". " + result.verdictNote +
          " Your Act-By date is " + formatDate(result.actByDate) + "."
  });

  return messages;
}

function makeBubble(message) {
  const bubble = document.createElement("div");
  bubble.className = "chat-bubble " + message.tone;

  const icon = document.createElement("span");
  icon.className = "chat-icon";
  icon.innerHTML = message.iconSvg;

  const text = document.createElement("p");
  text.textContent = message.text;

  bubble.appendChild(icon);
  bubble.appendChild(text);
  return bubble;
}

function showNextBubble(list, messages, index) {
  if (index >= messages.length) return;

  const typing = document.createElement("div");
  typing.className = "chat-bubble chat-typing";
  typing.innerHTML = "<span></span><span></span><span></span>";
  list.appendChild(typing);
  list.scrollTop = list.scrollHeight;

  setTimeout(function () {
    typing.remove();
    list.appendChild(makeBubble(messages[index]));
    list.scrollTop = list.scrollHeight;
    showNextBubble(list, messages, index + 1);
  }, 420);
}

function renderChat(result) {
  const list = document.getElementById("chatList");
  list.innerHTML = "";
  showNextBubble(list, buildChatMessages(result), 0);
}


/* ---------------------------------------------------------------------------
   5. FACTOR BREAKDOWN & WHAT-IF SLIDER
   --------------------------------------------------------------------------- */
function factorRowHtml(factor) {
  const positive = factor.points > 0;
  const negative = factor.points < 0;
  const barClass = positive ? "bar-good" : (negative ? "bar-bad" : "bar-neutral");
  const textClass = positive ? "text-good" : (negative ? "text-bad" : "text-muted");
  const sign = positive ? "+" : "";

  return '<div class="factor-row">' +
           '<div class="factor-top"><span class="factor-label">' + factor.label + '</span>' +
           '<strong class="' + textClass + ' mono">' + sign + factor.points + '</strong></div>' +
           '<div class="factor-bar"><span class="' + barClass + '" data-points="' + factor.points + '"></span></div>' +
           '<p class="factor-msg">' + factor.message + '</p>' +
         '</div>';
}

function growFactorBars() {
  setTimeout(function () {
    document.querySelectorAll(".factor-bar > span").forEach(function (bar) {
      const points = Math.abs(Number(bar.getAttribute("data-points")));
      const width = points > 0 ? Math.min(100, (points / 30) * 100) : 6;
      bar.style.width = width + "%";
    });
  }, 80);
}

function renderFactors(result) {
  document.getElementById("factorList").innerHTML = result.factors.map(factorRowHtml).join("");

  const totalPoints = result.factors.reduce(function (sum, f) { return sum + f.points; }, 0);
  document.getElementById("scoreTotal").textContent =
    "Base score 50 " + (totalPoints >= 0 ? "+ " : "- ") + Math.abs(totalPoints) +
    " points from 6 factors = " + result.score + " (clamped 5 to 95).";

  growFactorBars();
}

function setupWhatIf() {
  const slider = document.getElementById("whatIfSlider");
  const maxWl = Math.max(2, ticket.initialWL);

  slider.min = 1;
  slider.max = maxWl;
  slider.value = ticket.currentWL;

  document.getElementById("whatIfValue").textContent = ticket.currentWL;
  document.getElementById("sliderMaxLabel").textContent = "WL " + maxWl;
  document.getElementById("whatIfScore").textContent = currentResult.score;
  document.getElementById("whatIfRisk").textContent = currentResult.riskLabel;
  document.getElementById("whatIfVerdict").textContent = currentResult.verdict;

  slider.addEventListener("input", handleWhatIfChange);
}

function handleWhatIfChange() {
  const newWl = Number(document.getElementById("whatIfSlider").value);
  document.getElementById("whatIfValue").textContent = newWl;

  const testTicket = Object.assign({}, ticket, { currentWL: newWl });
  const result = calculateScore(testTicket);

  paintRing(result.score, result.risk);
  document.getElementById("ringScore").textContent = result.score;
  renderRiskInfo(result);
  renderVerdict(result);
  renderTiles(testTicket);
  renderWarning(result);
  renderFactors(result);
  renderGraphFor(testTicket, false);
  renderActions(result);

  document.getElementById("whatIfScore").textContent = result.score;
  document.getElementById("whatIfRisk").textContent = result.riskLabel;
  document.getElementById("whatIfVerdict").textContent = result.verdict;
}


/* ---------------------------------------------------------------------------
   6. WAITING LIST GRAPH
   --------------------------------------------------------------------------- */
const GRAPH_W = 620, GRAPH_H = 220, PAD_L = 46, PAD_R = 20, PAD_T = 18, PAD_B = 30;

function buildHistory(sourceTicket) {
  const history = [];
  const steps = 7;
  for (let i = 0; i < steps; i++) {
    const part = i / (steps - 1);
    let val = sourceTicket.initialWL - (sourceTicket.initialWL - sourceTicket.currentWL) * part;
    val = Math.max(0, Math.round(val + (((i * 7) % 3) - 1)));
    history.push(val);
  }
  return history;
}

function buildProjection(sourceTicket, history) {
  const projection = [];
  const lastVal = history[history.length - 1];
  const perDay = Math.max(0, Math.round((sourceTicket.initialWL - sourceTicket.currentWL) / 6));
  for (let i = 1; i <= 3; i++) {
    projection.push(Math.max(0, lastVal - perDay * i));
  }
  return projection;
}

function graphX(index, totalPoints) {
  return PAD_L + (index / (totalPoints - 1)) * (GRAPH_W - PAD_L - PAD_R);
}

function graphY(value, maxValue) {
  return GRAPH_H - PAD_B - (value / maxValue) * (GRAPH_H - PAD_T - PAD_B);
}

function renderGraphFor(sourceTicket, animate) {
  const history = buildHistory(sourceTicket);
  const projection = buildProjection(sourceTicket, history);
  const totalPoints = history.length + projection.length;
  const maxValue = Math.max(sourceTicket.initialWL, 5);
  const svg = document.getElementById("wlGraph");

  let markup = "";
  for (let step = 0; step <= 2; step++) {
    const val = Math.round((maxValue / 2) * (2 - step));
    const y = graphY(val, maxValue);
    markup += '<line class="graph-grid-line" x1="' + PAD_L + '" y1="' + y + '" x2="' + (GRAPH_W - PAD_R) + '" y2="' + y + '"></line>';
    markup += '<text class="graph-axis-text" x="8" y="' + (y + 4) + '">WL ' + val + '</text>';
  }

  const solid = history.map(function (v, i) { return graphX(i, totalPoints) + "," + graphY(v, maxValue); }).join(" ");
  markup += '<polyline class="graph-line" points="' + solid + '"></polyline>';

  const dottedPoints = [graphX(history.length - 1, totalPoints) + "," + graphY(history[history.length - 1], maxValue)]
    .concat(projection.map(function (v, i) { return graphX(history.length + i, totalPoints) + "," + graphY(v, maxValue); }))
    .join(" ");
  markup += '<polyline class="graph-projection" points="' + dottedPoints + '"></polyline>';

  const todayX = graphX(history.length - 1, totalPoints);
  const todayY = graphY(history[history.length - 1], maxValue);
  markup += '<circle class="graph-dot" cx="' + todayX + '" cy="' + todayY + '" r="5"></circle>';
  markup += '<line class="graph-today" x1="' + todayX + '" y1="' + PAD_T + '" x2="' + todayX + '" y2="' + (GRAPH_H - PAD_B) + '"></line>';

  const endX = graphX(totalPoints - 1, totalPoints);
  markup += '<text class="graph-label" x="' + PAD_L + '" y="' + (GRAPH_H - 8) + '">6 days ago</text>';
  markup += '<text class="graph-label" x="' + todayX + '" y="' + (GRAPH_H - 8) + '" text-anchor="middle">today</text>';
  markup += '<text class="graph-label" x="' + endX + '" y="' + (GRAPH_H - 8) + '" text-anchor="end">+3 days</text>';

  svg.innerHTML = markup;
  if (animate) animateGraphLine();
}

function animateGraphLine() {
  const line = document.querySelector(".graph-line");
  if (!line || !line.getTotalLength) return;
  const length = line.getTotalLength();
  line.style.strokeDasharray = length;
  line.style.strokeDashoffset = length;
  setTimeout(function () { line.style.strokeDashoffset = 0; }, 180);
}


/* ---------------------------------------------------------------------------
   7. ACTION BUTTONS
   --------------------------------------------------------------------------- */
function renderActions(result) {
  const holder = document.getElementById("resultActions");
  const saveLabel = ticketSaved ? "Saved" : "Save Ticket";
  const saveDisabled = ticketSaved ? " disabled" : "";

  let leftHtml = '<div class="result-actions-group">';
  if (result.risk === "high") {
    leftHtml += '<span class="btn-go-wrap"><a class="btn-go alert" href="../alternatives/alternatives.html">' +
                'Book Alternative Now <span class="btn-icon">' + ICONS.arrow + '</span></a></span>';
  } else {
    leftHtml += '<a class="btn btn-outline" href="../alternatives/alternatives.html">View Alternatives</a>';
  }
  leftHtml += '</div>';

  const rightHtml =
    '<div class="result-actions-group">' +
      '<button class="btn btn-primary" type="button" id="saveTicketBtn"' + saveDisabled + '>' + ICONS.bookmark + ' ' + saveLabel + '</button>' +
      '<a class="btn btn-soft" href="../check/check.html">Check Another PNR</a>' +
    '</div>';

  holder.innerHTML = leftHtml + rightHtml;
  document.getElementById("saveTicketBtn").addEventListener("click", handleSaveTicket);
}

function handleSaveTicket() {
  if (!isLoggedIn()) {
    showToast("Please log in to save this ticket.", "warn");
    setTimeout(function () { window.location.href = "../login/login.html"; }, 900);
    return;
  }

  if (saveTicket(ticket) === false) {
    showToast("Could not save. Browser storage may be full.", "bad");
    return;
  }

  ticketSaved = true;
  const button = document.getElementById("saveTicketBtn");
  button.innerHTML = ICONS.checkCircle + " Saved";
  button.disabled = true;
  showToast("Ticket saved. Open My Tickets to recheck it.", "good");
}


/* ---------------------------------------------------------------------------
   8. INIT
   --------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  ticket = getTicketForResult();
  if (!ticket) {
    window.location.href = "../check/check.html";
    return;
  }

  currentResult = calculateScore(ticket);
  renderSummary();

  paintRingEmpty(currentResult.risk);
  countRingNumber(currentResult.score);
  setTimeout(function () { paintRing(currentResult.score, currentResult.risk); }, 180);

  renderRiskInfo(currentResult);
  renderVerdict(currentResult);
  renderTiles(ticket);
  renderWarning(currentResult);
  renderChat(currentResult);
  renderFactors(currentResult);
  setupWhatIf();
  renderGraphFor(ticket, true);
  renderActions(currentResult);

  document.getElementById("disclaimer").textContent = SCORE_DISCLAIMER;
});
