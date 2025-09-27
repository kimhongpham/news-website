document.addEventListener('DOMContentLoaded', () => {
    // --- Khai báo hằng số và biến ---
    const API_BASE = "http://localhost:3000";
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    let originalProfileData = {}; // Lưu trữ dữ liệu gốc để có thể khôi phục khi nhấn "Cancel"
    const passwordModal = new bootstrap.Modal(document.getElementById('passwordModal'));

    // --- Lấy các element trên trang ---
    const messageDiv = document.getElementById('message');
    
    // Sections and Links
    const sections = document.querySelectorAll('.profile-section');
    const menuLinks = document.querySelectorAll('.menu-item');
    const profileLink = document.getElementById('profileLink');
    const logoutLink = document.getElementById('logoutLink');

    // Profile Form Elements
    const greetingHeader = document.querySelector('.greeting');
    const profileForm = document.getElementById('profileForm');
    const usernameInput = document.getElementById('username');
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password'); // This is a fake input to trigger modal
    
    // Buttons
    const editBtnContainer = document.querySelector('.button-group');
    const saveBtn = document.getElementById('editEmailBtn'); // Renamed to saveBtn for clarity
    const cancelBtn = document.getElementById('cancelBtn');

    // Password Modal Elements
    const savePasswordBtn = document.getElementById('savePasswordChange');
    const currentPasswordInput = document.getElementById('currentPassword');
    const newPasswordInput = document.getElementById('newPassword');
    const confirmPasswordInput = document.getElementById('confirmPassword');

    // --- Hàm tiện ích ---

    /**
     * Hiển thị thông báo cho người dùng
     * @param {string} text Nội dung thông báo
     * @param {string} type Loại thông báo ('success' hoặc 'danger')
     */
    function showMessage(text, type = 'danger') {
        messageDiv.textContent = text;
        messageDiv.className = `alert alert-${type} show`;
        setTimeout(() => {
            messageDiv.classList.remove('show');
        }, 4000); // Ẩn thông báo sau 4 giây
    }

    /**
     * Hiển thị một section cụ thể và cập nhật menu active
     * @param {string} sectionId ID của section cần hiển thị
     */
    function showSection(sectionId) {
        // Hide all sections
        sections.forEach(section => section.style.display = 'none');
        // Show the target section
        const activeSection = document.getElementById(sectionId);
        if (activeSection) activeSection.style.display = 'block';

        // Update active state in menu
        menuLinks.forEach(link => {
            link.classList.remove('active');
            if (link.id === sectionId.replace('Section', 'Link')) {
                link.classList.add('active');
            }
        });
    }
    
    /**
     * Chuyển form sang chế độ chỉnh sửa
     */
    function enableEditMode() {
        fullNameInput.readOnly = false;
        emailInput.readOnly = false;
        fullNameInput.focus();
        editBtnContainer.innerHTML = `
            <button type="submit" class="btn-save">Save Changes</button>
            <button type="button" class="btn-cancel" id="cancelEditBtn">Cancel</button>
        `;
        // Gắn lại sự kiện cho nút cancel mới
        document.getElementById('cancelEditBtn').addEventListener('click', disableEditMode);
    }

    /**
     * Chuyển form về chế độ chỉ xem và khôi phục dữ liệu gốc
     */
    function disableEditMode() {
        fullNameInput.readOnly = true;
        emailInput.readOnly = true;
        
        // Khôi phục dữ liệu gốc
        fullNameInput.value = originalProfileData.fullName;
        emailInput.value = originalProfileData.email;

        editBtnContainer.innerHTML = `
            <button type="button" class="btn-save" id="editProfileBtn">Edit Profile</button>
        `;
        // Gắn lại sự kiện cho nút edit mới
        document.getElementById('editProfileBtn').addEventListener('click', enableEditMode);
    }

    // --- Hàm xử lý chính ---

    /**
     * Tải dữ liệu người dùng từ server
     */
    async function loadUserProfile() {
        try {
            const response = await fetch(`${API_BASE}/users/profile`, {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                }
            });

            if (!response.ok) {
                // Nếu token hết hạn hoặc không hợp lệ, đăng xuất
                if (response.status === 401 || response.status === 403) {
                    handleLogout();
                }
                throw new Error('Could not fetch profile data.');
            }

            const data = await response.json();
            
            // Lưu dữ liệu gốc
            originalProfileData = {
                fullName: data.full_name,
                email: data.email
            };

            // Điền dữ liệu vào form
            greetingHeader.textContent = `Hi there, ${data.full_name}!`;
            usernameInput.value = data.username;
            fullNameInput.value = data.full_name;
            emailInput.value = data.email;

            // Thiết lập lại nút Edit ban đầu
            editBtnContainer.innerHTML = `<button type="button" class="btn-save" id="editProfileBtn">Edit Profile</button>`;
            document.getElementById('editProfileBtn').addEventListener('click', enableEditMode);

        } catch (error) {
            console.error('Error loading profile:', error);
            showMessage('Failed to load your profile. Please try logging in again.');
        }
    }

    /**
     * Xử lý cập nhật thông tin profile
     */
    async function handleProfileUpdate(e) {
        e.preventDefault();
        const updatedData = {
            fullName: fullNameInput.value,
            email: emailInput.value
        };

        try {
            const response = await fetch(`${API_BASE}/users/profile`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(updatedData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to update profile.');
            }

            showMessage('Profile updated successfully!', 'success');
            // Cập nhật lại dữ liệu gốc và thoát chế độ chỉnh sửa
            originalProfileData = { fullName: updatedData.fullName, email: updatedData.email };
            disableEditMode();
            // Cập nhật lại tên ở greeting
            greetingHeader.textContent = `Hi there, ${updatedData.fullName}!`;

        } catch (error) {
            showMessage(error.message);
        }
    }

    /**
     * Xử lý thay đổi mật khẩu
     */
    async function handlePasswordChange() {
        const currentPassword = currentPasswordInput.value;
        const newPassword = newPasswordInput.value;
        const confirmPassword = confirmPasswordInput.value;

        if (!currentPassword || !newPassword || !confirmPassword) {
            alert('Please fill in all password fields.');
            return;
        }

        if (newPassword !== confirmPassword) {
            alert('New passwords do not match.');
            return;
        }

        try {
            const response = await fetch(`${API_BASE}/users/password`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ currentPassword, newPassword })
            });
            
            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error || 'Failed to change password.');
            }

            passwordModal.hide();
            showMessage('Password changed successfully!', 'success');
            
            // Xóa các trường trong modal
            currentPasswordInput.value = '';
            newPasswordInput.value = '';
            confirmPasswordInput.value = '';

        } catch (error) {
            alert(`Error: ${error.message}`); // Hiển thị lỗi trong alert cho modal
        }
    }

    /**
     * Xử lý đăng xuất
     */
    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'formlogin.html';
    }


    // --- Initialization & Event Listeners ---
    
    // Kiểm tra đăng nhập
    if (!token || !user) {
        handleLogout();
        return; // Dừng thực thi script nếu không có token
    }

    // Tải dữ liệu người dùng khi trang được tải
    loadUserProfile();

    // Gắn sự kiện cho các link menu
    menuLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            if (link.id !== 'logoutLink') {
                const sectionId = link.id.replace('Link', 'Section');
                showSection(sectionId);
            }
        });
    });

    // Gắn sự kiện cho form
    profileForm.addEventListener('submit', handleProfileUpdate);

    // Mở modal đổi mật khẩu
    passwordInput.addEventListener('click', () => {
        passwordModal.show();
    });

    // Lưu thay đổi mật khẩu
    savePasswordBtn.addEventListener('click', handlePasswordChange);

    // Đăng xuất
    logoutLink.addEventListener('click', (e) => {
        e.preventDefault();
        if(confirm('Are you sure you want to log out?')) {
            handleLogout();
        }
    });

    // Hiển thị section profile mặc định
    showSection('profileSection');
});