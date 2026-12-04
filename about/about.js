/* ============================================================================
   about.js  -  Renders the 6 Rule-Engine Factor Cards with Vector Icons
   ============================================================================ */

const SCORE_FACTORS = [
  {
    icon: function () { return ICONS.gauge; },
    tone: "",
    title: "Current WL",
    text: "A shorter queue is easier to clear. We adjust by travel class because 1A has far fewer berths than SL.",
    weight: "up to +30"
  },
  {
    icon: function () { return ICONS.trendUp; },
    tone: "is-good",
    title: "WL movement",
    text: "Moving from WL 24 to WL 14 proves cancellations are actively clearing the queue.",
    weight: "up to +15"
  },
  {
    icon: function () { return ICONS.calendar; },
    tone: "",
    title: "Days left",
    text: "More days before departure leaves room for cancellations; same-day journeys have minimal room.",
    weight: "up to +10"
  },
  {
    icon: function () { return ICONS.ticket; },
    tone: "is-accent",
    title: "WL category",
    text: "GNWL clears first for most seats. PQWL is pooled, RLWL is remote, and TQWL is the hardest queue.",
    weight: "+8 to -10"
  },
  {
    icon: function () { return ICONS.route; },
    tone: "is-warn",
    title: "Route trend",
    text: "A deterministic route signal derived from the train number representing busy vs high-cancellation corridors.",
    weight: "+5 to -8"
  },
  {
    icon: function () { return ICONS.cloudSun; },
    tone: "",
    title: "Season & day",
    text: "Peak holiday months and weekend departures (Fri/Sun) carry heavier passenger load and slower movement.",
    weight: "+2 to -6"
  }
];

function factorCardHtml(factor) {
  return '<article class="card card-hover reveal">' +
      '<div class="card-icon ' + factor.tone + '" aria-hidden="true">' + factor.icon() + '</div>' +
      '<h3>' + factor.title + '</h3>' +
      '<p>' + factor.text + '</p>' +
      '<span class="badge chip-info mt-2">' + factor.weight + ' pts</span>' +
    '</article>';
}

document.addEventListener("DOMContentLoaded", function () {
  const holder = document.getElementById("factorCards");
  if (!holder) return;
  holder.innerHTML = SCORE_FACTORS.map(factorCardHtml).join("");
  if (typeof setupReveal === "function") setupReveal();
});

