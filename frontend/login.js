document.addEventListener('DOMContentLoaded', () => {
    // --- Khai báo hằng số và biến ---
    const API_BASE = "http://localhost:3000";

    // Lấy các element của form
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const forgotForm = document.getElementById('forgotForm');

    // Lấy các element của tab chuyển đổi
    const loginTab = document.getElementById('loginTab');
    const registerTab = document.getElementById('registerTab');

    // Lấy các element link
    const forgotPasswordLink = document.getElementById('forgotPasswordLink');
    const backToLoginLink = document.getElementById('backToLoginLink');

    // Element hiển thị thông báo
    const messageDiv = document.getElementById('message');

    // --- Hàm tiện ích ---

    /**
     * Hiển thị một form cụ thể và ẩn các form khác
     * @param {string} formToShowId ID của form cần hiển thị ('loginForm', 'registerForm', 'forgotForm')
     */
    function showForm(formToShowId) {
        loginForm.style.display = 'none';
        registerForm.style.display = 'none';
        forgotForm.style.display = 'none';

        document.getElementById(formToShowId).style.display = 'block';

        // Cập nhật giao diện active cho tab
        if (formToShowId === 'loginForm' || formToShowId === 'forgotForm') {
            loginTab.style.color = '#ff4500';
            loginTab.style.fontWeight = '700';
            registerTab.style.color = '#999';
            registerTab.style.fontWeight = 'normal';
        } else {
            registerTab.style.color = '#ff4500';
            registerTab.style.fontWeight = '700';
            loginTab.style.color = '#999';
            loginTab.style.fontWeight = 'normal';
        }
    }

    /**
     * Hiển thị thông báo cho người dùng
     * @param {string} text Nội dung thông báo
     * @param {string} type Loại thông báo ('success' hoặc 'danger')
     */
    function showMessage(text, type = 'danger') {
        messageDiv.textContent = text;
        messageDiv.className = `alert alert-${type}`; // Xóa các class cũ và thêm class mới
        messageDiv.classList.remove('d-none');
    }

    // --- Gắn sự kiện ---

    // Chuyển tab Đăng nhập
    loginTab.addEventListener('click', (e) => {
        e.preventDefault();
        showForm('loginForm');
    });

    // Chuyển tab Đăng ký
    registerTab.addEventListener('click', (e) => {
        e.preventDefault();
        showForm('registerForm');
    });

    // Chuyển sang form Quên mật khẩu
    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        showForm('forgotForm');
    });

    // Quay lại form Đăng nhập từ form Quên mật khẩu
    backToLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        showForm('loginForm');
    });

    // Xử lý sự kiện submit form Đăng nhập
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value;
        const password = document.getElementById('loginPassword').value;

        if (!username || !password) {
            showMessage('Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.');
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Đăng nhập thất bại.');
            }
            
            // Lưu token và thông tin người dùng vào localStorage
            localStorage.setItem('token', result.token);
            localStorage.setItem('user', JSON.stringify(result.user));

            showMessage('Đăng nhập thành công! Đang chuyển hướng...', 'success');

            // Chuyển hướng về trang chủ sau 1.5 giây
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);

        } catch (error) {
            showMessage(error.message);
        }
    });

    // Xử lý sự kiện submit form Đăng ký
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('regUsername').value;
        const email = document.getElementById('regEmail').value;
        const fullName = document.getElementById('regFullName').value;
        const password = document.getElementById('regPassword').value;

        if (!username || !email || !fullName || !password) {
            showMessage('Vui lòng điền đầy đủ thông tin.');
            return;
        }

        if (password.length < 6) {
            showMessage('Mật khẩu phải có ít nhất 6 ký tự.');
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/auth/register`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, email, fullName, password }),
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Đăng ký không thành công.');
            }

            showMessage('Đăng ký thành công! Vui lòng chuyển sang tab đăng nhập.', 'success');
            registerForm.reset(); // Xóa dữ liệu đã nhập trên form
            
        } catch (error) {
            showMessage(error.message);
        }
    });

    // Xử lý sự kiện submit form Quên mật khẩu
    forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('forgotEmail').value;

        if (!email) {
            showMessage('Vui lòng nhập địa chỉ email của bạn.');
            return;
        }

        try {
            // Lưu ý: Backend cần có endpoint này để xử lý
            const response = await fetch(`${API_BASE}/auth/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email }),
            });
            
            // Để bảo mật, luôn hiển thị thông báo thành công dù email có tồn tại hay không
            // để tránh bị dò email trong hệ thống.
            showMessage('Nếu email của bạn tồn tại trong hệ thống, một liên kết khôi phục mật khẩu đã được gửi đi.', 'success');
            forgotForm.reset();

        } catch (error) {
            // Chỉ hiển thị lỗi nếu có vấn đề từ server, không phải lỗi 404
             showMessage('Đã có lỗi xảy ra, vui lòng thử lại sau.', 'danger');
        }
    });

});