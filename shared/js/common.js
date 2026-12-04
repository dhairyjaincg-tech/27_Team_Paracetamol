/* ============================================================================
   common.js  -  Shared Navigation, Icons, Toasts & Helpers
   Every page loads this file so header, footer, icons, and interactions match.
   ============================================================================ */

/* ---------------------------------------------------------------------------
   1. TEXT & ICON HELPERS
   --------------------------------------------------------------------------- */
function getInitial(name) {
  if (!name) return "?";
  return String(name).trim().charAt(0).toUpperCase();
}

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function makeSvg(paths) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
         'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths + '</svg>';
}

/* Uniform Lucide-style vector icon library (replaces all emojis site-wide) */
const ICONS = {
  home: makeSvg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/>'),
  check: makeSvg('<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="m8.5 12 2.5 2.5 4.5-5"/>'),
  train: makeSvg('<rect x="4" y="3" width="16" height="14" rx="3"/><path d="M4 11h16"/><path d="M12 3v8"/><circle cx="8.5" cy="14" r="1"/><circle cx="15.5" cy="14" r="1"/><path d="m8 17-2 4"/><path d="m16 17 2 4"/>'),
  bus: makeSvg('<rect x="3" y="4" width="18" height="13" rx="2.5"/><path d="M3 10.5h18"/><path d="M7 17v3M17 17v3"/><circle cx="7.5" cy="14" r="1"/><circle cx="16.5" cy="14" r="1"/>'),
  bookmark: makeSvg('<path d="M6 3h12v18l-6-4-6 4z"/>'),
  user: makeSvg('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.5 3.6-7 8-7s8 2.5 8 7"/>'),
  logout: makeSvg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>'),
  arrow: '<svg class="btn-icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m13 6 6 6-6 6"/></svg>',
  search: makeSvg('<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'),
  trendDown: makeSvg('<polyline points="22 17 13.5 8.5 8.5 13.5 2 7"/><polyline points="16 17 22 17 22 11"/>'),
  trendUp: makeSvg('<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>'),
  clock: makeSvg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15.5 14"/>'),
  gauge: makeSvg('<path d="M12 14l4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>'),
  message: makeSvg('<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>'),
  sliders: makeSvg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="2" y1="14" x2="6" y2="14"/><line x1="10" y1="8" x2="14" y2="8"/><line x1="18" y1="16" x2="22" y2="16"/>'),
  calendar: makeSvg('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'),
  ticket: makeSvg('<path d="M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z"/><path d="M13 5v2M13 17v2M13 11v2"/>'),
  route: makeSvg('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'),
  cloudSun: makeSvg('<path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M17.66 6.34l1.41-1.41"/><path d="M16 12a4 4 0 0 0-7.75-1.4"/><path d="M17.5 19H9a4 4 0 1 1 .8-7.92 5 5 0 0 1 9.5 1.92A3.5 3.5 0 0 1 17.5 19Z"/>'),
  database: makeSvg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>'),
  cpu: makeSvg('<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>'),
  bell: makeSvg('<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>'),
  mail: makeSvg('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'),
  mapPin: makeSvg('<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>'),
  shieldCheck: makeSvg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>'),
  alert: makeSvg('<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'),
  checkCircle: makeSvg('<circle cx="12" cy="12" r="9"/><path d="m9 12 2 2 4-4"/>'),
  info: makeSvg('<circle cx="12" cy="12" r="9"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'),
  split: makeSvg('<circle cx="6" cy="6" r="3"/><circle cx="18" cy="18" r="3"/><circle cx="18" cy="6" r="3"/><path d="M9 6h6"/><path d="M6 9v3a6 6 0 0 0 6 6h3"/>')
};


/* ---------------------------------------------------------------------------
   2. NAVBAR & FOOTER TEMPLATES
   --------------------------------------------------------------------------- */
const NAV_LINKS = [
  { page: "home", label: "Home", href: "../home/home.html" },
  { page: "check", label: "Check PNR", href: "../check/check.html" },
  { page: "alternatives", label: "Alternatives", href: "../alternatives/alternatives.html" },
  { page: "my-tickets", label: "My Tickets", href: "../my-tickets/my-tickets.html" },
  { page: "about", label: "About", href: "../about/about.html" },
  { page: "contact", label: "Contact", href: "../contact/contact.html" }
];

function getPageName() {
  return document.body.getAttribute("data-page") || "";
}

function isLinkActive(linkPage) {
  const current = getPageName();
  return current === linkPage || (current === "result" && linkPage === "check");
}

