import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import {
  getAuth,
  setPersistence,
  browserLocalPersistence,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAcn3tIpLs5KK3p4x73397oSNBsQfg8MTA",
  authDomain: "aidrophonics.firebaseapp.com",
  projectId: "aidrophonics",
  storageBucket: "aidrophonics.firebasestorage.app",
  messagingSenderId: "514084350253",
  appId: "1:514084350253:web:825b74fd040329e4ad8ba4",
  measurementId: "G-3X29VSQRQZ",
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const sanitizeInput = (value) => {
  const trimmed = value.trim();
  return trimmed.replace(/[<>&"'\/]/g, (char) => {
    const map = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      '"': "&quot;",
      "'": "&#39;",
      "/": "&#47;",
    };
    return map[char] || char;
  });
};

const showToast = (message, variant = "success") => {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.className = `toast-message toast-visible toast-${variant}`;
  window.clearTimeout(toast.hideTimeout);
  toast.hideTimeout = window.setTimeout(() => {
    toast.className = "toast-message toast-hidden";
  }, 2400);
};

const handleLogout = async () => {
  try {
    await signOut(auth);
    showToast("You have been logged out.", "info");
    setTimeout(() => {
      window.location.replace("login.html");
    }, 900);
  } catch (error) {
    showToast("Unable to log out. Try again.", "danger");
  }
};

const requireAuth = () => {
  if (!auth.currentUser) {
    window.location.replace("login.html");
  }
};

const initDashboard = () => {
  if (!document.body.classList.contains("dashboard-page")) return;
  
  onAuthStateChanged(auth, (user) => {
    if (!user) {
      window.location.replace("login.html");
      return;
    }
    
    // Display logged-in user
    const userDisplayName = document.getElementById("userDisplayName");
    const userDisplayEmail = document.getElementById("userDisplayEmail");
    
    if (userDisplayName && userDisplayEmail) {
      userDisplayName.textContent = user.email ? user.email.split("@")[0] : "Admin";
      userDisplayEmail.textContent = user.email || "Admin";
    }
  });

  const logoutButton = document.getElementById("logoutBtnSidebar");
  if (logoutButton) {
    logoutButton.addEventListener("click", handleLogout);
  }
};

const initLoginForm = () => {
  if (!document.body.classList.contains("login-page")) return;

  onAuthStateChanged(auth, (user) => {
    if (user) {
      window.location.replace("index.html");
    }
  });

  const loginForm = document.getElementById("loginForm");
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const loginError = document.getElementById("loginError");
  const passwordToggle = document.getElementById("passwordToggle");

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    loginError.textContent = "";

    const email = sanitizeInput(emailInput.value);
    const password = sanitizeInput(passwordInput.value);

    if (!email || !password) {
      loginError.textContent = "Please enter both email and password.";
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      loginError.textContent = "Enter a valid email address.";
      return;
    }

    if (password.length < 6) {
      loginError.textContent = "Password must be at least 6 characters.";
      return;
    }

    try {
      await setPersistence(auth, browserLocalPersistence);
      await signInWithEmailAndPassword(auth, email, password);
      showToast("Welcome back, admin!", "success");
      setTimeout(() => {
        window.location.replace("index.html");
      }, 900);
    } catch (error) {
      if (error.code === "auth/user-not-found") {
        loginError.textContent = "No user found with that email.";
      } else if (error.code === "auth/wrong-password") {
        loginError.textContent = "Incorrect password.";
      } else if (error.code === "auth/invalid-email") {
        loginError.textContent = "Enter a valid email address.";
      } else {
        loginError.textContent = "Unable to sign in. Please check your connection.";
      }
    }
  });

  if (passwordToggle) {
    passwordToggle.addEventListener("click", () => {
      const type = passwordInput.type === "password" ? "text" : "password";
      passwordInput.type = type;
      passwordToggle.innerHTML = type === "password" ? '<i class="bi bi-eye"></i>' : '<i class="bi bi-eye-slash"></i>';
    });
  }
};

window.addEventListener("DOMContentLoaded", () => {
  initDashboard();
  initLoginForm();
});
