/* ============================================================================
   home.js  -  Home page headline reveal and statistics counters
   ============================================================================ */

const HEADING_TEXT = "Ticket ka tension? Let’s talk!";

function typeHeading() {
  const heading = document.getElementById("typedText");
  if (!heading) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heading.textContent = HEADING_TEXT;
    return;
  }

  let index = 0;
  heading.textContent = "";

  const timer = setInterval(function () {
    index += 1;
    heading.textContent = HEADING_TEXT.slice(0, index);
    if (index >= HEADING_TEXT.length) {
      clearInterval(timer);
      const caret = document.querySelector(".caret");
      if (caret) caret.style.display = "none";
    }
  }, 45);
}

function countNumber(element) {
  const target = Number(element.dataset.count) || 0;
  const suffix = element.dataset.suffix || "";

  if (target === 0) {
    element.textContent = "0" + suffix;
    return;
  }

  let current = 0;
  const step = Math.max(1, Math.round(target / 24));

  const timer = setInterval(function () {
    current = Math.min(target, current + step);
    element.textContent = current + suffix;
    if (current >= target) clearInterval(timer);
  }, 32);
}

function startCounters() {
  document.querySelectorAll(".stat-number").forEach(function (el) {
    if (el.dataset.done === "yes") return;
    el.dataset.done = "yes";
    countNumber(el);
  });
}

function watchStatistics() {
  const section = document.querySelector(".stats-strip");
  if (!section) return;

  if (!("IntersectionObserver" in window)) {
    startCounters();
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      startCounters();
      observer.disconnect();
    }
  }, { threshold: 0.25 });

  observer.observe(section);
}

document.addEventListener("DOMContentLoaded", function () {
  typeHeading();
  watchStatistics();
});
