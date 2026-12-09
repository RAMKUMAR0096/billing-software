
const API_BASE = "https://billing-software-nine-flax.vercel.app"; //https://billing-software-nine-flax.vercel.app

function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  localStorage.removeItem("isLoggedIn");
}

export async function api(path, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !path.includes("/login")) {
    clearSession();

    if (window.location.pathname !== "/login") {
      window.location.href = "/login";
    }
  }

  return response;
}

export { API_BASE, clearSession };
