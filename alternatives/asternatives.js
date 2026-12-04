/* ============================================================================
   alternatives.js  -  Direct Trains, Buses & Connecting Split Paths
   ============================================================================ */

let checkedTicket = null;
let activeFilter = "all";

function formatFare(amount) {
  return "₹" + Number(amount).toLocaleString("en-IN");
}

function durationToMinutes(text) {
  const parts = text.split("h");
  const hours = Number(parts[0]) || 0;
  const minutes = Number((parts[1] || "").replace("m", "").trim()) || 0;
  return hours * 60 + minutes;
}

function currentOptions() {
  const from = checkedTicket ? checkedTicket.from : "Mumbai";
  const to = checkedTicket ? checkedTicket.to : "Delhi";
  return getAlternatives(from, to);
}

function toggleEmptyState(show) {
  document.getElementById("emptyState").classList.toggle("hide", !show);
  document.getElementById("altContent").classList.toggle("hide", show);
}

function renderRouteLine() {
  const summary = document.getElementById("altSummary");
  if (!checkedTicket) {
    summary.textContent = "Check a PNR first, or preview sample direct and connecting options below.";
    return;
  }
  const pnrPrefix = checkedTicket.pnr ? "PNR " + checkedTicket.pnr + " · " : "";
  summary.textContent = pnrPrefix + checkedTicket.from + " → " + checkedTicket.to + " · " +
    formatDate(checkedTicket.date) + " · " + checkedTicket.travelClass;
}

function moveIndicator(button) {
  const indicator = document.getElementById("tabIndicator");
  if (!indicator || !button) return;
  indicator.style.width = button.offsetWidth + "px";
  indicator.style.transform = "translateX(" + (button.offsetLeft - 4) + "px)";
}

function setupTabs() {
  const tabs = document.getElementById("altTabs");
  const buttons = tabs.querySelectorAll(".tab-button");

  tabs.addEventListener("click", function (event) {
    const button = event.target.closest(".tab-button");
    if (!button) return;

    buttons.forEach(function (btn) {
      btn.classList.remove("active");
      btn.setAttribute("aria-selected", "false");
    });
    button.classList.add("active");
    button.setAttribute("aria-selected", "true");

    activeFilter = button.getAttribute("data-filter");
    moveIndicator(button);
    renderList();
  });

  setTimeout(function () {
    moveIndicator(tabs.querySelector(".tab-button.active"));
  }, 50);
}

function getVisibleList() {
  const filtered = currentOptions().filter(function (item) {
    return activeFilter === "all" || item.kind === activeFilter;
  });

  const sortBy = document.getElementById("sortSelect").value;
  filtered.sort(function (a, b) {
    if (sortBy === "cheapest") return a.fare - b.fare;
    if (sortBy === "shortest") return durationToMinutes(a.duration) - durationToMinutes(b.duration);
    return String(a.dep).localeCompare(String(b.dep));
  });
  return filtered;
}

function connectingLegsHtml(item) {
  const leg1Bus = item.leg1.mode === "bus";
  const leg2Bus = item.leg2.mode === "bus";

  return '' +
    '<div class="split-legs">' +
      '<div class="split-leg">' +
        '<span class="split-leg-left">' +
          '<span class="split-leg-badge' + (leg1Bus ? " is-bus" : "") + '">' + (leg1Bus ? "Bus" : "Train") + '</span>' +
          '<span class="split-leg-route">' + escapeHtml(item.leg1.route) + '</span>' +
        '</span>' +
        '<span class="split-leg-time">' + item.leg1.time + '</span>' +
      '</div>' +
      '<div class="split-layover">' + escapeHtml(item.layover) + '</div>' +
      '<div class="split-leg">' +
        '<span class="split-leg-left">' +
          '<span class="split-leg-badge' + (leg2Bus ? " is-bus" : "") + '">' + (leg2Bus ? "Bus" : "Train") + '</span>' +
          '<span class="split-leg-route">' + escapeHtml(item.leg2.route) + '</span>' +
        '</span>' +
        '<span class="split-leg-time">' + item.leg2.time + '</span>' +
      '</div>' +
    '</div>';
}

