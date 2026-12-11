
const loginForm = document.getElementById("login-form");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const message = document.getElementById("login-message");
const togglePassword = document.getElementById("toggle-password");

const USERS_KEY = "ghostPaperUsers";

// Convert bytes into Base64
function toBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

// Generate password hash using EXACTLY the same method as register.js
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

// Show / Hide password
if (togglePassword) {
  togglePassword.addEventListener("click", function () {
    const isHidden = passwordInput.type === "password";

    passwordInput.type = isHidden ? "text" : "password";
    togglePassword.textContent = isHidden ? "Hide" : "Show";
  });
}

// Login verification
loginForm.addEventListener("submit", async function (event) {
  event.preventDefault();

  const email = emailInput.value.trim().toLowerCase();
  const password = passwordInput.value;

  message.textContent = "";
  message.style.color = "#ff6b6b";

  if (!email || !password) {
    message.textContent = "Please enter your email and password.";
    return;
  }

  try {
    // Get registered users
    const users = JSON.parse(
      localStorage.getItem(USERS_KEY) || "[]"
    );

    // Find matching registered email
    const user = users.find(account =>
      typeof account.email === "string" &&
      account.email.toLowerCase() === email
    );

    if (!user) {
      message.textContent = "Email is not registered. Please register first.";
      return;
    }

    if (!user.salt || !user.passwordHash) {
      message.textContent = "Account data is invalid. Please register again.";
      return;
    }

    // Generate hash from entered password
    const enteredHash = await hashPassword(password, user.salt);

    // Compare with registered password hash
    if (enteredHash !== user.passwordHash) {
      message.textContent = "Incorrect password. Access denied.";
      return;
    }

    // Only correct password reaches this point
    sessionStorage.setItem(
      "ghostPaperUser",
      JSON.stringify({
        name: user.name,
        email: user.email,
        role: user.role
      })
    );

    message.style.color = "#42d69b";
    message.textContent = "Login successful! Redirecting...";

    setTimeout(function () {
      window.location.href = "index.html";
    }, 700);

  } catch (error) {
    console.error("Login verification error:", error);

    message.textContent = "Login verification failed. Please try again.";
  }
});
