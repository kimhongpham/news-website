
document.addEventListener('DOMContentLoaded', () => {
    const API_BASE = "http://localhost:3000";
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (!token || !user) {
        handleLogout();
        return;
    }

    // Load categories to header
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
            listEl.innerHTML = `<span class="text-danger">Không tải được danh mục</span>`;
        }
    }

    class UserService {
        constructor(baseUrl, token) {
            this.baseUrl = baseUrl;
            this.token = token;
        }

        async getProfile() { return this.request('/reader/profile', 'GET'); }
        async updateProfile(data) { return this.request('/reader/profile', 'PUT', data); }
        async getFollowedCategories() { return this.request('/reader/followed-categories', 'GET'); }
        async unfollowCategory(categoryId) { return this.request('/reader/unfollow-category', 'POST', { categoryId }); }


        async request(path, method, body = null) {
            try {
                const res = await fetch(this.baseUrl + path, {
                    method,
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.token}`
                    },
                    body: body ? JSON.stringify(body) : null
                });
                
                if (!res.ok) {
                    const errorData = await res.json();
                    throw new Error(errorData.message || `HTTP ${res.status}`);
                }
                
                return await res.json();
            } catch (error) {
                if (error.message.includes('401')) {
                    handleLogout();
                    throw new Error('Phiên đăng nhập đã hết hạn');
                }
                throw error;
            }
        }
    }

    class AuthorApplicationHandler {
        constructor() {
            this.form = document.getElementById('authorApplicationForm');
            this.avatarInput = document.getElementById('authorAvatar');
            this.uploadBtn = document.getElementById('uploadAvatarBtn');
            this.avatarPreview = document.getElementById('avatarPreview');
            this.specialtyButtons = document.querySelectorAll('.specialty-btn');
            this.selectedSpecialties = [];
            this.avatarFile = null;
            this.API_BASE = "http://localhost:3000";
        }

        init() {
            this.bindEvents();
            this.checkExistingAuthorData();
        }

        async checkExistingAuthorData() {
            try {
                const token = localStorage.getItem('token');
                if (!token) return;

                const response = await fetch(`${this.API_BASE}/reader/author-status`, {
                    headers: { 'Authorization': `Bearer ${token}` }
                });

                if (response.ok) {
                    const data = await response.json();
                    
                    if (data.isAuthor && data.authorData) {
                        this.populateFormWithExistingData(data.authorData);
                        this.showMessage('Bạn đã là tác giả. Bạn có thể cập nhật thông tin bên dưới.', 'info');
                        return;
                    }
                    
                    if (data.authorRequest) {
                        this.displayAuthorRequestStatus(data.authorRequest);
                        const status = data.authorRequest.status;
                        const date = new Date(data.authorRequest.createdAt).toLocaleDateString('vi-VN');
                        
                        const messages = {
                            pending: `⏳ Đơn đăng ký (${date}) đang được xem xét.`,
                            rejected: `❌ Đơn đăng ký (${date}) bị từ chối. Lý do: ${data.authorRequest.rejectionReason || 'Không đáp ứng yêu cầu'}.`,
                            approved: '✅ Đăng ký đã được phê duyệt! Hệ thống đang cập nhật quyền.'
                        };
                        
                        if (messages[status]) {
                            this.showMessage(messages[status], status === 'rejected' ? 'warning' : status === 'approved' ? 'success' : 'info');
                            if (status === 'pending') this.form.style.display = 'none';
                        }
                    }
                }
            } catch (error) {
                // Silently fail - not critical
            }
        }
        
        displayAuthorRequestStatus(authorRequest) {
            const statusDiv = document.getElementById('authorRequestStatus');
            if (!statusDiv) return;
            
            const status = authorRequest.status;
            const date = new Date(authorRequest.createdAt).toLocaleDateString('vi-VN');
            
            const statusMap = {
                pending: { class: 'alert-info', icon: '⏳', text: 'Đơn đang chờ duyệt', detail: `Gửi ngày ${date}` },
                approved: { class: 'alert-success', icon: '✅', text: 'Đã phê duyệt', detail: `Phê duyệt ngày ${date}` },
                rejected: { class: 'alert-warning', icon: '❌', text: 'Đã từ chối', detail: authorRequest.rejectionReason || 'Không đáp ứng yêu cầu' }
            };
            
            const info = statusMap[status] || { class: 'alert-secondary', icon: '📝', text: 'Không xác định', detail: 'Liên hệ admin' };
            
            statusDiv.className = `alert ${info.class} show`;
            statusDiv.style.display = 'block';
            statusDiv.innerHTML = `<h5><strong>${info.icon} ${info.text}</strong></h5><p style="margin-bottom: 0; color: #666;">${info.detail}</p>`;
        }

        populateFormWithExistingData(authorData) {
            const fields = ['name', 'email', 'phone', 'position', 'bio', 'github', 'facebook'];
            fields.forEach(field => {
                const element = document.getElementById(`author${field.charAt(0).toUpperCase() + field.slice(1)}`);
                if (element && authorData[field]) element.value = authorData[field];
            });
            
            if (authorData.specialties?.length) {
                this.selectedSpecialties = [...authorData.specialties];
                this.specialtyButtons.forEach(btn => {
                    if (this.selectedSpecialties.includes(btn.dataset.value)) btn.classList.add('active');
                });
            }

            const submitBtn = this.form.querySelector('button[type="submit"]');
            if (submitBtn) submitBtn.textContent = 'CẬP NHẬT THÔNG TIN TÁC GIẢ';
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
            if (this.uploadBtn) this.uploadBtn.onclick = () => this.avatarInput.click();
            if (this.avatarInput) this.avatarInput.onchange = (e) => this.handleAvatarUpload(e);
            if (this.form) this.form.onsubmit = (e) => this.handleSubmit(e);
            
            this.specialtyButtons.forEach(btn => btn.onclick = () => this.toggleSpecialty(btn));
            
            const bioTextarea = document.getElementById('authorBio');
            if (bioTextarea) {
                bioTextarea.oninput = (e) => {
                    if (e.target.value.length > 400) e.target.value = e.target.value.substring(0, 400);
                };
            }

            const cancelBtn = document.getElementById('cancelAuthorFormBtn');
            if (cancelBtn) {
                cancelBtn.onclick = () => window.profilePageInstance?.showSection('profileSection');
            }
        }

        handleAvatarUpload(e) {
            const file = e.target.files[0];
            if (!file) return;

            if (file.size > 10 * 1024 * 1024) return this.showMessage('File quá lớn (max 10MB)');
            if (!file.type.startsWith('image/')) return this.showMessage('Chỉ chấp nhận file ảnh');

            this.avatarFile = file;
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

        async handleSubmit(e) {
            e.preventDefault();

            // Validate specialties (thêm fallback)
            if (this.selectedSpecialties.length === 0) {
                // Nếu không có specialty nào được chọn, thêm mặc định
                this.selectedSpecialties = ['AI Application'];
                console.log('No specialties selected, using default:', this.selectedSpecialties);
            }

            // Validate required fields
            const requiredFields = [
                { id: 'authorName', name: 'Họ và tên' },
                { id: 'authorEmail', name: 'Email' },
                { id: 'authorPhone', name: 'Số điện thoại' },
                { id: 'authorPosition', name: 'Vị trí công việc' },
                { id: 'authorBio', name: 'Mô tả về bản thân' }
            ];

            for (const field of requiredFields) {
                const element = document.getElementById(field.id);
                if (!element || !element.value.trim()) {
                    this.showMessage(`Vui lòng nhập ${field.name}`);
                    element?.focus();
                    return;
                }
            }

            // Validate email format (đơn giản hóa)
            const emailEl = document.getElementById('authorEmail');
            if (emailEl && !emailEl.value.includes('@')) {
                this.showMessage('Vui lòng nhập email hợp lệ');
                emailEl.focus();
                return;
            }
            
            // Validate phone (đơn giản hóa)
            const phoneEl = document.getElementById('authorPhone');
            if (phoneEl && phoneEl.value.trim().length < 10) {
                this.showMessage('Số điện thoại phải có ít nhất 10 số');
                phoneEl.focus();
                return;
            }
            
            const bio = document.getElementById('authorBio').value.trim();
            if (bio.length > 400) {
                this.showMessage('Mô tả không được vượt quá 400 ký tự');
                document.getElementById('authorBio').focus();
                return;
            }

            // Show loading state with progress indicator
            const submitBtn = e.target.querySelector('button[type="submit"]');
            const originalText = submitBtn.textContent;
            submitBtn.innerHTML = '<i class="bi bi-hourglass-split"></i> ĐANG XỬ LÝ...';
            submitBtn.disabled = true;
            
            // Disable form inputs during submission
            const formInputs = this.form.querySelectorAll('input, textarea, button');
            formInputs.forEach(input => input.disabled = true);

            try {
                // Show progress message
                this.showMessage('Đang gửi thông tin đăng ký tác giả...', 'info');

                // Prepare data for API (chỉ gửi reason)
                const bio = document.getElementById('authorBio').value.trim();
                const name = document.getElementById('authorName').value.trim();
                const position = document.getElementById('authorPosition').value.trim();
                
                const reason = `Tên: ${name}\nVị trí: ${position}\nMô tả: ${bio}\nChuyên môn: ${this.selectedSpecialties.join(', ')}`;

                // Get token from localStorage
                const token = localStorage.getItem('token');
                if (!token) {
                    throw new Error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
                }

                // Make API call to register as author with timeout
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

                console.log('Sending author request...');
                
                const response = await fetch(`${this.API_BASE}/reader/author-requests`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ reason }),
                    signal: controller.signal
                });

                clearTimeout(timeoutId);
                console.log('API response status:', response.status);
                const result = await response.json();
                console.log('API response data:', result);

                if (!response.ok) {
                    // Handle specific HTTP status codes
                    switch (response.status) {
                        case 400:
                            throw new Error(result.message || 'Thông tin đăng ký không hợp lệ');
                        case 401:
                            throw new Error('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại');
                        case 403:
                            throw new Error('Bạn không có quyền thực hiện thao tác này');
                        case 409:
                            throw new Error('Email này đã được sử dụng để đăng ký tác giả');
                        case 422:
                            throw new Error('Dữ liệu không hợp lệ: ' + (result.message || 'Vui lòng kiểm tra lại thông tin'));
                        case 500:
                            throw new Error('Lỗi máy chủ, vui lòng thử lại sau');
                        default:
                            throw new Error(result.message || 'Có lỗi xảy ra khi đăng ký tác giả');
                    }
                }

                // Hiển thị thông báo từ backend API response
                const successMessage = result.message || 'Đăng ký trở thành tác giả thành công!';
                this.showMessage('🎉 ' + successMessage, 'success');
                
                // Kiểm tra trạng thái đăng ký từ backend response
                const registrationStatus = result.status || 'pending'; // pending, approved, rejected
                
                // Cập nhật thông tin user dựa trên API response
                const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
                
                // Lưu thông tin đăng ký tác giả
                if (result.authorRequest) {
                    currentUser.authorRequest = {
                        id: result.authorRequest.id,
                        status: registrationStatus,
                        submittedAt: result.authorRequest.createdAt || new Date().toISOString()
                    };
                }
                
                // Chỉ cập nhật role nếu backend trả về role mới
                if (result.user && result.user.role) {
                    currentUser.role = result.user.role;
                    if (result.user.authorId) {
                        currentUser.authorId = result.user.authorId;
                    }
                    if (result.user.authorData) {
                        currentUser.authorData = result.user.authorData;
                    }
                }
                
                localStorage.setItem('user', JSON.stringify(currentUser));
                
                // Lưu thông báo thành công để hiển thị ở trang khác nếu cần
                localStorage.setItem('authorRegistrationMessage', successMessage);
                localStorage.setItem('authorRegistrationStatus', registrationStatus);
                
                // Reset form
                this.resetForm();
                
                // Hiển thị thông báo chi tiết dựa trên trạng thái
                setTimeout(() => {
                    const profilePage = window.profilePageInstance;
                    if (profilePage) {
                        profilePage.setupMenuBasedOnRole();
                    }
                    
                    // Hiển thị thông báo dựa trên trạng thái đăng ký
                    switch (registrationStatus) {
                        case 'approved':
                            this.showMessage('✅ Đăng ký của bạn đã được phê duyệt! Chào mừng bạn trở thành tác giả của TheGRID.', 'success');
                            setTimeout(() => {
                                window.location.href = 'authorprofile.html';
                            }, 2000);
                            break;
                            
                        case 'pending':
                            this.showMessage('⏳ Đăng ký của bạn đang được xem xét. Chúng tôi sẽ thông báo kết quả sớm nhất có thể.', 'info');
                            setTimeout(() => {
                                profilePage.showSection('profileSection');
                            }, 3000);
                            break;
                            
                        case 'rejected':
                            this.showMessage('❌ Đăng ký của bạn chưa được phê duyệt. Vui lòng liên hệ admin để biết thêm chi tiết.', 'warning');
                            setTimeout(() => {
                                profilePage.showSection('profileSection');
                            }, 3000);
                            break;
                            
                        default:
                            this.showMessage('📝 Đăng ký đã được gửi thành công. Vui lòng chờ phản hồi từ admin.', 'info');
                            setTimeout(() => {
                                profilePage.showSection('profileSection');
                            }, 3000);
                            break;
                    }
                }, 2000);

            } catch (error) {
                console.error('Author registration error:', error);
                
                // Handle different types of errors
                let errorMessage = 'Có lỗi xảy ra khi đăng ký tác giả. Vui lòng thử lại sau.';
                
                if (error.name === 'AbortError') {
                    errorMessage = 'Yêu cầu đã hết thời gian chờ. Vui lòng kiểm tra kết nối mạng và thử lại.';
                } else if (error.message.includes('fetch') || error.message.includes('NetworkError')) {
                    errorMessage = 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.';
                } else if (error.message.includes('token') || error.message.includes('đăng nhập') || error.message.includes('401')) {
                    errorMessage = 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.';
                    // Redirect to login after showing error
                    setTimeout(() => {
                        handleLogout();
                    }, 3000);
                } else if (error.message.includes('email') || error.message.includes('409')) {
                    errorMessage = 'Email này đã được sử dụng để đăng ký tác giả. Vui lòng sử dụng email khác.';
                } else if (error.message) {
                    errorMessage = error.message;
                }
                
                this.showMessage('❌ ' + errorMessage);
            } finally {
                // Reset button state and re-enable form
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
                
                // Re-enable form inputs
                formInputs.forEach(input => input.disabled = false);
            }
        }

        resetForm() {
            // Reset form fields
            if (this.form) {
                this.form.reset();
            }
            
            // Reset avatar preview
            if (this.avatarPreview) {
                this.avatarPreview.innerHTML = '<span class="avatar-preview-text">Chưa có ảnh</span>';
            }
            
            // Reset specialty buttons
            this.specialtyButtons.forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Reset selected specialties
            this.selectedSpecialties = [];
            this.avatarFile = null;
        }
    }

    class AuthorInfoHandler {
        constructor(userService) {
            this.userService = userService;
            this.API_BASE = "http://localhost:3000";
            this.currentPage = 1;
            this.articlesPerPage = 10;
        }

        init() {
            this.bindEvents();
        }

        bindEvents() {
            // Nút tạo bài viết
            const createArticleBtn = document.getElementById('createArticleBtn');
            const createFirstArticleBtn = document.getElementById('createFirstArticleBtn');
            
            if (createArticleBtn) {
                createArticleBtn.addEventListener('click', () => {
                    window.location.href = 'formcreatearticle.html';
                });
            }
            
            if (createFirstArticleBtn) {
                createFirstArticleBtn.addEventListener('click', () => {
                    window.location.href = 'formcreatearticle.html';
                });
            }
        }

        async loadAuthorInfo() {
            try {
                // Sử dụng thông tin user từ localStorage thay vì API không tồn tại
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                
                if (user.role === 'author') {
                    // Hiển thị thông tin từ user data
                    this.displayAuthorInfo({
                        name: user.fullName || user.username || 'Tác giả',
                        position: 'Tác giả TheGRID',
                        bio: 'Thành viên của cộng đồng TheGRID',
                        avatar: null,
                        github: null,
                        facebook: null
                    });
                }
            } catch (error) {
                this.showError('Không thể tải thông tin tác giả');
            }
        }

        displayAuthorInfo(authorData) {
            // Hiển thị avatar từ backend
            const avatarImg = document.getElementById('authorAvatarDisplay');
            const avatarPlaceholder = document.getElementById('authorAvatarPlaceholder');
            
            if (authorData.avatar && authorData.avatar.trim() !== '') {
                // Nếu có avatar URL từ backend
                avatarImg.src = authorData.avatar;
                avatarImg.style.display = 'block';
                avatarPlaceholder.style.display = 'none';
                
                // Xử lý lỗi load ảnh
                avatarImg.onerror = () => {
                    avatarImg.style.display = 'none';
                    avatarPlaceholder.style.display = 'flex';
                };
            } else {
                // Không có avatar từ backend
                avatarImg.style.display = 'none';
                avatarPlaceholder.style.display = 'flex';
            }

            // Hiển thị thông tin cơ bản từ backend (không có fallback cứng)
            const nameEl = document.getElementById('authorDisplayName');
            const positionEl = document.getElementById('authorDisplayPosition');
            const bioEl = document.getElementById('authorDisplayBio');
            
            // Tên tác giả - bắt buộc phải có từ backend
            if (nameEl) {
                if (authorData.name && authorData.name.trim() !== '') {
                    nameEl.textContent = authorData.name;
                } else {
                    nameEl.textContent = 'Chưa cập nhật tên';
                    nameEl.style.fontStyle = 'italic';
                    nameEl.style.color = '#666';
                }
            }
            
            // Vị trí công việc - lấy từ backend
            if (positionEl) {
                if (authorData.position && authorData.position.trim() !== '') {
                    positionEl.textContent = authorData.position;
                    positionEl.style.fontStyle = 'normal';
                    positionEl.style.color = '#ccc';
                } else {
                    positionEl.textContent = 'Chưa cập nhật vị trí công việc';
                    positionEl.style.fontStyle = 'italic';
                    positionEl.style.color = '#666';
                }
            }
            
            // Mô tả - lấy từ backend
            if (bioEl) {
                if (authorData.bio && authorData.bio.trim() !== '') {
                    bioEl.textContent = authorData.bio;
                    bioEl.style.fontStyle = 'normal';
                    bioEl.style.color = '#999';
                } else {
                    bioEl.textContent = 'Tác giả chưa cập nhật mô tả về bản thân.';
                    bioEl.style.fontStyle = 'italic';
                    bioEl.style.color = '#666';
                }
            }

            // Hiển thị social links chỉ khi có dữ liệu từ backend
            const githubLink = document.getElementById('authorGithubLink');
            const facebookLink = document.getElementById('authorFacebookLink');
            
            // Github link
            if (githubLink) {
                if (authorData.github && authorData.github.trim() !== '') {
                    githubLink.href = authorData.github;
                    githubLink.style.display = 'flex';
                } else {
                    githubLink.style.display = 'none';
                }
            }
            
            // Facebook link
            if (facebookLink) {
                if (authorData.facebook && authorData.facebook.trim() !== '') {
                    facebookLink.href = authorData.facebook;
                    facebookLink.style.display = 'flex';
                } else {
                    facebookLink.style.display = 'none';
                }
            }
        }

        async loadAuthorArticles() {
            const loadingEl = document.getElementById('articlesLoading');
            const noArticlesEl = document.getElementById('noArticlesState');
            const articlesListEl = document.getElementById('authorArticlesList');
            
            // Hiển thị loading
            if (loadingEl) loadingEl.style.display = 'block';
            if (noArticlesEl) noArticlesEl.style.display = 'none';
            if (articlesListEl) articlesListEl.style.display = 'none';

            try {
                // Lấy user ID từ localStorage
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                const authorId = user.id;
                
                if (!authorId) {
                    throw new Error('Không tìm thấy thông tin tác giả');
                }

                // Sử dụng API public để lấy bài viết theo author ID
                const response = await fetch(`${this.API_BASE}/author/${authorId}/articles?page=${this.currentPage}&limit=${this.articlesPerPage}`);

                if (!response.ok) {
                    throw new Error('Không thể tải danh sách bài viết');
                }

                const data = await response.json();
                const articles = data.articles || [];

                // Ẩn loading
                if (loadingEl) loadingEl.style.display = 'none';

                if (articles.length === 0) {
                    // Hiển thị trạng thái chưa có bài viết
                    if (noArticlesEl) noArticlesEl.style.display = 'block';
                } else {
                    // Hiển thị danh sách bài viết
                    this.displayArticlesList(articles);
                    if (articlesListEl) articlesListEl.style.display = 'block';
                }

            } catch (error) {
                if (loadingEl) loadingEl.style.display = 'none';
                // Nếu có lỗi, hiển thị trạng thái chưa có bài viết
                if (noArticlesEl) noArticlesEl.style.display = 'block';
                console.log('Không thể tải bài viết tác giả:', error.message);
            }
        }

        displayArticlesList(articles) {
            const articlesListEl = document.getElementById('authorArticlesList');
            if (!articlesListEl) return;

            const articlesHTML = articles.map(article => {
                // Xử lý ngày tháng từ backend
                let publishedDate = 'Chưa có ngày';
                if (article.createdAt) {
                    try {
                        publishedDate = new Date(article.createdAt).toLocaleDateString('vi-VN');
                    } catch (e) {
                        publishedDate = 'Ngày không hợp lệ';
                    }
                }
                
                // Lấy trạng thái từ backend
                const status = article.status || 'unknown';
                const statusText = this.getStatusText(status);
                const statusClass = this.getStatusClass(status);
                
                // Xử lý tiêu đề từ backend
                const title = article.title && article.title.trim() !== '' ? 
                    article.title : 'Tiêu đề chưa cập nhật';
                
                // Xử lý mô tả từ backend
                let excerpt = 'Chưa có mô tả';
                if (article.excerpt && article.excerpt.trim() !== '') {
                    excerpt = article.excerpt;
                } else if (article.content && article.content.trim() !== '') {
                    excerpt = article.content.substring(0, 100) + '...';
                }
                
                // Xử lý thumbnail từ backend
                const thumbnailHTML = article.thumbnail && article.thumbnail.trim() !== '' ? 
                    `<img src="${article.thumbnail}" alt="${title}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` +
                    `<div style="width: 100%; height: 100%; display: none; align-items: center; justify-content: center; color: #666; font-size: 12px;">Không có ảnh</div>` :
                    `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #666; font-size: 12px;">Không có ảnh</div>`;
                
                // Xử lý số liệu thống kê từ backend
                const views = article.views !== undefined && article.views !== null ? article.views : 0;
                const likes = article.likes !== undefined && article.likes !== null ? article.likes : 0;
                const comments = article.comments !== undefined && article.comments !== null ? article.comments : 0;
                
                return `
                    <div class="article-item" style="background: #1a1a1a; padding: 20px; border-radius: 8px; margin-bottom: 20px; display: flex; gap: 20px;">
                        <div class="article-thumbnail" style="width: 120px; height: 80px; background: #333; border-radius: 4px; flex-shrink: 0; overflow: hidden; position: relative;">
                            ${thumbnailHTML}
                        </div>
                        <div class="article-content" style="flex: 1;">
                            <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 10px;">
                                <h4 style="color: #fff; font-size: 16px; font-weight: 600; margin: 0; line-height: 1.4;">${title}</h4>
                                <span class="article-status ${statusClass}" style="padding: 4px 8px; border-radius: 12px; font-size: 12px; font-weight: 500;">${statusText}</span>
                            </div>
                            <p style="color: #999; font-size: 14px; margin: 0 0 10px 0; line-height: 1.5;">${excerpt}</p>
                            <div style="display: flex; justify-content: space-between; align-items: center;">
                                <div style="display: flex; gap: 15px; color: #666; font-size: 12px;">
                                    <span><i class="bi bi-calendar"></i> ${publishedDate}</span>
                                    <span><i class="bi bi-eye"></i> ${views}</span>
                                    <span><i class="bi bi-heart"></i> ${likes}</span>
                                    ${comments > 0 ? `<span><i class="bi bi-chat"></i> ${comments}</span>` : ''}
                                </div>
                                <div style="display: flex; gap: 10px;">
                                    <button class="btn-edit-article" data-id="${article.id}" style="padding: 6px 12px; background: transparent; border: 1px solid #ff4500; color: #ff4500; border-radius: 4px; font-size: 12px; cursor: pointer;">Chỉnh sửa</button>
                                    <button class="btn-delete-article" data-id="${article.id}" style="padding: 6px 12px; background: transparent; border: 1px solid #dc3545; color: #dc3545; border-radius: 4px; font-size: 12px; cursor: pointer;">Xóa</button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
            }).join('');

            articlesListEl.innerHTML = articlesHTML;

            // Gắn sự kiện cho các nút
            this.bindArticleEvents();
        }

        bindArticleEvents() {
            // Nút chỉnh sửa bài viết
            document.querySelectorAll('.btn-edit-article').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const articleId = e.target.dataset.id;
                    window.location.href = `formcreatearticle.html?edit=${articleId}`;
                });
            });

            // Nút xóa bài viết
            document.querySelectorAll('.btn-delete-article').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const articleId = e.target.dataset.id;
                    this.deleteArticle(articleId);
                });
            });
        }

        async deleteArticle(articleId) {
            if (!confirm('Bạn có chắc chắn muốn xóa bài viết này?')) {
                return;
            }

            // Chức năng xóa bài viết chưa được triển khai đầy đủ
            this.showError('Chức năng xóa bài viết chưa được triển khai đầy đủ');
        }

        getStatusText(status) {
            const statusMap = {
                'draft': 'Bản nháp',
                'pending': 'Chờ duyệt',
                'published': 'Đã đăng',
                'rejected': 'Bị từ chối',
                'archived': 'Đã lưu trữ',
                'deleted': 'Đã xóa',
                'unknown': 'Không xác định'
            };
            // Nếu backend trả về trạng thái không có trong map, hiển thị nguyên giá trị
            return statusMap[status] || `Trạng thái: ${status}`;
        }

        getStatusClass(status) {
            const classMap = {
                'draft': 'status-draft',
                'pending': 'status-pending', 
                'published': 'status-published',
                'rejected': 'status-rejected',
                'archived': 'status-draft', // Dùng màu giống draft
                'deleted': 'status-rejected', // Dùng màu giống rejected
                'unknown': 'status-default'
            };
            return classMap[status] || 'status-default';
        }

        showMessage(message, type = 'danger') {
            const messageDiv = document.getElementById('message');
            if (messageDiv) {
                const icons = { danger: '❌', success: '✅', info: 'ℹ️', warning: '⚠️' };
                messageDiv.textContent = (icons[type] || '') + ' ' + message;
                messageDiv.className = `alert alert-${type} show`;
                setTimeout(() => messageDiv.classList.remove('show'), 4000);
            }
        }
        
        showError(message) { this.showMessage(message, 'danger'); }
        showSuccess(message) { this.showMessage(message, 'success'); }
    }

    class ProfilePage {
        constructor(userService) {
            this.userService = userService;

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
            this.originalProfileData = {};
        }

        async init() {
            await this.checkAndUpdateUserRole();
            this.setupMenuBasedOnRole();
            this.loadProfile();
            this.bindEvents();
            this.showSection('profileSection');
        }

        async checkAndUpdateUserRole() {
            // Không cần gọi API, chỉ sử dụng thông tin từ localStorage
            // Role được cập nhật từ server khi đăng nhập
            return;
        }

        setupMenuBasedOnRole() {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            const subscriptionLink = document.getElementById('subscriptionLink');
            
            if (subscriptionLink) {
                subscriptionLink.onclick = null;
                
                switch (user.role) {
                    case 'author':
                        // Tác giả - hiển thị thông tin tác giả
                        subscriptionLink.style.display = 'block';
                        subscriptionLink.textContent = 'Thông tin tác giả';
                        subscriptionLink.href = '#authorinfo';
                        subscriptionLink.onclick = (e) => {
                            e.preventDefault();
                            this.showSection('authorinfoSection');
                            // Tải thông tin tác giả trực tiếp
                            this.loadAuthorInfo();
                            // Tải danh sách bài viết của tác giả
                            window.authorInfoHandlerInstance?.loadAuthorArticles();
                        };
                        break;

                    case 'admin':
                        // Quản trị viên - hiển thị nút quản lý và chuyển hướng
                        subscriptionLink.style.display = 'block';
                        subscriptionLink.textContent = 'Quản lý';
                        subscriptionLink.href = 'formadmin.html';
                        subscriptionLink.onclick = (e) => {
                            e.preventDefault();
                            window.location.href = 'formadmin.html';
                        };
                        break;

                    case 'reader':
                    default:
                        // Kiểm tra trạng thái đăng ký tác giả
                        const authorRequest = user.authorRequest;
                        
                        if (authorRequest) {
                            switch (authorRequest.status) {
                                case 'pending':
                                    subscriptionLink.style.display = 'block';
                                    subscriptionLink.textContent = '⏳ Đơn đăng ký đang chờ duyệt';
                                    subscriptionLink.href = '#subscription';
                                    subscriptionLink.onclick = (e) => {
                                        e.preventDefault();
                                        this.showSection('subscriptionSection');
                                    };
                                    break;
                                    
                                case 'rejected':
                                    subscriptionLink.style.display = 'block';
                                    subscriptionLink.textContent = '❌ Đăng ký lại tác giả';
                                    subscriptionLink.href = '#subscription';
                                    subscriptionLink.onclick = (e) => {
                                        e.preventDefault();
                                        this.showSection('subscriptionSection');
                                    };
                                    break;
                                    
                                case 'approved':
                                    subscriptionLink.style.display = 'block';
                                    subscriptionLink.textContent = '✅ Đăng ký đã được duyệt';
                                    subscriptionLink.href = 'authorprofile.html';
                                    subscriptionLink.onclick = null;
                                    break;
                                    
                                default:
                                    subscriptionLink.style.display = 'block';
                                    subscriptionLink.textContent = 'Đăng ký trở thành tác giả';
                                    subscriptionLink.href = '#subscription';
                                    subscriptionLink.onclick = (e) => {
                                        e.preventDefault();
                                        this.showSection('subscriptionSection');
                                    };
                                    break;
                            }
                        } else {
                            // Chưa có đơn đăng ký nào
                            subscriptionLink.style.display = 'block';
                            subscriptionLink.textContent = 'Đăng ký trở thành tác giả';
                            subscriptionLink.href = '#subscription';
                            subscriptionLink.onclick = (e) => {
                                e.preventDefault();
                                this.showSection('subscriptionSection');
                            };
                        }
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

        async loadAuthorInfo() {
            try {
                // Sử dụng user data trực tiếp thay vì API không tồn tại
                const user = JSON.parse(localStorage.getItem('user') || '{}');
                console.log('Loading author info for user:', user);
                
                if (user.role === 'author') {
                    // Hiển thị thông tin từ user data
                    
                    // Hiển thị thông tin
                    const nameEl = document.getElementById('authorDisplayName');
                    const positionEl = document.getElementById('authorDisplayPosition');
                    const bioEl = document.getElementById('authorDisplayBio');
                    
                    if (nameEl) nameEl.textContent = user.fullName || user.username || 'Tác giả';
                    if (positionEl) positionEl.textContent = 'Tác giả TheGRID';
                    if (bioEl) bioEl.textContent = 'Thành viên của cộng đồng TheGRID';

                    // Hiển thị avatar
                    const avatarImg = document.getElementById('authorAvatarDisplay');
                    const avatarPlaceholder = document.getElementById('authorAvatarPlaceholder');
                    
                    // Hiển thị avatar mặc định
                    if (avatarImg) avatarImg.style.display = 'none';
                    if (avatarPlaceholder) avatarPlaceholder.style.display = 'flex';

                    // Ẩn social links vì chưa có dữ liệu
                    const githubLink = document.getElementById('authorGithubLink');
                    const facebookLink = document.getElementById('authorFacebookLink');
                    
                    if (githubLink) githubLink.style.display = 'none';
                    if (facebookLink) facebookLink.style.display = 'none';
                    
                    console.log('Author info loaded successfully');
                } else {
                    console.log('User is not an author');
                }
            } catch (error) {
                console.error('Error loading author info:', error);
                // Hiển thị thông tin mặc định nếu có lỗi
                const nameEl = document.getElementById('authorDisplayName');
                const positionEl = document.getElementById('authorDisplayPosition');
                const bioEl = document.getElementById('authorDisplayBio');
                
                if (nameEl) nameEl.textContent = 'Tác giả';
                if (positionEl) positionEl.textContent = 'Tác giả TheGRID';
                if (bioEl) bioEl.textContent = 'Thành viên của cộng đồng TheGRID';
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
                            } else if (link.href.includes('#authorinfo')) {
                                this.showSection('authorinfoSection');
                                // Tải thông tin tác giả
                                this.loadAuthorInfo();
                                // Tải danh sách bài viết của tác giả
                                window.authorInfoHandlerInstance?.loadAuthorArticles();
                            } else if (link.href.includes('formadmin.html')) {
                                // Admin - chuyển hướng đến trang quản lý
                                window.location.href = 'formadmin.html';
                                return; // Ngăn không cho chạy các xử lý khác
                            }
                        } else if (link.id === 'followedCategoriesLink') {
                            this.showSection('followedCategoriesSection');
                            this.loadFollowedCategories();
                        } else {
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

    function handleLogout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = 'formlogin.html';
    }

    const userService = new UserService(API_BASE, token);
    const profilePage = new ProfilePage(userService);
    const authorHandler = new AuthorApplicationHandler();
    const authorInfoHandler = new AuthorInfoHandler(userService);
    
    window.profilePageInstance = profilePage;
    window.authorInfoHandlerInstance = authorInfoHandler;
    async function initializeApp() {
        try {
            await loadCategoriesToHeader();
            await profilePage.init();
            authorHandler.init();
            authorInfoHandler.init();
        } catch (error) {
            const messageDiv = document.getElementById('message');
            if (messageDiv) {
                messageDiv.textContent = 'Có lỗi khi tải trang. Vui lòng thử lại sau.';
                messageDiv.className = 'alert alert-danger show';
            }
        }
    }
    
    initializeApp();
});