function cardHtml(item, index) {
  const isBus = item.kind === "bus";
  const isSplit = item.kind === "connecting";
  const icon = isSplit ? ICONS.split : (isBus ? ICONS.bus : ICONS.train);
  const iconClass = isSplit ? " is-split" : (isBus ? " is-bus" : "");
  const fromName = checkedTicket ? checkedTicket.from : "Origin";
  const toName = checkedTicket ? checkedTicket.to : "Destination";
  const delayStyle = ' style="animation-delay:' + (index * 45) + 'ms"';

  const middleBlock = isSplit
    ? connectingLegsHtml(item)
    : '<div class="alt-times">' +
        '<div class="alt-time-block"><strong>' + item.dep + '</strong><span>' + escapeHtml(fromName) + '</span></div>' +
        '<div class="alt-middle"><span class="alt-line"></span><small>' + item.duration + '</small></div>' +
        '<div class="alt-time-block" style="text-align:right"><strong>' + item.arr + '</strong><span>' + escapeHtml(toName) + '</span></div>' +
      '</div>';

  const metaTags = isSplit
    ? '<li class="tag-good">' + escapeHtml(item.tag) + ' &middot; ' + item.duration + '</li>'
    : '<li>' + escapeHtml(item.seat) + '</li>';

  return '<article class="alt-card' + (isSplit ? " is-connecting" : "") + '"' + delayStyle + '>' +
      '<div class="alt-card-head">' +
        '<span class="alt-icon' + iconClass + '" aria-hidden="true">' + icon + '</span>' +
        '<div><h3>' + escapeHtml(item.name) + '</h3><p class="small">' + escapeHtml(item.number) + ' &middot; ' + escapeHtml(item.type) + '</p></div>' +
        '<span class="badge badge-sim">Simulated</span>' +
      '</div>' +
      middleBlock +
      '<ul class="alt-meta">' +
        metaTags +
        '<li class="fare">' + formatFare(item.fare) + '</li>' +
      '</ul>' +
      '<button class="btn btn-primary" type="button" data-id="' + item.id + '">Explore Alternative</button>' +
    '</article>';
}

function renderList() {
  const list = getVisibleList();
  document.getElementById("altGrid").innerHTML = list.map(cardHtml).join("");
  document.getElementById("altCount").textContent =
    list.length + (list.length === 1 ? " option found" : " options found") + " · simulated sample data";
  document.getElementById("noResults").classList.toggle("hide", list.length > 0);
}

function openModal(item) {
  document.getElementById("altModalTitle").textContent = item.name;
  const isSplit = item.kind === "connecting";

  let detailsHtml =
    '<div class="modal-row"><span>Type</span><strong>' + escapeHtml(item.type) + '</strong></div>' +
    '<div class="modal-row"><span>Service code</span><strong>' + escapeHtml(item.number) + '</strong></div>' +
    '<div class="modal-row"><span>Total window</span><strong>' + item.dep + ' &rarr; ' + item.arr + ' (' + item.duration + ')</strong></div>' +
    '<div class="modal-row"><span>Class / seat</span><strong>' + escapeHtml(item.seat) + '</strong></div>' +
    '<div class="modal-row"><span>Sample fare</span><strong>' + formatFare(item.fare) + '</strong></div>';

  if (isSplit) {
    detailsHtml +=
      '<div class="modal-leg-box">' +
        '<strong>Leg 1: ' + escapeHtml(item.leg1.label) + '</strong>' +
        '<span>' + escapeHtml(item.leg1.route) + ' &middot; ' + item.leg1.time + ' (' + escapeHtml(item.leg1.seat) + ')</span>' +
      '</div>' +
      '<div class="modal-leg-box">' +
        '<strong>Transfer: ' + escapeHtml(item.layover) + '</strong>' +
      '</div>' +
      '<div class="modal-leg-box">' +
        '<strong>Leg 2: ' + escapeHtml(item.leg2.label) + '</strong>' +
        '<span>' + escapeHtml(item.leg2.route) + ' &middot; ' + item.leg2.time + ' (' + escapeHtml(item.leg2.seat) + ')</span>' +
      '</div>';
  }

  detailsHtml += '<p class="modal-note">Demo only: live ticket booking is not integrated. Values shown are simulated sample schedules.</p>';
  document.getElementById("altModalBody").innerHTML = detailsHtml;
  document.getElementById("altModal").classList.add("open");
}

function closeModal() {
  document.getElementById("altModal").classList.remove("open");
}

function setupModal() {
  const modal = document.getElementById("altModal");
  document.getElementById("altModalClose").addEventListener("click", closeModal);
  document.getElementById("altModalOkay").addEventListener("click", closeModal);
  modal.addEventListener("click", function (event) {
    if (event.target === modal) closeModal();
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeModal();
  });
}

function showAlternativesView() {
  toggleEmptyState(false);
  renderRouteLine();
  setupTabs();
  setupModal();
  renderList();
}

document.addEventListener("DOMContentLoaded", function () {
  checkedTicket = getTicketForResult();
  renderRouteLine();

  document.getElementById("sortSelect").addEventListener("change", renderList);

  document.getElementById("altGrid").addEventListener("click", function (event) {
    const button = event.target.closest("button[data-id]");
    if (!button) return;
    const match = currentOptions().find(function (item) {
      return item.id === button.getAttribute("data-id");
    });
    if (match) openModal(match);
  });

  window.addEventListener("resize", function () {
    moveIndicator(document.querySelector(".tab-button.active"));
  });

  const previewBtn = document.getElementById("previewRouteBtn");
  if (previewBtn) {
    previewBtn.addEventListener("click", function () {
      checkedTicket = getSampleTicket();
      storeTicketForResult(checkedTicket);
      showAlternativesView();
      showToast("Previewing sample Mumbai → Delhi direct & connecting routes.", "good");
    });
  }

  if (!checkedTicket) {
    toggleEmptyState(true);
    return;
  }

  showAlternativesView();
});
