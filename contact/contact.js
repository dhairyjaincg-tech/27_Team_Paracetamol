/* ============================================================================
   contact.js  -  Contact Form Validation, Demo Save & FAQ Accordion
   ============================================================================ */

function checkContactName() {
  const input = document.getElementById("contactName");
  const value = input.value.trim();
  if (!value) { showFieldError(input, "Please tell us your name."); return false; }
  if (value.length < 2) { showFieldError(input, "Name must be at least 2 letters."); return false; }
  showFieldError(input, "");
  return true;
}

function checkContactEmail() {
  const input = document.getElementById("contactEmail");
  const value = input.value.trim();
  if (!value) { showFieldError(input, "Please add an email so we can reply."); return false; }
  if (!isValidEmail(value)) { showFieldError(input, "Enter a valid email like you@example.com"); return false; }
  showFieldError(input, "");
  return true;
}

function checkContactMessage() {
  const input = document.getElementById("contactMessage");
  const value = input.value.trim();
  if (!value) { showFieldError(input, "Please write a message."); return false; }
  if (value.length < 10) { showFieldError(input, "Please write at least 10 characters."); return false; }
  showFieldError(input, "");
  return true;
}

function validateContactForm() {
  const nameOk = checkContactName();
  const emailOk = checkContactEmail();
  const messageOk = checkContactMessage();

  if (!nameOk) shakeField(document.getElementById("contactName"));
  if (!emailOk) shakeField(document.getElementById("contactEmail"));
  if (!messageOk) shakeField(document.getElementById("contactMessage"));
  return nameOk && emailOk && messageOk;
}

function saveMessage(message) {
  let saved = [];
  try { saved = JSON.parse(localStorage.getItem("tt_messages") || "[]"); }
  catch (e) { saved = []; }
  saved.push(message);
  localStorage.setItem("tt_messages", JSON.stringify(saved));
}

function handleContactSubmit(event) {
  event.preventDefault();
  if (!validateContactForm()) {
    showToast("Please fix the fields marked in red.", "bad");
    return;
  }

  const button = document.getElementById("contactBtn");
  const message = {
    name: document.getElementById("contactName").value.trim(),
    email: document.getElementById("contactEmail").value.trim(),
    text: document.getElementById("contactMessage").value.trim(),
    at: Date.now()
  };

  setButtonLoading(button, true);
  setTimeout(function () {
    saveMessage(message);
    setButtonLoading(button, false);
    document.getElementById("contactForm").reset();
    showToast("Thanks! Your message is saved in this browser.", "good");
  }, 700);
}

function closeFaqItem(item) {
  item.classList.remove("open");
  item.querySelector(".faq-question").setAttribute("aria-expanded", "false");
  item.querySelector(".faq-answer").style.maxHeight = "";
}

function setupFaq() {
  const list = document.getElementById("faqList");
  list.addEventListener("click", function (event) {
    const button = event.target.closest(".faq-question");
    if (!button) return;

    const item = button.closest(".faq-item");
    const wasOpen = item.classList.contains("open");
    list.querySelectorAll(".faq-item").forEach(closeFaqItem);

    if (!wasOpen) {
      const answer = item.querySelector(".faq-answer");
      item.classList.add("open");
      button.setAttribute("aria-expanded", "true");
      answer.style.maxHeight = (answer.scrollHeight || 600) + "px";
    }
  });
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("contactForm").addEventListener("submit", handleContactSubmit);
  setupFaq();
});
