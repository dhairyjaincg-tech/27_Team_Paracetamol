/* ============================================================================
   my-tickets.js  -  Saved Tickets Dashboard Controller
   ============================================================================ */

let activeRiskFilter = "all";
let pendingDeleteId = null;

function miniRingHtml(score, risk) {
  const length = 163.36;
  const offset = length - (length * (score / 95));
  const colourClass = risk === "good" ? "" : risk;

  return '<svg class="mini-score" viewBox="0 0 64 64" aria-hidden="true">' +
      '<circle class="mini-track" cx="32" cy="32" r="26"></circle>' +
      '<circle class="mini-fill ' + colourClass + '" cx="32" cy="32" r="26" ' +
        'style="stroke-dasharray:' + length + ';stroke-dashoffset:' + offset + '"></circle>' +
      '<text class="mini-text" x="32" y="37" text-anchor="middle">' + score + '</text>' +
    '</svg>';
}

function ticketCardHtml(savedTicket, result) {
  const pnr = escapeHtml(savedTicket.pnr || "4128956321");
  return '<article class="ticket-card" data-card-id="' + savedTicket.id + '">' +
      '<div class="ticket-card-top">' +
        '<div>' +
          '<p class="tiny bold text-muted mono">PNR ' + pnr + '</p>' +
          '<h3>' + escapeHtml(savedTicket.trainNumber) + ' &middot; ' + escapeHtml(getTrainName(savedTicket.trainNumber)) + '</h3>' +
          '<p class="ticket-route">' + escapeHtml(savedTicket.from) + ' &rarr; ' + escapeHtml(savedTicket.to) + '</p>' +
        '</div>' +
        '<span class="badge ' + result.chip + '">' + result.riskLabel + '</span>' +
      '</div>' +
      '<div class="ticket-mid">' +
        miniRingHtml(result.score, result.risk) +
        '<div class="ticket-facts">' +
          '<p><strong>' + result.verdict + '</strong> verdict</p>' +
          '<p>' + escapeHtml(savedTicket.travelClass) + ' &middot; ' + escapeHtml(savedTicket.category) + '</p>' +
          '<p>' + savedTicket.initialWL + ' WL &rarr; ' + savedTicket.currentWL + ' WL</p>' +
        '</div>' +
      '</div>' +
      '<p class="ticket-meta">Journey ' + formatDate(savedTicket.date) +
        ' &middot; checked ' + timeAgo(savedTicket.savedAt) + '</p>' +
      '<div class="ticket-actions">' +
        '<button class="btn btn-primary btn-sm" type="button" data-action="recheck" data-id="' + savedTicket.id + '">Recheck</button>' +
        '<button class="btn btn-outline btn-sm" type="button" data-action="view" data-id="' + savedTicket.id + '">View</button>' +
        '<button class="btn btn-danger btn-sm" type="button" data-action="delete" data-id="' + savedTicket.id + '">Delete</button>' +
      '</div>' +
    '</article>';
}

function renderTickets() {
  const mine = getMyTickets();
  const grid = document.getElementById("ticketGrid");
  const emptyBox = document.getElementById("emptyState");
  const lead = document.getElementById("ticketsLead");

  let html = "";
  let shown = 0;

  mine.forEach(function (item) {
    const result = calculateScore(item);
    if (activeRiskFilter === "all" || result.risk === activeRiskFilter) {
      html += ticketCardHtml(item, result);
      shown += 1;
    }
  });

  grid.innerHTML = html;
  lead.textContent = mine.length === 0
    ? "Your saved tickets live in this browser only."
    : mine.length + " saved ticket" + (mine.length === 1 ? "" : "s") + " · " + shown + " shown";

  emptyBox.classList.toggle("hide", shown > 0);
  if (shown === 0) {
    document.getElementById("emptyTitle").textContent =
      mine.length === 0 ? "No saved tickets yet" : "Nothing in this filter";
    document.getElementById("emptyText").textContent =
      mine.length === 0
        ? 'Check a PNR and press "Save Ticket" to keep it here for quick rechecks.'
        : "No saved ticket has this risk right now. Try the All filter.";
  }
}

function recheckTicket(ticketId) {
  const savedTicket = findTicket(ticketId);
  if (!savedTicket) return;
  const result = calculateScore(savedTicket);
  savedTicket.savedAt = Date.now();
  updateTicket(savedTicket);
  showToast("Rechecked: score " + result.score + " (" + result.riskLabel + ")", "good");
  renderTickets();
}

function viewTicket(ticketId) {
  const savedTicket = findTicket(ticketId);
  if (!savedTicket) return;
  storeTicketForResult(savedTicket);
  window.location.href = "../result/result.html";
}

function askDelete(ticketId) {
  const savedTicket = findTicket(ticketId);
  pendingDeleteId = ticketId;
  if (savedTicket) {
    document.getElementById("deleteText").textContent =
      "Delete PNR " + (savedTicket.pnr || savedTicket.trainNumber) + " (" + savedTicket.from + " → " + savedTicket.to + ")? This cannot be undone.";
  }
  document.getElementById("deleteModal").classList.add("open");
}

function confirmDelete() {
  if (!pendingDeleteId) return;
  const card = document.querySelector('[data-card-id="' + pendingDeleteId + '"]');
  deleteTicket(pendingDeleteId);
  document.getElementById("deleteModal").classList.remove("open");

  if (card) {
    card.style.maxHeight = card.offsetHeight + "px";
    card.classList.add("removing");
  }

  pendingDeleteId = null;
  showToast("Ticket deleted.", "bad");
  setTimeout(renderTickets, 340);
}

document.addEventListener("DOMContentLoaded", function () {
  if (requireLogin() === false) return;
  renderTickets();

  document.getElementById("ticketGrid").addEventListener("click", function (event) {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const action = button.getAttribute("data-action");
    const id = button.getAttribute("data-id");
    if (action === "recheck") recheckTicket(id);
    if (action === "view") viewTicket(id);
    if (action === "delete") askDelete(id);
  });

  const chips = document.querySelectorAll(".filter-chip");
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      chips.forEach(function (c) { c.classList.remove("active"); });
      chip.classList.add("active");
      activeRiskFilter = chip.getAttribute("data-filter");
      renderTickets();
    });
  });

  const closeDeleteModal = function () {
    pendingDeleteId = null;
    document.getElementById("deleteModal").classList.remove("open");
  };

  document.getElementById("deleteCancel").addEventListener("click", closeDeleteModal);
  document.getElementById("deleteConfirm").addEventListener("click", confirmDelete);
  document.getElementById("deleteModal").addEventListener("click", function (event) {
    if (event.target.id === "deleteModal") closeDeleteModal();
  });
});