function brandHtml() {
  return '' +
    '<a class="brand" href="../home/home.html" aria-label="TickTalk home">' +
      '<img src="../assets/logo-icon.svg" alt="TickTalk logo" width="34" height="34">' +
      '<span class="wordmark"><span class="tick">Tick</span><span class="talk">Talk</span></span>' +
    '</a>';
}

function navLinksHtml() {
  const links = NAV_LINKS.map(function (link) {
    const active = isLinkActive(link.page) ? " active" : "";
    return '<a class="nav-link' + active + '" href="' + link.href + '">' + link.label + '</a>';
  }).join("");
  return '<nav class="nav-links" aria-label="Main navigation">' + links + '</nav>';
}

function userMenuHtml() {
  return '' +
    '<a class="btn btn-primary btn-sm" href="../check/check.html">Check PNR</a>' +
    '<a class="btn btn-outline btn-sm" href="../login/login.html">Login</a>' +
    '<a class="btn btn-ghost btn-sm" href="../signup.js/signup.html">Sign Up</a>';
}

function avatarHtml(user) {
  const firstName = String(user.name || "").trim().split(" ")[0];
  return '' +
    '<div class="avatar-wrap">' +
      '<button class="avatar-btn" id="avatarBtn" type="button" aria-label="Account menu" aria-expanded="false">' +
        '<span class="avatar">' + escapeHtml(getInitial(user.name)) + '</span>' +
        '<span class="avatar-label">' + escapeHtml(firstName) + '</span>' +
      '</button>' +
      '<div class="avatar-menu" id="avatarMenu">' +
        '<div class="menu-name">' + escapeHtml(user.name) + '</div>' +
        '<a href="../my-tickets/my-tickets.html">' + ICONS.bookmark + ' My Tickets</a>' +
        '<button type="button" id="logoutBtn">' + ICONS.logout + ' Logout</button>' +
      '</div>' +
    '</div>';
}

function navbarHtml() {
  const user = getCurrentUser();
  const rightSide = user ? avatarHtml(user) : userMenuHtml();

  return '' +
    '<header class="site-nav" id="siteNav">' +
      '<div class="container nav-inner">' +
        brandHtml() +
        navLinksHtml() +
        '<div class="nav-actions">' + rightSide +
          '<button class="nav-toggle" id="navToggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="sideMenu">' +
            '<span></span><span></span><span></span>' +
          '</button>' +
        '</div>' +
      '</div>' +
    '</header>';
}

function sideMenuHtml() {
  const user = getCurrentUser();
  const links = NAV_LINKS.map(function (link, i) {
    const active = isLinkActive(link.page) ? " active" : "";
    return '<a class="side-link' + active + '" style="transition-delay:' + (i * 50) + 'ms" href="' + link.href + '">' + link.label + '</a>';
  }).join("");

  const actions = user
    ? '<a class="btn btn-primary" href="../my-tickets/my-tickets.html">My Tickets</a>' +
      '<button class="btn btn-outline" type="button" id="sideLogout">Logout</button>'
    : '<a class="btn btn-primary" href="../check/check.html">Check PNR</a>' +
      '<a class="btn btn-outline" href="../login/login.html">Login</a>' +
      '<a class="btn btn-ghost" href="../signup.js/signup.html">Sign Up</a>';

  return '' +
    '<div class="side-overlay" id="sideOverlay"></div>' +
    '<aside class="side-menu" id="sideMenu" aria-label="Mobile menu" aria-hidden="true">' +
      '<div class="side-head">' + brandHtml() +
        '<button class="side-close" id="sideClose" type="button" aria-label="Close menu">&times;</button>' +
      '</div>' +
      links +
      '<div class="side-actions">' + actions + '</div>' +
    '</aside>';
}

function mobileBarHtml() {
  const user = getCurrentUser();
  const profileLabel = user ? "Tickets" : "Login";
  const profileHref = user ? "../my-tickets/my-tickets.html" : "../login/login.html";

  return '' +
    '<nav class="mobile-bar" aria-label="Quick navigation">' +
      '<a class="mobile-bar-item' + (isLinkActive("home") ? " active" : "") + '" href="../home/home.html">' +
        ICONS.home + '<span>Home</span></a>' +
      '<a class="mobile-bar-item' + (isLinkActive("alternatives") ? " active" : "") + '" href="../alternatives/alternatives.html">' +
        ICONS.train + '<span>Options</span></a>' +
      '<a class="mobile-bar-item is-center' + (isLinkActive("check") ? " active" : "") + '" href="../check/check.html" aria-label="Check ticket">' +
        '<span class="bar-circle">' + ICONS.check + '</span><span>Check</span></a>' +
      '<a class="mobile-bar-item' + (isLinkActive("my-tickets") ? " active" : "") + '" href="../my-tickets/my-tickets.html">' +
        ICONS.bookmark + '<span>Saved</span></a>' +
      '<a class="mobile-bar-item' + (isLinkActive("login") ? " active" : "") + '" href="' + profileHref + '">' +
        ICONS.user + '<span>' + (user ? "Account" : profileLabel) + '</span></a>' +
    '</nav>';
}

