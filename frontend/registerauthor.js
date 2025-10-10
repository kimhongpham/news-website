// registerauthor.js
document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = "http://localhost:3000";
    const token = localStorage.getItem('token');

    if (!token) {
        console.warn('No token found. User must be logged in to apply as author.');
        return;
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

            // TODO: Gọi API khi backend sẵn sàng
            // await fetch(API_BASE + '/reader/apply-author', {
            //     method: 'POST',
            //     headers: {
            //         'Authorization': `Bearer ${token}`,
            //         'Content-Type': 'application/json'
            //     },
            //     body: JSON.stringify(formData)
            // });

            // Show success message
            this.showMessage('Đơn đăng ký của bạn đã được gửi thành công! Chúng tôi sẽ xem xét và phản hồi sớm nhất có thể.', 'success');
            
            // Update user role to author (simulate approval)
            const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
            currentUser.role = 'author';
            localStorage.setItem('user', JSON.stringify(currentUser));
            
            // Redirect back to profile page after a short delay
            setTimeout(() => {
                window.location.href = 'formprofile.html';
            }, 2000);
        }
    }

    /* ==============================
     *  LOGOUT HANDLER
     * ============================== */
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Bạn có chắc chắn muốn đăng xuất?')) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = 'formlogin.html';
            }
        });
    }

    /* ==============================
     *  INIT
     * ============================== */
    const authorHandler = new AuthorApplicationHandler();
    authorHandler.init();
});
