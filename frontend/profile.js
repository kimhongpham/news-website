// profile.js
document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = "http://localhost:3000";
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    const passwordModal = new bootstrap.Modal(document.getElementById('passwordModal'));

    if (!token || !user) {
        handleLogout();
        return;
    }

    /* ==============================
     *  SERVICE LAYER (OOP)
     * ============================== */
    class UserService {
        constructor(baseUrl, token) {
            this.baseUrl = baseUrl;
            this.token = token;
        }

        async getProfile() {
            return this.request(`/users/profile`, "GET");
        }

        async updateProfile(data) {
            return this.request(`/users/profile`, "PUT", data);
        }

        async changePassword(currentPassword, newPassword) {
            return this.request(`/users/password`, "PUT", { currentPassword, newPassword });
        }

        async request(path, method, body = null) {
            const res = await fetch(this.baseUrl + path, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${this.token}`
                },
                body: body ? JSON.stringify(body) : null
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Request failed");
            return data;
        }
    }
    

    /* ==============================
     *  UI CONTROLLER (OOP)
     * ============================== */
    class ProfilePage {
        constructor(userService) {
            this.userService = userService;

            // DOM elements
            this.messageDiv = document.getElementById('message');
            this.sections = document.querySelectorAll('.profile-section');
            this.menuLinks = document.querySelectorAll('.menu-item');
            this.logoutLink = document.getElementById('logoutLink');
            this.greetingHeader = document.querySelector('.greeting');
            this.profileForm = document.getElementById('profileForm');
            this.usernameInput = document.getElementById('username');
            this.fullNameInput = document.getElementById('fullName');
            this.emailInput = document.getElementById('email');
            this.passwordInput = document.getElementById('password');
            this.editBtnContainer = document.querySelector('.button-group');
            this.savePasswordBtn = document.getElementById('savePasswordChange');
            this.currentPasswordInput = document.getElementById('currentPassword');
            this.newPasswordInput = document.getElementById('newPassword');
            this.confirmPasswordInput = document.getElementById('confirmPassword');

            this.originalProfileData = {};
        }

        init() {
            this.loadProfile();
            this.bindEvents();
            this.showSection('profileSection');
        }

        showMessage(text, type = 'danger') {
            this.messageDiv.textContent = text;
            this.messageDiv.className = `alert alert-${type} show`;
            setTimeout(() => {
                this.messageDiv.classList.remove('show');
            }, 4000);
        }

        showSection(sectionId) {
            this.sections.forEach(section => section.style.display = 'none');
            const activeSection = document.getElementById(sectionId);
            if (activeSection) activeSection.style.display = 'block';

            this.menuLinks.forEach(link => {
                link.classList.remove('active');
                if (link.id === sectionId.replace('Section', 'Link')) {
                    link.classList.add('active');
                }
            });
        }

        async loadProfile() {
            try {
                const data = await this.userService.getProfile();
                this.originalProfileData = {
                    fullName: data.full_name,
                    email: data.email
                };

                this.greetingHeader.textContent = `Xin chào, ${data.full_name}!`;
                this.usernameInput.value = data.username;
                this.fullNameInput.value = data.full_name;
                this.emailInput.value = data.email;

                this.resetEditButton();
            } catch (err) {
                this.showMessage("Không thể tải hồ sơ. Vui lòng đăng nhập lại.");
                handleLogout();
            }
        }

        async saveProfile(e) {
            e.preventDefault();
            const updatedData = {
                fullName: this.fullNameInput.value,
                email: this.emailInput.value
            };

            try {
                await this.userService.updateProfile(updatedData);
                this.showMessage("Cập nhật hồ sơ thành công!", "success");
                this.originalProfileData = updatedData;
                this.greetingHeader.textContent = `Xin chào, ${updatedData.fullName}!`;
                this.disableEditMode();
            } catch (err) {
                this.showMessage(err.message);
            }
        }

        async changePassword() {
            const currentPassword = this.currentPasswordInput.value;
            const newPassword = this.newPasswordInput.value;
            const confirmPassword = this.confirmPasswordInput.value;

            if (!currentPassword || !newPassword || !confirmPassword) {
                return alert("Điền đầy đủ tất cả các trường.");
            }
            if (newPassword !== confirmPassword) {
                return alert("Mật khẩu mới không khớp.");
            }

            try {
                await this.userService.changePassword(currentPassword, newPassword);
                passwordModal.hide();
                this.showMessage("Đổi mật khẩu thành công!", "success");
                this.currentPasswordInput.value = "";
                this.newPasswordInput.value = "";
                this.confirmPasswordInput.value = "";
            } catch (err) {
                alert(err.message);
            }
        }

        enableEditMode() {
            this.fullNameInput.readOnly = false;
            this.emailInput.readOnly = false;
            this.editBtnContainer.innerHTML = `
                <button type="submit" class="btn-save">Lưu thay đổi</button>
                <button type="button" class="btn-cancel" id="cancelEditBtn">Hủy</button>
            `;
            document.getElementById('cancelEditBtn').addEventListener('click', () => this.disableEditMode());
        }

        disableEditMode() {
            this.fullNameInput.readOnly = true;
            this.emailInput.readOnly = true;
            this.fullNameInput.value = this.originalProfileData.fullName;
            this.emailInput.value = this.originalProfileData.email;
            this.resetEditButton();
        }

        resetEditButton() {
            this.editBtnContainer.innerHTML = `<button type="button" class="btn-save" id="editProfileBtn">Chỉnh sửa hồ sơ</button>`;
            document.getElementById('editProfileBtn').addEventListener('click', () => this.enableEditMode());
        }

        bindEvents() {
            this.menuLinks.forEach(link => {
                link.addEventListener('click', e => {
                    e.preventDefault();
                    if (link.id !== 'logoutLink') {
                        const sectionId = link.id.replace('Link', 'Section');
                        this.showSection(sectionId);
                    }
                });
            });

            this.profileForm.addEventListener('submit', e => this.saveProfile(e));
            this.passwordInput.addEventListener('click', () => passwordModal.show());
            this.savePasswordBtn.addEventListener('click', () => this.changePassword());

            this.logoutLink.addEventListener('click', e => {
                e.preventDefault();
                if (confirm("Bạn có chắc chắn muốn đăng xuất?")) handleLogout();
            });
        }
    }

    /* ==============================
     *  HELPER
     * ============================== */
    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'formlogin.html';
    }

    /* ==============================
     *  INIT
     * ============================== */
    const userService = new UserService(API_BASE, token);
    const profilePage = new ProfilePage(userService);
    profilePage.init();
});
