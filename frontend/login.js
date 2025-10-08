const API_BASE = "http://localhost:5000"; // Backend API

/* -------------------- Helper -------------------- */
async function fetchJson(url, opts = {}) {
    const res = await fetch(url, opts);
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || res.statusText);
    }
    return data;
}

/* -------------------- Auth API -------------------- */
async function functionLogin(username, password) {
    const result = await fetchJson(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
    });

    if (result.token) {
        localStorage.setItem("token", result.token);
    }
    if (result.user) {
    localStorage.setItem("user", JSON.stringify(result.user));
}

    return result;
}

async function functionRegister(username, email, password, fullName) {
    const result = await fetchJson(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, email, password, full_name: fullName })
    });

    if (result.token) {
        localStorage.setItem("token", result.token);
    }
    if (result.user) {
    localStorage.setItem("user", JSON.stringify(result.user));
}

    return result;
}

/* -------------------- UI Logic -------------------- */
document.addEventListener("DOMContentLoaded", () => {
    const loginTab = document.getElementById("loginTab");
    const registerTab = document.getElementById("registerTab");
    const loginForm = document.getElementById("loginForm");
    const registerForm = document.getElementById("registerForm");
    const forgotForm = document.getElementById("forgotForm");
    const forgotPasswordLink = document.getElementById("forgotPasswordLink");
    const backToLoginLink = document.getElementById("backToLoginLink");
    const messageBox = document.getElementById("message");

    // ---- Tab chuyển form ----
    loginTab?.addEventListener("click", () => {
        loginForm.style.display = "block";
        registerForm.style.display = "none";
        forgotForm.style.display = "none";
        loginTab.style.color = "#ff4500";
        registerTab.style.color = "#999";
    });

    registerTab?.addEventListener("click", () => {
        loginForm.style.display = "none";
        registerForm.style.display = "block";
        forgotForm.style.display = "none";
        loginTab.style.color = "#999";
        registerTab.style.color = "#ff4500";
    });

    // ---- Quên mật khẩu ----
    forgotPasswordLink?.addEventListener("click", (e) => {
        e.preventDefault();
        loginForm.style.display = "none";
        forgotForm.style.display = "block";
    });

    backToLoginLink?.addEventListener("click", (e) => {
        e.preventDefault();
        forgotForm.style.display = "none";
        loginForm.style.display = "block";
    });

    // ---- Submit Login ----
    loginForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const username = document.getElementById("loginUsername").value.trim();
        const password = document.getElementById("loginPassword").value.trim();

        try {
            const res = await functionLogin(username, password);
            showMessage(res.message, "success");
            setTimeout(() => (location.href = "index.html"), 1000); // redirect sau login
        } catch (err) {
            showMessage(err.message, "danger");
        }
    });

    // ---- Submit Register ----
    registerForm?.addEventListener("submit", async (e) => {
        e.preventDefault();
        const username = document.getElementById("regUsername").value.trim();
        const email = document.getElementById("regEmail").value.trim();
        const fullName = document.getElementById("regFullName").value.trim();
        const password = document.getElementById("regPassword").value.trim();

        try {
            const res = await functionRegister(username, email, password, fullName);
            showMessage(res.message, "success");

            // chuyển sang login form sau khi đăng ký
            setTimeout(() => {
                registerForm.style.display = "none";
                loginForm.style.display = "block";
                loginTab.style.color = "#ff4500";
                registerTab.style.color = "#999";
            }, 1500);
        } catch (err) {
            showMessage(err.message, "danger");
        }
    });

    // ---- Hàm hiển thị thông báo ----
    function showMessage(msg, type) {
        messageBox.textContent = msg;
        messageBox.className = `alert alert-${type}`;
        messageBox.classList.remove("d-none");
    }
});
