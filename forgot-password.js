
const USERS_KEY = "ghostPaperUsers";

let currentUser = null;
let generatedOTP = null;
let otpExpiry = null;

// HTML elements
const resetForm = document.getElementById("reset-form");
const emailInput = document.getElementById("reset-email");
const resetMessage = document.getElementById("reset-message");

const otpSection = document.getElementById("otp-section");
const otpInput = document.getElementById("otp-input");
const demoCode = document.getElementById("demo-code");
const verifyButton = document.getElementById("verify-otp");

const passwordSection = document.getElementById("new-password-section");
const newPassword = document.getElementById("new-password");
const confirmPassword = document.getElementById("confirm-new-password");
const updateButton = document.getElementById("update-password");

const finalMessage = document.getElementById("final-message");

// Convert bytes to Base64
function toBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

// Same password hashing method as register.js
async function hashPassword(password, salt) {
  const encoder = new TextEncoder();

  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveBits"]
  );

  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt: Uint8Array.from(
        atob(salt),
        character => character.charCodeAt(0)
      ),
      iterations: 120000,
      hash: "SHA-256"
    },
    key,
    256
  );

  return toBase64(bits);
}

// Step 1: Check registered email
resetForm.addEventListener("submit", function(event) {
  event.preventDefault();

  const email = emailInput.value.trim().toLowerCase();

  const users = JSON.parse(
    localStorage.getItem(USERS_KEY) || "[]"
  );

  currentUser = users.find(user =>
    typeof user.email === "string" &&
    user.email.toLowerCase() === email
  );

  resetMessage.style.color = "#ff6b6b";

  if (!currentUser) {
    resetMessage.textContent =
      "This email is not registered.";
    return;
  }

  // Generate a random six-digit demo OTP
  const random = new Uint32Array(1);
  crypto.getRandomValues(random);

  generatedOTP = String(random[0] % 1000000).padStart(6, "0");
  otpExpiry = Date.now() + 5 * 60 * 1000;

  // Show demo OTP on screen
  demoCode.textContent = "DEMO OTP: " + generatedOTP;

  otpSection.hidden = false;
  passwordSection.hidden = true;

  otpInput.value = "";
  resetMessage.style.color = "#42d69b";
  resetMessage.textContent =
    "Registered email found! Enter the demo verification code.";
});

// Step 2: Verify OTP
verifyButton.addEventListener("click", function() {
  if (!currentUser || !generatedOTP) {
    resetMessage.textContent = "Please start the reset process again.";
    return;
  }

  if (Date.now() > otpExpiry) {
    resetMessage.textContent = "Code expired. Please request a new code.";
    return;
  }

  if (otpInput.value.trim() !== generatedOTP) {
    resetMessage.style.color = "#ff6b6b";
    resetMessage.textContent = "Incorrect verification code.";
    return;
  }

  otpSection.hidden = true;
  passwordSection.hidden = false;

  resetMessage.textContent = "Verification successful!";
  resetMessage.style.color = "#42d69b";
});

// Step 3: Update password
updateButton.addEventListener("click", async function() {
  if (!currentUser) {
    finalMessage.textContent = "Please restart password recovery.";
    return;
  }

  const password = newPassword.value;
  const confirm = confirmPassword.value;

  if (password.length < 8) {
    finalMessage.style.color = "#ff6b6b";
    finalMessage.textContent =
      "Password must contain at least 8 characters.";
    return;
  }

  if (password !== confirm) {
    finalMessage.style.color = "#ff6b6b";
    finalMessage.textContent = "Passwords do not match.";
    return;
  }

  try {
    const users = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]"
    );

    const userIndex = users.findIndex(user =>
      user.email.toLowerCase() === currentUser.email.toLowerCase()
    );

    if (userIndex === -1) {
      throw new Error("Account not found.");
    }

    // Generate a fresh salt and password hash
    const saltBytes = crypto.getRandomValues(new Uint8Array(16));
    const salt = toBase64(saltBytes);
    const passwordHash = await hashPassword(password, salt);

    users[userIndex].salt = salt;
    users[userIndex].passwordHash = passwordHash;

    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    finalMessage.style.color = "#42d69b";
    finalMessage.textContent =
      "Password updated successfully! Redirecting to login...";

    generatedOTP = null;
    currentUser = null;

    setTimeout(function() {
      window.location.href = "login.html";
    }, 1800);

  } catch (error) {
    console.error(error);
    finalMessage.style.color = "#ff6b6b";
    finalMessage.textContent =
      "Could not update password. Please try again.";
  }
});