function footerHtml() {
  const quickLinks = NAV_LINKS.slice(0, 3).map(function (link) {
    return '<a class="footer-link" href="' + link.href + '">' + link.label + '</a>';
  }).join("");

  const helpLinks = NAV_LINKS.slice(3).map(function (link) {
    return '<a class="footer-link" href="' + link.href + '">' + link.label + '</a>';
  }).join("");

  return '' +
    '<footer class="site-footer">' +
      '<div class="container">' +
        '<div class="footer-grid">' +
          '<div>' + brandHtml() +
            '<p class="footer-desc">TickTalk reads your waiting list ticket and explains confirmation odds in plain words. It never promises a confirmed berth.</p>' +
          '</div>' +
          '<div><h4 class="footer-title">Explore</h4>' + quickLinks +
            '<a class="footer-link" href="../login/login.html">Login</a></div>' +
          '<div><h4 class="footer-title">Company</h4>' + helpLinks + '</div>' +
        '</div>' +
        '<p class="footer-note">TickTalk provides rule-based waiting list guidance using simulated sample data and is not affiliated with IRCTC or Indian Railways.</p>' +
        '<div class="footer-bottom">' +
          '<span>&copy; ' + new Date().getFullYear() + ' TickTalk. Ticket ka tension? Let&rsquo;s talk!</span>' +
          '<span>Clarity before charting &middot; Indian Rail WL Assistant</span>' +
        '</div>' +
      '</div>' +
    '</footer>';
}


/* ---------------------------------------------------------------------------
   3. LOADERS
   --------------------------------------------------------------------------- */
function loadNavbar() {
  const holder = document.getElementById("navbar");
  if (!holder) return;

  holder.innerHTML = navbarHtml();
  document.body.insertAdjacentHTML("beforeend", sideMenuHtml());
  document.body.insertAdjacentHTML("beforeend", mobileBarHtml());

  setupNavScroll();
  setupHamburger();
  setupAvatarMenu();
  setupLogoutButtons();
}

function loadFooter() {
  const holder = document.getElementById("footer");
  if (holder) holder.innerHTML = footerHtml();
}


/* ---------------------------------------------------------------------------
   4. NAVBAR BEHAVIOUR
   --------------------------------------------------------------------------- */
function setupNavScroll() {
  const nav = document.getElementById("siteNav");
  if (!nav) return;

  window.addEventListener("scroll", function () {
    nav.classList.toggle("scrolled", window.scrollY > 20);
  }, { passive: true });
}

function setMenuState(isOpen) {
  const menu = document.getElementById("sideMenu");
  const overlay = document.getElementById("sideOverlay");
  const toggle = document.getElementById("navToggle");
  if (!menu) return;

  menu.classList.toggle("open", isOpen);
  overlay.classList.toggle("open", isOpen);
  toggle.classList.toggle("open", isOpen);
  toggle.setAttribute("aria-expanded", String(isOpen));
  menu.setAttribute("aria-hidden", String(!isOpen));
  document.body.style.overflow = isOpen ? "hidden" : "";
}

function setupHamburger() {
  const toggle = document.getElementById("navToggle");
  const overlay = document.getElementById("sideOverlay");
  const closeBtn = document.getElementById("sideClose");
  const menu = document.getElementById("sideMenu");
  if (!toggle) return;

  toggle.addEventListener("click", function () {
    setMenuState(!menu.classList.contains("open"));
  });

  overlay.addEventListener("click", function () { setMenuState(false); });
  if (closeBtn) closeBtn.addEventListener("click", function () { setMenuState(false); });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setMenuState(false);
  });

  menu.addEventListener("click", function (event) {
    if (event.target.closest("a")) setMenuState(false);
  });
}

