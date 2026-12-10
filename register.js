
const registerForm = document.getElementById("register-form");
const registerMessage = document.getElementById("register-message");

const USERS_KEY = "ghostPaperUsers";

function getUsers() {
  return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
}

function toBase64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)));
}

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
      salt: Uint8Array.from(atob(salt), c => c.charCodeAt(0)),
      iterations: 120000,
      hash: "SHA-256"
    },
    key,
    256
  );

  return toBase64(bits);
}

registerForm.addEventListener("submit", async function(event) {
  event.preventDefault();

  const name = document.getElementById("full-name").value.trim();
  const email = document.getElementById("register-email").value.trim().toLowerCase();
  const role = document.getElementById("register-role").value;
  const password = document.getElementById("register-password").value;
  const confirmPassword = document.getElementById("confirm-password").value;

  if (password.length < 8) {
    registerMessage.textContent = "Password must have at least 8 characters.";
    registerMessage.style.color = "#ffbd78";
    return;
  }

  if (password !== confirmPassword) {
    registerMessage.textContent = "Passwords do not match.";
    registerMessage.style.color = "#ffbd78";
    return;
  }

  const users = getUsers();

  if (users.some(user => user.email === email)) {
    registerMessage.textContent = "This email is already registered.";
    registerMessage.style.color = "#ffbd78";
    return;
  }

  try {
    const saltBytes = crypto.getRandomValues(new Uint8Array(16));
    const salt = toBase64(saltBytes);
    const passwordHash = await hashPassword(password, salt);

    users.push({
      name,
      email,
      role,
      salt,
      passwordHash
    });

    localStorage.setItem(USERS_KEY, JSON.stringify(users));

    registerMessage.style.color = "#42d69b";
    registerMessage.textContent = "Account created! Redirecting to login...";

    setTimeout(() => {
      window.location.href = "login.html";
    }, 1200);

  } catch (error) {
    registerMessage.textContent = "Registration failed. Please try again.";
    registerMessage.style.color = "#ffbd78";
  }
});
