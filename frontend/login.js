const API_BASE = "http://localhost:3000"; // Backend API

/* -------------------- Helper -------------------- */
async function fetchJson(url, opts = {}) {
    const res = await fetch(url, opts);
    const data = await res.json();
    if (!res.ok) {
        throw new Error(data.error || res.statusText);
    }
    return data;
}

/* -------------------- Google OAuth -------------------- */
let googleAuth;

// Khởi tạo Google OAuth
function initGoogleAuth() {
    gapi.load('auth2', function() {
        googleAuth = gapi.auth2.init({
            client_id: 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com' // Thay bằng Client ID thực tế
        });
    });
}

// Đăng nhập với Google
async function signInWithGoogle() {
    try {
        if (!googleAuth) {
            showMessage("Đang khởi tạo Google Auth...", "info");
            return;
        }

        const authInstance = googleAuth;
        const user = await authInstance.signIn();
        const profile = user.getBasicProfile();
        
        // Lấy thông tin từ Google
        const userData = {
            email: profile.getEmail(),
            fullName: profile.getName(),
            username: profile.getEmail().split('@')[0], // Sử dụng phần trước @ làm username
            googleId: profile.getId(),
            avatar: profile.getImageUrl()
        };

        // Gửi thông tin đến backend để tạo/đăng nhập tài khoản
        const result = await fetchJson(`${API_BASE}/auth/google-login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(userData)
        });

        if (result.token) {
            localStorage.setItem("token", result.token);
        }
        if (result.user) {
            localStorage.setItem("user", JSON.stringify(result.user));
        }

        showMessage("Đăng nhập thành công!", "success");
        setTimeout(() => (location.href = "index.html"), 1000);

    } catch (err) {
        console.error('Lỗi đăng nhập Google:', err);
        showMessage("Đăng nhập Google thất bại. Vui lòng thử lại.", "danger");
    }
}

/* -------------------- UI Logic -------------------- */
document.addEventListener("DOMContentLoaded", () => {
    const messageBox = document.getElementById("message");
    const googleBtn = document.getElementById("googleBtn");

    // Khởi tạo Google Auth khi trang load
    if (typeof gapi !== 'undefined') {
        initGoogleAuth();
    } else {
        // Load Google API nếu chưa có
        const script = document.createElement('script');
        script.src = 'https://apis.google.com/js/api.js';
        script.onload = initGoogleAuth;
        document.head.appendChild(script);
    }

    // ---- Đăng nhập Google ----
    googleBtn?.addEventListener("click", async (e) => {
        e.preventDefault();
        showMessage("Đang xử lý đăng nhập...", "info");
        await signInWithGoogle();
    });

    // ---- Hàm hiển thị thông báo ----
    function showMessage(msg, type) {
        messageBox.textContent = msg;
        messageBox.className = `alert alert-${type}`;
        messageBox.classList.remove("d-none");
        
        // Tự động ẩn thông báo sau 5 giây
        setTimeout(() => {
            messageBox.classList.add("d-none");
        }, 5000);
    }

    // Kiểm tra nếu đã đăng nhập
    const token = localStorage.getItem("token");
    if (token) {
        showMessage("Bạn đã đăng nhập. Đang chuyển hướng...", "info");
        setTimeout(() => (location.href = "index.html"), 1000);
    }
});
