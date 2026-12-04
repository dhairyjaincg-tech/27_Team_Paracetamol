/* ============================================================================
   login.js  -  Login Form Validation, Demo Account & Redirect
   ============================================================================ */

function checkEmail(input) {
  const value = input.value.trim();
  if (!value) { showFieldError(input, "Please enter your email."); return false; }
  if (!isValidEmail(value)) { showFieldError(input, "Enter a valid email like you@example.com"); return false; }
  showFieldError(input, "");
  return true;
}

function checkPassword(input) {
  const value = input.value;
  if (!value) { showFieldError(input, "Please enter your password."); return false; }
  if (value.length < 6) { showFieldError(input, "Password must be at least 6 characters."); return false; }
  showFieldError(input, "");
  return true;
}

function showAlert(message) {
  const box = document.getElementById("loginAlert");
  box.classList.toggle("hide", !message);
  box.textContent = message;
}

function validateLoginForm() {
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const emailOk = checkEmail(emailInput);
  const passwordOk = checkPassword(passwordInput);

  if (!emailOk) shakeField(emailInput);
  if (!passwordOk) shakeField(passwordInput);
  return emailOk && passwordOk;
}

function handleLogin(event) {
  event.preventDefault();
  showAlert("");

  if (!validateLoginForm()) {
    showToast("Please fix the fields marked in red.", "bad");
    return;
  }

  const email = document.getElementById("loginEmail").value.trim();
  const password = document.getElementById("loginPassword").value;
  const button = document.getElementById("loginBtn");

  setButtonLoading(button, true);
  setTimeout(function () {
    const answer = loginUser(email, password);
    if (!answer.ok) {
      setButtonLoading(button, false);
      showAlert(answer.message);
      shakeField(document.getElementById("loginPassword"));
      showToast(answer.message, "bad");
      return;
    }

    showToast(answer.message, "good");
    setTimeout(function () { window.location.href = "../my-tickets/my-tickets.html"; }, 600);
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

function fillDemoAccount() {
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  emailInput.value = DEMO_USER.email;
  passwordInput.value = DEMO_USER.password;
  showFieldError(emailInput, "");
  showFieldError(passwordInput, "");
  showAlert("");
  showToast("Demo account filled. Press Log in.", "good");
}

document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("loginForm").addEventListener("submit", handleLogin);
  document.getElementById("demoBtn").addEventListener("click", fillDemoAccount);
  setupPasswordToggle();

  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  emailInput.addEventListener("blur", function () {
    if (emailInput.value.trim() !== "") checkEmail(emailInput);
  });
  passwordInput.addEventListener("blur", function () {
    if (passwordInput.value !== "") checkPassword(passwordInput);
  });
});
