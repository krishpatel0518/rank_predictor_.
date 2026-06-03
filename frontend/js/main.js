import { getMe, logout } from "./auth.js";

function qs(id) {
  return document.getElementById(id);
}

async function updateAuthUI() {
  const authStatus = qs("authStatus");
  const loginLink = qs("loginLink");
  const signupLink = qs("signupLink");
  const logoutBtn = qs("logoutBtn");

  if (!authStatus || !loginLink || !signupLink || !logoutBtn) return;

  try {
    const res = await getMe();
    const user = res.user;
    authStatus.textContent = `Hi, ${user.name}`;
    loginLink.style.display = "none";
    signupLink.style.display = "none";
    logoutBtn.style.display = "inline-block";
  } catch {
    authStatus.textContent = "";
    loginLink.style.display = "inline-block";
    signupLink.style.display = "inline-block";
    logoutBtn.style.display = "none";
  }

  logoutBtn.addEventListener("click", async () => {
    try {
      await logout();
    } catch {
      // ignore network/auth errors; we'll still reload UI
    } finally {
      window.location.href = "index.html";
    }
  });
}

updateAuthUI();