function setupAvatarMenu() {
  const button = document.getElementById("avatarBtn");
  const menu = document.getElementById("avatarMenu");
  if (!button || !menu) return;

  button.addEventListener("click", function (event) {
    event.stopPropagation();
    const isOpen = menu.classList.toggle("open");
    button.setAttribute("aria-expanded", String(isOpen));
  });

  document.addEventListener("click", function () {
    menu.classList.remove("open");
    button.setAttribute("aria-expanded", "false");
  });
}

function setupLogoutButtons() {
  [document.getElementById("logoutBtn"), document.getElementById("sideLogout")].forEach(function (btn) {
    if (!btn) return;
    btn.addEventListener("click", function () {
      logoutUser();
      showToast("You are logged out.", "good");
      setTimeout(function () {
        window.location.href = "../home/home.html";
      }, 450);
    });
  });
}


/* ---------------------------------------------------------------------------
   5. TOAST, RIPPLE, REVEAL & PAGE TRANSITION
   --------------------------------------------------------------------------- */
function showToast(message, type) {
  let area = document.getElementById("toast-area");
  if (!area) {
    area = document.createElement("div");
    area.id = "toast-area";
    document.body.appendChild(area);
  }

  const toast = document.createElement("div");
  toast.className = "toast " + (type || "good");
  toast.setAttribute("role", "status");
  toast.textContent = message;
  area.appendChild(toast);

  setTimeout(function () { toast.classList.add("out"); }, 2600);
  setTimeout(function () { toast.remove(); }, 2900);
}

function addRipple(button, event) {
  const rect = button.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const span = document.createElement("span");
  const left = event.clientX ? event.clientX - rect.left : rect.width / 2;
  const top = event.clientY ? event.clientY - rect.top : rect.height / 2;

  span.className = "ripple";
  span.style.width = size + "px";
  span.style.height = size + "px";
  span.style.left = (left - size / 2) + "px";
  span.style.top = (top - size / 2) + "px";
  button.appendChild(span);

  setTimeout(function () { span.remove(); }, 550);
}

function setupRipple() {
  document.addEventListener("click", function (event) {
    const button = event.target.closest(".btn, .btn-go");
    if (button) addRipple(button, event);
  });
}

function setupReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-visible"); });
    return;
  }

  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: "0px 0px -30px 0px" });

  items.forEach(function (el, i) {
    el.style.transitionDelay = (i % 6) * 55 + "ms";
    observer.observe(el);
  });
}

function setupPageFade() {
  document.addEventListener("click", function (event) {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey || link.target === "_blank") return;

    const href = link.getAttribute("href");
    if (!href || href.indexOf(".html") === -1 || href.indexOf("#") === 0) return;

    event.preventDefault();
    document.body.classList.add("page-leaving");
    setTimeout(function () { window.location.href = href; }, 160);
  });
}


/* ---------------------------------------------------------------------------
   6. FORM & SHARED UTILITIES
   --------------------------------------------------------------------------- */
function timeAgo(timestamp) {
  const minutes = Math.floor((Date.now() - timestamp) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return minutes + " min ago";

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return hours + (hours === 1 ? " hour ago" : " hours ago");

  const days = Math.floor(hours / 24);
  return days + (days === 1 ? " day ago" : " days ago");
}

function setButtonLoading(button, isLoading) {
  if (!button) return;
  button.classList.toggle("loading", isLoading);
  button.disabled = isLoading;
}

function getQueryValue(name) {
  return new URLSearchParams(window.location.search).get(name);
}

function isValidEmail(value) {
  const text = String(value).trim();
  const parts = text.split("@");
  return parts.length === 2 && parts[0].length > 0 && parts[1].indexOf(".") > 0;
}

function showFieldError(input, message) {
  const field = input.closest(".field");
  if (!field) return;
  const errorBox = field.querySelector(".error-text");

  if (!message) {
    field.classList.remove("has-error");
    input.removeAttribute("aria-invalid");
    if (errorBox) errorBox.textContent = "";
    return;
  }

  field.classList.add("has-error");
  input.setAttribute("aria-invalid", "true");
  if (errorBox) errorBox.textContent = message;
}

function shakeField(input) {
  const field = input.closest(".field");
  if (!field) return;
  field.classList.add("shake");
  setTimeout(function () { field.classList.remove("shake"); }, 400);
}


/* ---------------------------------------------------------------------------
   7. BOOTSTRAP
   --------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", function () {
  seedDemoData();
  loadNavbar();
  loadFooter();
  setupRipple();
  setupReveal();
  setupPageFade();
});
