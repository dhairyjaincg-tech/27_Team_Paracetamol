/* ============================================================================
   check.js  -  10-Digit PNR Lookup, Demo Presets & Live Snapshot
   ============================================================================ */

function isTenDigits(value) {
  if (value.length !== 10) return false;
  for (let i = 0; i < value.length; i++) {
    if (value[i] < "0" || value[i] > "9") return false;
  }
  return true;
}

function checkPnrValue(value) {
  if (!value) return "Please enter your 10-digit PNR number.";
  for (let i = 0; i < value.length; i++) {
    if (value[i] < "0" || value[i] > "9") return "PNR number can only contain digits.";
  }
  if (value.length !== 10) return "PNR number must be exactly 10 digits.";
  return "";
}

function updateCounterAndSnapshot() {
  const input = document.getElementById("pnrNumber");
  const clean = input.value.replace(/\D/g, "").slice(0, 10);
  if (input.value !== clean) input.value = clean;

  const counter = document.getElementById("pnrCounter");
  counter.textContent = clean.length + " / 10";
  counter.classList.toggle("is-ready", clean.length === 10);

  // Sync active highlight on demo PNR cards
  document.querySelectorAll(".demo-pnr-card").forEach(function (card) {
    card.classList.toggle("active", card.dataset.pnr === clean);
  });

  const snapshot = document.getElementById("pnrSnapshot");
  if (!isTenDigits(clean)) {
    snapshot.classList.add("hide");
    return;
  }

  const resolved = lookupTicketByPnr(clean);
  document.getElementById("snapshotTag").textContent = resolved.isDemoPreset
    ? "Demo PNR · " + resolved.hintLabel
    : "Simulated PNR Lookup";

  document.getElementById("snapshotGrid").innerHTML =
    '<div class="snapshot-item"><span>Train</span><strong>' + escapeHtml(resolved.trainNumber) + ' &middot; ' + escapeHtml(getTrainName(resolved.trainNumber)) + '</strong></div>' +
    '<div class="snapshot-item"><span>Route</span><strong>' + escapeHtml(resolved.from) + ' &rarr; ' + escapeHtml(resolved.to) + '</strong></div>' +
    '<div class="snapshot-item"><span>Date</span><strong>' + formatDate(resolved.date) + '</strong></div>' +
    '<div class="snapshot-item"><span>Class / Quota</span><strong>' + escapeHtml(resolved.travelClass) + ' &middot; ' + escapeHtml(resolved.category) + '</strong></div>' +
    '<div class="snapshot-item"><span>Initial WL</span><strong>WL ' + resolved.initialWL + '</strong></div>' +
    '<div class="snapshot-item"><span>Current WL</span><strong>WL ' + resolved.currentWL + '</strong></div>';

  snapshot.classList.remove("hide");
}

function validatePnrInput() {
  const input = document.getElementById("pnrNumber");
  const message = checkPnrValue(input.value.trim());
  showFieldError(input, message);
  return message === "";
}

function selectDemoPnr(pnr) {
  const input = document.getElementById("pnrNumber");
  input.value = pnr;
  showFieldError(input, "");
  updateCounterAndSnapshot();
  showToast("Demo PNR " + pnr + " loaded. Press Check PNR Status.", "good");
}

function handleSubmit(event) {
  event.preventDefault();
  const input = document.getElementById("pnrNumber");

  if (!validatePnrInput()) {
    showToast("Please enter a valid 10-digit PNR number.", "bad");
    shakeField(input);
    input.focus();
    return;
  }

  const resolvedTicket = lookupTicketByPnr(input.value.trim());
  const button = document.getElementById("analyseBtn");
  const analysingBox = document.getElementById("analysingBox");

  setButtonLoading(button, true);
  analysingBox.classList.remove("hide");

  setTimeout(function () {
    storeTicketForResult(resolvedTicket);
    window.location.href = "../result/result.html";
  }, 750);
}

document.addEventListener("DOMContentLoaded", function () {
  const input = document.getElementById("pnrNumber");
  const form = document.getElementById("checkForm");

  input.addEventListener("input", function () {
    updateCounterAndSnapshot();
    if (input.value.length === 10) showFieldError(input, "");
  });

  input.addEventListener("blur", function () {
    if (input.value.trim() !== "") validatePnrInput();
  });

  form.addEventListener("submit", handleSubmit);

  document.getElementById("sampleBtn").addEventListener("click", function () {
    selectDemoPnr(SAMPLE_TICKET.pnr);
  });

  document.querySelectorAll(".demo-pnr-card").forEach(function (card) {
    card.addEventListener("click", function () {
      selectDemoPnr(card.dataset.pnr);
    });
  });

  updateCounterAndSnapshot();
});
