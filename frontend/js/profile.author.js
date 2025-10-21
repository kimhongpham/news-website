class AuthorApplicationHandler {
  constructor() {
    this.API_BASE = "http://localhost:3000";
    this.form = document.getElementById("authorApplicationForm");
    this.statusBox = document.getElementById("authorRequestStatus");
    this.uploadBtn = document.getElementById("uploadAvatarBtn");
    this.fileInput = document.getElementById("authorAvatar");
    this.preview = document.getElementById("avatarPreview");
  }

  init() {
    if (!this.form) return;

    this.prefillFromUser();
    this.fetchApplicationStatus();

    this.form.addEventListener("submit", (e) => this.handleSubmit(e));
    this.uploadBtn?.addEventListener("click", () => this.fileInput.click());
    this.fileInput?.addEventListener("change", (e) =>
      this.previewAvatar(e.target.files[0])
    );
    document
      .getElementById("cancelAuthorFormBtn")
      ?.addEventListener("click", () => this.resetForm());
  }

  prefillFromUser() {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user) return;

    const nameInput = document.getElementById("authorName");
    const emailInput = document.getElementById("authorEmail");
    const phoneInput = document.getElementById("authorPhone");

    if (nameInput && user.fullName) nameInput.value = user.fullName;
    if (emailInput && user.email) emailInput.value = user.email;
    if (phoneInput) phoneInput.value = user.phone || "";
  }

  previewAvatar(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      this.preview.innerHTML = `<img src="${e.target.result}" alt="Avatar" style="width:100px;height:100px;border-radius:50%;object-fit:cover;">`;
    };
    reader.readAsDataURL(file);
  }

  showMessage(message, type = "info") {
    if (!this.statusBox) return;
    this.statusBox.style.display = "block";
    this.statusBox.className = `alert alert-${type}`;
    this.statusBox.textContent = message;
    setTimeout(() => (this.statusBox.style.display = "none"), 5000);
  }

  resetForm() {
    this.form.reset();
    this.preview.innerHTML = `<span class="avatar-preview-text">Chưa có ảnh</span>`;
  }

  async fetchApplicationStatus() {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const res = await fetch(`${this.API_BASE}/reader/author-requests`, {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
      });
      const result = await res.json().catch(() => ({}));
      if (!result.data) return;

      const request = result.data;
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      user.authorRequest = request;
      localStorage.setItem("user", JSON.stringify(user));

      if (request.status === "pending" || request.status === "approved") {
        this.showMessage(
          `Yêu cầu của bạn hiện đang: ${request.status}`,
          "info"
        );
        this.form.style.display = "none";
      }
    } catch (err) {
      console.error("fetchApplicationStatus error:", err);
    }
  }

  async handleSubmit(e) {
    e.preventDefault();

    const reason = document.getElementById("authorBio").value.trim();
    if (!reason)
      return this.showMessage("Vui lòng nhập mô tả bản thân.", "warning");

    const token = localStorage.getItem("token");
    if (!token) {
      return this.showMessage(
        "Vui lòng đăng nhập trước khi gửi yêu cầu.",
        "danger"
      );
    }

    const submitBtn = this.form.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = "Đang gửi...";

    try {
      const response = await fetch(`${this.API_BASE}/reader/author-requests`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ reason }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Gửi yêu cầu thất bại.");
      }

      this.showMessage(
        result.message || "Đã gửi yêu cầu thành công!",
        "success"
      );
      this.resetForm();
    } catch (err) {
      this.showMessage(err.message || "Lỗi kết nối đến máy chủ.", "danger");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "ĐĂNG KÝ TRỞ THÀNH TÁC GIẢ";
    }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const handler = new AuthorApplicationHandler();
  handler.init();
});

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
    const createArticleBtn = document.getElementById("createArticleBtn");
    const createFirstArticleBtn = document.getElementById(
      "createFirstArticleBtn"
    );

    if (createArticleBtn) {
      createArticleBtn.addEventListener("click", () => {
        window.location.href = "formcreatearticle.html";
      });
    }

    if (createFirstArticleBtn) {
      createFirstArticleBtn.addEventListener("click", () => {
        window.location.href = "formcreatearticle.html";
      });
    }
  }

  async loadAuthorInfo() {
    try {
      // Sử dụng thông tin user từ localStorage thay vì API không tồn tại
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      if (user.role === "author") {
        // Hiển thị thông tin từ user data
        this.displayAuthorInfo({
          name: user.fullName || user.username || "Tác giả",
          position: "Tác giả TheGRID",
          bio: "Thành viên của cộng đồng TheGRID",
          avatar: null,
          github: null,
          facebook: null,
        });
      }
    } catch (error) {
      this.showError("Không thể tải thông tin tác giả");
    }
  }

  displayAuthorInfo(authorData) {
    // Hiển thị avatar từ backend
    const avatarImg = document.getElementById("authorAvatarDisplay");
    const avatarPlaceholder = document.getElementById(
      "authorAvatarPlaceholder"
    );

    if (authorData.avatar && authorData.avatar.trim() !== "") {
      // Nếu có avatar URL từ backend
      avatarImg.src = authorData.avatar;
      avatarImg.style.display = "block";
      avatarPlaceholder.style.display = "none";

      // Xử lý lỗi load ảnh
      avatarImg.onerror = () => {
        avatarImg.style.display = "none";
        avatarPlaceholder.style.display = "flex";
      };
    } else {
      // Không có avatar từ backend
      avatarImg.style.display = "none";
      avatarPlaceholder.style.display = "flex";
    }

    // Hiển thị thông tin cơ bản từ backend (không có fallback cứng)
    const nameEl = document.getElementById("authorDisplayName");
    const positionEl = document.getElementById("authorDisplayPosition");
    const bioEl = document.getElementById("authorDisplayBio");

    // Tên tác giả - bắt buộc phải có từ backend
    if (nameEl) {
      if (authorData.name && authorData.name.trim() !== "") {
        nameEl.textContent = authorData.name;
      } else {
        nameEl.textContent = "Chưa cập nhật tên";
        nameEl.style.fontStyle = "italic";
        nameEl.style.color = "#666";
      }
    }

    // Vị trí công việc - lấy từ backend
    if (positionEl) {
      if (authorData.position && authorData.position.trim() !== "") {
        positionEl.textContent = authorData.position;
        positionEl.style.fontStyle = "normal";
        positionEl.style.color = "#ccc";
      } else {
        positionEl.textContent = "Chưa cập nhật vị trí công việc";
        positionEl.style.fontStyle = "italic";
        positionEl.style.color = "#666";
      }
    }

    // Mô tả - lấy từ backend
    if (bioEl) {
      if (authorData.bio && authorData.bio.trim() !== "") {
        bioEl.textContent = authorData.bio;
        bioEl.style.fontStyle = "normal";
        bioEl.style.color = "#999";
      } else {
        bioEl.textContent = "Tác giả chưa cập nhật mô tả về bản thân.";
        bioEl.style.fontStyle = "italic";
        bioEl.style.color = "#666";
      }
    }

    // Hiển thị social links chỉ khi có dữ liệu từ backend
    const githubLink = document.getElementById("authorGithubLink");
    const facebookLink = document.getElementById("authorFacebookLink");

    // Github link
    if (githubLink) {
      if (authorData.github && authorData.github.trim() !== "") {
        githubLink.href = authorData.github;
        githubLink.style.display = "flex";
      } else {
        githubLink.style.display = "none";
      }
    }

    // Facebook link
    if (facebookLink) {
      if (authorData.facebook && authorData.facebook.trim() !== "") {
        facebookLink.href = authorData.facebook;
        facebookLink.style.display = "flex";
      } else {
        facebookLink.style.display = "none";
      }
    }
  }

  async loadAuthorArticles() {
    const loadingEl = document.getElementById("articlesLoading");
    const noArticlesEl = document.getElementById("noArticlesState");
    const articlesListEl = document.getElementById("authorArticlesList");

    // Hiển thị loading
    if (loadingEl) loadingEl.style.display = "block";
    if (noArticlesEl) noArticlesEl.style.display = "none";
    if (articlesListEl) articlesListEl.style.display = "none";

    try {
      // Lấy user ID từ localStorage
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const authorId = user.authorId || user.id;

      if (!authorId || isNaN(Number(authorId))) {
        console.warn("⚠️ Không tìm thấy authorId hợp lệ:", user);
        throw new Error("Không tìm thấy thông tin tác giả hợp lệ");
      }

      const response = await fetch(
        `${this.API_BASE}/author/${authorId}/articles?page=${this.currentPage}&limit=${this.articlesPerPage}`
      );

      if (!response.ok) {
        throw new Error("Không thể tải danh sách bài viết");
      }

      const data = await response.json();
      const articles = data.articles || [];

      // Ẩn loading
      if (loadingEl) loadingEl.style.display = "none";

      if (articles.length === 0) {
        // Hiển thị trạng thái chưa có bài viết
        if (noArticlesEl) noArticlesEl.style.display = "block";
      } else {
        // Hiển thị danh sách bài viết
        this.displayArticlesList(articles);
        if (articlesListEl) articlesListEl.style.display = "block";
      }
    } catch (error) {
      if (loadingEl) loadingEl.style.display = "none";
      // Nếu có lỗi, hiển thị trạng thái chưa có bài viết
      if (noArticlesEl) noArticlesEl.style.display = "block";
      console.log("Không thể tải bài viết tác giả:", error.message);
    }
  }

  displayArticlesList(articles) {
    const articlesListEl = document.getElementById("authorArticlesList");
    if (!articlesListEl) return;

    const articlesHTML = articles
      .map((article) => {
        // Xử lý ngày tháng từ backend
        let publishedDate = "Chưa có ngày";
        if (article.createdAt) {
          try {
            publishedDate = new Date(article.createdAt).toLocaleDateString(
              "vi-VN"
            );
          } catch (e) {
            publishedDate = "Ngày không hợp lệ";
          }
        }

        // Lấy trạng thái từ backend
        const status = article.status || "unknown";
        const statusText = this.getStatusText(status);
        const statusClass = this.getStatusClass(status);

        // Xử lý tiêu đề từ backend
        const title =
          article.title && article.title.trim() !== ""
            ? article.title
            : "Tiêu đề chưa cập nhật";

        // Xử lý mô tả từ backend
        let excerpt = "Chưa có mô tả";
        if (article.excerpt && article.excerpt.trim() !== "") {
          excerpt = article.excerpt;
        } else if (article.content && article.content.trim() !== "") {
          excerpt = article.content.substring(0, 100) + "...";
        }

        // Xử lý thumbnail từ backend
        const thumbnailHTML =
          article.thumbnail && article.thumbnail.trim() !== ""
            ? `<img src="${article.thumbnail}" alt="${title}" style="width: 100%; height: 100%; object-fit: cover;" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">` +
              `<div style="width: 100%; height: 100%; display: none; align-items: center; justify-content: center; color: #666; font-size: 12px;">Không có ảnh</div>`
            : `<div style="width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #666; font-size: 12px;">Không có ảnh</div>`;

        // Xử lý số liệu thống kê từ backend
        const views =
          article.views !== undefined && article.views !== null
            ? article.views
            : 0;
        const likes =
          article.likes !== undefined && article.likes !== null
            ? article.likes
            : 0;
        const comments =
          article.comments !== undefined && article.comments !== null
            ? article.comments
            : 0;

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
                                    ${
                                      comments > 0
                                        ? `<span><i class="bi bi-chat"></i> ${comments}</span>`
                                        : ""
                                    }
                                </div>
                                <div style="display: flex; gap: 10px;">
                                    <button class="btn-edit-article" data-id="${
                                      article.id
                                    }" style="padding: 6px 12px; background: transparent; border: 1px solid #ff4500; color: #ff4500; border-radius: 4px; font-size: 12px; cursor: pointer;">Chỉnh sửa</button>
                                    <button class="btn-delete-article" data-id="${
                                      article.id
                                    }" style="padding: 6px 12px; background: transparent; border: 1px solid #dc3545; color: #dc3545; border-radius: 4px; font-size: 12px; cursor: pointer;">Xóa</button>
                                </div>
                            </div>
                        </div>
                    </div>
                `;
      })
      .join("");

    articlesListEl.innerHTML = articlesHTML;

    // Gắn sự kiện cho các nút
    this.bindArticleEvents();
  }

  bindArticleEvents() {
    // Nút chỉnh sửa bài viết
    document.querySelectorAll(".btn-edit-article").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const articleId = e.target.dataset.id;
        window.location.href = `formcreatearticle.html?edit=${articleId}`;
      });
    });

    // Nút xóa bài viết
    document.querySelectorAll(".btn-delete-article").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const articleId = e.target.dataset.id;
        this.deleteArticle(articleId);
      });
    });
  }

  async deleteArticle(articleId) {
    if (!confirm("Bạn có chắc chắn muốn xóa bài viết này?")) {
      return;
    }

    // Chức năng xóa bài viết chưa được triển khai đầy đủ
    this.showError("Chức năng xóa bài viết chưa được triển khai đầy đủ");
  }

  getStatusText(status) {
    const statusMap = {
      draft: "Bản nháp",
      pending: "Chờ duyệt",
      published: "Đã đăng",
      rejected: "Bị từ chối",
      archived: "Đã lưu trữ",
      deleted: "Đã xóa",
      unknown: "Không xác định",
    };
    // Nếu backend trả về trạng thái không có trong map, hiển thị nguyên giá trị
    return statusMap[status] || `Trạng thái: ${status}`;
  }

  getStatusClass(status) {
    const classMap = {
      draft: "status-draft",
      pending: "status-pending",
      published: "status-published",
      rejected: "status-rejected",
      archived: "status-draft", // Dùng màu giống draft
      deleted: "status-rejected", // Dùng màu giống rejected
      unknown: "status-default",
    };
    return classMap[status] || "status-default";
  }

  showMessage(message, type = "danger") {
    const messageDiv = document.getElementById("message");
    if (messageDiv) {
      const icons = { danger: "❌", success: "✅", info: "ℹ️", warning: "⚠️" };
      messageDiv.textContent = (icons[type] || "") + " " + message;
      messageDiv.className = `alert alert-${type} show`;
      setTimeout(() => messageDiv.classList.remove("show"), 4000);
    }
  }

  showError(message) {
    this.showMessage(message, "danger");
  }
  showSuccess(message) {
    this.showMessage(message, "success");
  }
}
