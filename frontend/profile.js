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
            this.setupMenuBasedOnRole();
            this.loadProfile();
            this.bindEvents();
            this.showSection('profileSection');
        }

        setupMenuBasedOnRole() {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const subscriptionLink = document.getElementById('subscriptionLink');
            
            if (subscriptionLink) {
                if (user.role === 'author' || user.role === 'admin') {
                    // Show "Thông tin tác giả" for authors and admins
                    subscriptionLink.style.display = 'block';
                    subscriptionLink.textContent = 'Thông tin tác giả';
                    subscriptionLink.href = '#authorinfo';
                } else {
                    // Show "Đăng kí trở thành tác giả" for readers
                    subscriptionLink.style.display = 'block';
                    subscriptionLink.textContent = 'Đăng kí trở thành tác giả';
                    subscriptionLink.href = 'registerauthor.html';
                }
            }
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
                // Handle special case for authorinfoSection -> subscriptionLink
                if (sectionId === 'authorinfoSection' && link.id === 'subscriptionLink') {
                    link.classList.add('active');
                } else if (link.id === sectionId.replace('Section', 'Link')) {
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

                this.greetingHeader.textContent = `Hi there, ${data.full_name}!`;
                this.usernameInput.value = data.username;
                this.fullNameInput.value = data.full_name;
                this.emailInput.value = data.email;

                this.resetEditButton();
            } catch (err) {
                this.showMessage("Failed to load profile. Please login again.");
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
                this.showMessage("Profile updated successfully!", "success");
                this.originalProfileData = updatedData;
                this.greetingHeader.textContent = `Hi there, ${updatedData.fullName}!`;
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
                return alert("Please fill in all fields.");
            }
            if (newPassword !== confirmPassword) {
                return alert("New passwords do not match.");
            }

            try {
                await this.userService.changePassword(currentPassword, newPassword);
                passwordModal.hide();
                this.showMessage("Password changed successfully!", "success");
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
                <button type="submit" class="btn-save">Save Changes</button>
                <button type="button" class="btn-cancel" id="cancelEditBtn">Cancel</button>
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
            this.editBtnContainer.innerHTML = `<button type="button" class="btn-save" id="editProfileBtn">Edit Profile</button>`;
            document.getElementById('editProfileBtn').addEventListener('click', () => this.enableEditMode());
        }

        bindEvents() {
            this.menuLinks.forEach(link => {
                link.addEventListener('click', e => {
                    // Don't prevent default for external links (subscriptionLink to registerauthor.html)
                    if (link.id === 'subscriptionLink' && link.href.includes('.html')) {
                        return; // Allow normal navigation to external page
                    }
                    
                    e.preventDefault();
                    if (link.id !== 'logoutLink') {
                        // Handle special case for subscriptionLink -> authorinfoSection
                        if (link.id === 'subscriptionLink' && link.href.includes('#authorinfo')) {
                            this.showSection('authorinfoSection');
                        } else {
                            const sectionId = link.id.replace('Link', 'Section');
                            this.showSection(sectionId);
                        }
                    }
                });
            });

            this.profileForm.addEventListener('submit', e => this.saveProfile(e));
            this.passwordInput.addEventListener('click', () => passwordModal.show());
            this.savePasswordBtn.addEventListener('click', () => this.changePassword());

            this.logoutLink.addEventListener('click', e => {
                e.preventDefault();
                if (confirm("Are you sure you want to log out?")) handleLogout();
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