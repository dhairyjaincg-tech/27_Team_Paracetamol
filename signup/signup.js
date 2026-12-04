/* ============================================================================
   signup.js  -  Signup Form Validation & Account Creation
   ============================================================================ */

function checkName() {
  const input = document.getElementById("signupName");
  const value = input.value.trim();
  if (!value) { showFieldError(input, "Please enter your name."); return false; }
  if (value.length < 2) { showFieldError(input, "Name must be at least 2 letters."); return false; }
  showFieldError(input, "");
  return true;
}

function checkEmailField() {
  const input = document.getElementById("signupEmail");
  const value = input.value.trim();
  if (!value) { showFieldError(input, "Please enter your email."); return false; }
  if (!isValidEmail(value)) { showFieldError(input, "Enter a valid email like you@example.com"); return false; }
  if (findUserByEmail(value)) { showFieldError(input, "This email is already registered. Please log in."); return false; }
  showFieldError(input, "");
  return true;
}

function checkPasswordField() {
  const input = document.getElementById("signupPassword");
  if (!input.value) { showFieldError(input, "Please choose a password."); return false; }
  if (input.value.length < 6) { showFieldError(input, "Password must be at least 6 characters."); return false; }
  showFieldError(input, "");
  return true;
}

function checkConfirm() {
  const password = document.getElementById("signupPassword");
  const confirm = document.getElementById("signupConfirm");
  if (!confirm.value) { showFieldError(confirm, "Please re-enter your password."); return false; }
  if (confirm.value !== password.value) { showFieldError(confirm, "Passwords do not match."); return false; }
  showFieldError(confirm, "");
  return true;
}

function showSignupAlert(message) {
  const box = document.getElementById("signupAlert");
  box.classList.toggle("hide", !message);
  box.textContent = message;
}

function validateSignupForm() {
  const nameOk = checkName();
  const emailOk = checkEmailField();
  const passwordOk = checkPasswordField();
  const confirmOk = checkConfirm();

  if (!nameOk) shakeField(document.getElementById("signupName"));
  if (!emailOk) shakeField(document.getElementById("signupEmail"));
  if (!passwordOk) shakeField(document.getElementById("signupPassword"));
  if (!confirmOk) shakeField(document.getElementById("signupConfirm"));

  return nameOk && emailOk && passwordOk && confirmOk;
}

function handleSignup(event) {
  event.preventDefault();
  showSignupAlert("");

  if (!validateSignupForm()) {
    showToast("Please fix the fields marked in red.", "bad");
    return;
  }

  const name = document.getElementById("signupName").value.trim();
  const email = document.getElementById("signupEmail").value.trim();
  const password = document.getElementById("signupPassword").value;
  const button = document.getElementById("signupBtn");

  setButtonLoading(button, true);
  setTimeout(function () {
    const answer = signUpUser(name, email, password);
    if (!answer.ok) {
      setButtonLoading(button, false);
      showSignupAlert(answer.message);
      showToast(answer.message, "bad");
      return;
    }

    showToast(answer.message, "good");
    setTimeout(function () { window.location.href = "../my-tickets/my-tickets.html"; }, 650);
  }, 700);
}

function setupPasswordToggle() {
  document.querySelectorAll(".password-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
      const input = document.getElementById(button.getAttribute("data-target"));
      const showing = input.type === "text";
      input.type = showing ? "password" : "text";
      button.textContent = showing ? "Show" : "Hide";
      button.setAttribute("aria-label", showing ? "Show password" : "Hide password");
    });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("signupForm").addEventListener("submit", handleSignup);
  setupPasswordToggle();

  const nameInput = document.getElementById("signupName");
  const emailInput = document.getElementById("signupEmail");
  const confirmInput = document.getElementById("signupConfirm");

  nameInput.addEventListener("blur", function () {
    if (nameInput.value.trim() !== "") checkName();
  });
  emailInput.addEventListener("blur", function () {
    if (emailInput.value.trim() !== "") checkEmailField();
  });
  confirmInput.addEventListener("blur", function () {
    if (confirmInput.value !== "") checkConfirm();
  });
});
