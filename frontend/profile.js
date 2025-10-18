
document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = "http://localhost:3000";
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    // Password modal removed since login is via Google
    // ======= Gọi API Categories vào header =======
    async function loadCategoriesToHeader() {
        const listEl = document.getElementById("categoriesList");
        if (!listEl) return;
        try {
            const res = await fetch(`${API_BASE}/categories`);
            if (!res.ok) throw new Error("Không thể tải danh mục");
            const data = await res.json();
            const cats = Array.isArray(data) ? data : (data.data || []);
            listEl.innerHTML = cats
                .map(c => `<a href="formcategory.html?id=${c.id}" class="nav-link text-light">${c.name}</a>`)
                .join("");
        } catch (err) {
            console.error("Lỗi khi tải danh mục:", err);
            listEl.innerHTML = `<span class="text-danger">Không tải được danh mục</span>`;
        }
    }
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
            return this.request(`/reader/profile`, "GET");
        }

        async updateProfile(data) {
            return this.request(`/reader/profile`, "PUT", data);
        }

        // Password change method removed for Google login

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
            return data;
        }
    }

    /* ==============================
     *  AUTHOR APPLICATION HANDLER
     * ============================== */
    class AuthorApplicationHandler {
        constructor() {
            this.form = document.getElementById('authorApplicationForm');
            this.avatarInput = document.getElementById('authorAvatar');
            this.uploadBtn = document.getElementById('uploadAvatarBtn');
            this.avatarPreview = document.getElementById('avatarPreview');
            this.specialtyButtons = document.querySelectorAll('.specialty-btn');
            this.selectedSpecialties = [];
            this.avatarFile = null;
        }

        init() {
            this.bindEvents();
        }

        showMessage(text, type = 'danger') {
            const messageDiv = document.getElementById('message');
            if (messageDiv) {
                messageDiv.textContent = text;
                messageDiv.className = `alert alert-${type} show`;
                setTimeout(() => {
                    messageDiv.classList.remove('show');
                }, 4000);
            }
        }

        bindEvents() {
            // Upload avatar button click
            if (this.uploadBtn) {
                this.uploadBtn.addEventListener('click', () => {
                    this.avatarInput.click();
                });
            }

            // Avatar file change
            if (this.avatarInput) {
                this.avatarInput.addEventListener('change', (e) => {
                    this.handleAvatarUpload(e);
                });
            }

            // Specialty buttons toggle
            this.specialtyButtons.forEach(btn => {
                btn.addEventListener('click', () => {
                    this.toggleSpecialty(btn);
                });
            });

            // Form submit
            if (this.form) {
                this.form.addEventListener('submit', (e) => {
                    this.handleSubmit(e);
                });
            }

            // Character count for bio
            const bioTextarea = document.getElementById('authorBio');
            if (bioTextarea) {
                bioTextarea.addEventListener('input', (e) => {
                    const maxLength = 400;
                    const currentLength = e.target.value.length;
                    if (currentLength > maxLength) {
                        e.target.value = e.target.value.substring(0, maxLength);
                    }
                });
            }

            // Cancel button
            const cancelBtn = document.getElementById('cancelAuthorFormBtn');
            if (cancelBtn) {
                cancelBtn.addEventListener('click', () => {
                    // Switch back to profile section
                    const profilePage = window.profilePageInstance;
                    if (profilePage) {
                        profilePage.showSection('profileSection');
                    }
                });
            }
        }

        handleAvatarUpload(e) {
            const file = e.target.files[0];
            if (!file) return;

            // Validate file size (max 10MB)
            if (file.size > 10 * 1024 * 1024) {
                this.showMessage('Kích thước file không được vượt quá 10MB');
                return;
            }

            // Validate file type
            if (!file.type.startsWith('image/')) {
                this.showMessage('Vui lòng chọn file ảnh (PNG, JPEG, etc.)');
                return;
            }

            this.avatarFile = file;

            // Preview image
            const reader = new FileReader();
            reader.onload = (event) => {
                this.avatarPreview.innerHTML = `<img src="${event.target.result}" style="width: 100%; height: 100%; object-fit: cover;">`;
            };
            reader.readAsDataURL(file);
        }

        toggleSpecialty(btn) {
            const value = btn.dataset.value;
            
            if (btn.classList.contains('active')) {
                btn.classList.remove('active');
                this.selectedSpecialties = this.selectedSpecialties.filter(s => s !== value);
            } else {
                btn.classList.add('active');
                this.selectedSpecialties.push(value);
            }
        }

        handleSubmit(e) {
            e.preventDefault();

            // Validate specialties
            if (this.selectedSpecialties.length === 0) {
                this.showMessage('Vui lòng chọn ít nhất một lĩnh vực chuyên môn');
                return;
            }

            // Get form data
            const formData = {
                name: document.getElementById('authorName').value,
                email: document.getElementById('authorEmail').value,
                phone: document.getElementById('authorPhone').value,
                position: document.getElementById('authorPosition').value,
                bio: document.getElementById('authorBio').value,
                specialties: this.selectedSpecialties,
                github: document.getElementById('authorGithub').value,
                facebook: document.getElementById('authorFacebook').value,
                avatar: this.avatarFile
            };

            console.log('Form data to submit:', formData);

            // Show success message
            this.showMessage('Đăng ký trở thành tác giả thành công! Chào mừng bạn đến với .TheGRID.', 'success');
            
            // Update user role to author (simulate approval)
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            currentUser.role = 'author';
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            // Update menu after successful registration
            setTimeout(() => {
                const profilePage = window.profilePageInstance;
                if (profilePage) {
                    profilePage.setupMenuBasedOnRole();
                    profilePage.showSection('profileSection');
                }
            }, 2000);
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
            this.profileForm = document.getElementById('profileEditForm');
            this.usernameInput = document.getElementById('username');
            this.fullNameInput = document.getElementById('fullName');
            this.emailInput = document.getElementById('email');
            this.editBtnContainer = document.querySelector('.button-group');
            // Password-related elements removed for Google login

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
    switch (user.role) {
        case 'author':
            // Tác giả
            subscriptionLink.style.display = 'block';
            subscriptionLink.textContent = 'Tạo bài viết';
            subscriptionLink.href = '#authorinfo';
            break;

        case 'admin':
            // Quản trị viên
            subscriptionLink.style.display = 'block';
            subscriptionLink.textContent = 'Quản lý tác giả và bài viết ';
            subscriptionLink.href = "formadmin.html";
            break;

        case 'reader':
        default:
            // Độc giả
            subscriptionLink.style.display = 'block';
            subscriptionLink.textContent = 'Đăng kí trở thành tác giả';
            subscriptionLink.href = '#subscription';
            break;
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
                // Handle special case for subscriptionLink
                if (sectionId === 'subscriptionSection' && link.id === 'subscriptionLink') {
                    link.classList.add('active');
                } else if (link.id === sectionId.replace('Section', 'Link')) {
                    link.classList.add('active');
                }
            });
        }

        async loadProfile() { 
            try {
                const response = await this.userService.getProfile();
                const user = response.user;

                this.originalProfileData = {
                    fullName: user.fullName || user.username || '',
                    email: user.email || ''
                };
                
                //
                if (this.greetingHeader) {
                    this.greetingHeader.textContent = `Xin chào, ${this.originalProfileData.fullName}!`;
                }
                //
                const viewUsername = document.getElementById('viewUsername');
                const viewFullName = document.getElementById('viewFullName');
                const viewEmail = document.getElementById('viewEmail');
                
                if (viewUsername) viewUsername.textContent = user.username || 'N/A';
                if (viewFullName) viewFullName.textContent = this.originalProfileData.fullName;
                if (viewEmail) viewEmail.textContent = this.originalProfileData.email;
                //
                if (this.usernameInput) this.usernameInput.value = user.username || '';
                if (this.fullNameInput) this.fullNameInput.value = this.originalProfileData.fullName;
                if (this.emailInput) this.emailInput.value = this.originalProfileData.email;

                this.resetEditButton();
            } catch (err) {
                console.error(err);
                this.showMessage("Không thể tải hồ sơ người dùng, vui lòng đăng nhập lại.");
                handleLogout();
            }
        }

        async saveProfile(e) {
    e.preventDefault();

    const updatedData = {
        username: this.usernameInput.value.trim(),
        fullName: this.fullNameInput.value.trim(),
        email: this.emailInput.value.trim()
    };

    const currentPassword = document.getElementById('currentPassword')?.value.trim();
    const newPassword = document.getElementById('newPassword')?.value.trim();
    const confirmPassword = document.getElementById('confirmPassword')?.value.trim();

    // Nếu người dùng muốn đổi mật khẩu
    if (newPassword || confirmPassword || currentPassword) {
        if (!currentPassword || !newPassword || !confirmPassword) {
            this.showMessage("Vui lòng nhập đủ 3 ô mật khẩu để đổi mật khẩu");
            return;
        }
        if (newPassword !== confirmPassword) {
            this.showMessage("Mật khẩu xác nhận không trùng khớp");
            return;
        }
        updatedData.currentPassword = currentPassword;
        updatedData.newPassword = newPassword;
    }

    try {
        const res = await this.userService.updateProfile(updatedData);
        this.showMessage(res.message || "Cập nhật hồ sơ thành công!", "success");

        this.originalProfileData = {
            username: updatedData.username,
            fullName: updatedData.fullName,
            email: updatedData.email
        };

        // Cập nhật hiển thị
        this.greetingHeader.textContent = `Xin chào, ${updatedData.fullName}!`;
        document.getElementById('viewUsername').textContent = updatedData.username;
        document.getElementById('viewFullName').textContent = updatedData.fullName;
        document.getElementById('viewEmail').textContent = updatedData.email;

        // Xóa nội dung ô mật khẩu sau khi cập nhật
        if (document.getElementById('currentPassword')) document.getElementById('currentPassword').value = '';
        if (document.getElementById('newPassword')) document.getElementById('newPassword').value = '';
        if (document.getElementById('confirmPassword')) document.getElementById('confirmPassword').value = '';

        this.disableEditMode();
    } catch (err) {
        console.error(err);
        this.showMessage(err.message || "Không thể lưu hồ sơ, vui lòng thử lại sau");
    }
}


        // Password change functionality removed for Google login

        enableEditMode() {
            // Hide view mode and show edit form
            const profileView = document.getElementById('profileView');
            const profileEditForm = document.getElementById('profileEditForm');
            
            if (profileView) profileView.style.display = 'none';
            if (profileEditForm) profileEditForm.style.display = 'block';
            
            if (this.fullNameInput) this.fullNameInput.readOnly = false;
            if (this.emailInput) this.emailInput.readOnly = false;
        }

        disableEditMode() {
            // Show view mode and hide edit form
            const profileView = document.getElementById('profileView');
            const profileEditForm = document.getElementById('profileEditForm');
            
            if (profileView) profileView.style.display = 'block';
            if (profileEditForm) profileEditForm.style.display = 'none';
            
            if (this.fullNameInput) {
                this.fullNameInput.readOnly = true;
                this.fullNameInput.value = this.originalProfileData.fullName;
            }
            if (this.emailInput) {
                this.emailInput.readOnly = true;
                this.emailInput.value = this.originalProfileData.email;
            }
        }

        resetEditButton() {
            const editBtn = document.getElementById('editProfileBtn');
            if (editBtn) {
                editBtn.addEventListener('click', () => this.enableEditMode());
            }
        }
        async loadFollowedCategories() {
  const listContainer = document.getElementById('followedCategoriesList');
  if (!listContainer) return;

  listContainer.innerHTML = "<p>Đang tải danh sách chủ đề bạn theo dõi...</p>";

  try {
    // --- Lấy danh sách ID chủ đề đã theo dõi ---
    const res = await fetch(`${this.userService.baseUrl}/reader/followed-categories`, {
      headers: { Authorization: `Bearer ${this.userService.token}` }
    });

    if (!res.ok) throw new Error("Không lấy được danh sách chủ đề đã theo dõi");
    const data = await res.json();

    const categories = data.categories || [];
    if (categories.length === 0) {
      listContainer.innerHTML = "<p>Bạn chưa theo dõi chủ đề nào.</p>";
      return;
    }

    // --- Lấy toàn bộ categories để map ID -> tên ---
    const allCatsRes = await fetch(`${this.userService.baseUrl}/categories`);
    const allCatsData = await allCatsRes.json();
    const allCats = allCatsData.data || allCatsData;

    const followedCats = categories
      .map(id => allCats.find(c => c.id == id))
      .filter(Boolean);

    // --- Hiển thị danh sách có nút  ---
    listContainer.innerHTML = `
      <ul class="list-group bg-dark border-0 p-0 m-0">
        ${followedCats.map(cat => `
          <li class="list-group-item bg-dark text-light d-flex justify-content-between align-items-center border-0 py-2 px-3">
            <span>${cat.name}</span>
            <button class="btn btn-sm btn-outline-danger unfollow-btn" data-id="${cat.id}">❌</button>
          </li>
        `).join("")}
      </ul>
    `;

    // --- Gắn sự kiện cho các nút Unfollow ---
    listContainer.querySelectorAll(".unfollow-btn").forEach(btn => {
      btn.addEventListener("click", async (e) => {
        const catId = e.target.dataset.id;
        try {
          const res = await fetch(`${this.userService.baseUrl}/reader/unfollow-category`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${this.userService.token}`,
            },
            body: JSON.stringify({ categoryId: catId }),
          });

          if (!res.ok) throw new Error("Không thể hủy theo dõi chủ đề này");

          // Xóa phần tử khỏi giao diện
          e.target.closest("li").remove();

          // Nếu không còn chủ đề nào → thông báo
          if (!listContainer.querySelector("li")) {
            listContainer.innerHTML = "<p>Bạn chưa theo dõi chủ đề nào.</p>";
          }

        } catch (err) {
          console.error("Unfollow error:", err);
          alert("Có lỗi khi hủy theo dõi chủ đề này.");
        }
      });
    });

  } catch (err) {
    console.error("loadFollowedCategories error:", err);
    listContainer.innerHTML = "<p>Không thể tải danh mục theo dõi.</p>";
  }
}


        bindEvents() {
            this.menuLinks.forEach(link => {
                link.addEventListener('click', e => {
                    e.preventDefault();
                    if (link.id !== 'logoutBtn') {
                        // Handle special case for subscriptionLink
                        if (link.id === 'subscriptionLink') {
                            if (link.href.includes('#subscription')) {
                                this.showSection('subscriptionSection');
                            }
                        
                            // Note: #authorinfo content will be added later
                        }
                        if (link.id === 'followedCategoriesLink') {
                            this.showSection('followedCategoriesSection');
                            this.loadFollowedCategories();
                            }

                        else {
                            const sectionId = link.id.replace('Link', 'Section');
                            this.showSection(sectionId);
                        }
                    }
                });
            });

            if (this.profileForm) {
                this.profileForm.addEventListener('submit', e => this.saveProfile(e));
            }
            
            // Cancel edit button
            const cancelEditBtn = document.getElementById('cancelEditBtn');
            if (cancelEditBtn) {
                cancelEditBtn.addEventListener('click', () => this.disableEditMode());
            }
            
            // Save profile button
            const saveProfileBtn = document.getElementById('saveProfileBtn');
            if (saveProfileBtn) {
                saveProfileBtn.addEventListener('click', (e) => this.saveProfile(e));
            }
            // Password change functionality removed for Google login

            const logoutBtn = document.getElementById('logoutBtn');
            if (logoutBtn) {
                logoutBtn.addEventListener('click', e => {
                    e.preventDefault();
                    if (confirm("Bạn có chắc muốn đăng xuất?")) handleLogout();
                });
            }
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
    const authorHandler = new AuthorApplicationHandler();
    
    // Make profilePage globally accessible for cross-component communication
    window.profilePageInstance = profilePage;
    loadCategoriesToHeader();
    profilePage.init();
    authorHandler.init();
});
