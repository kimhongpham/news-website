const API_BASE = "http://localhost:3000"; 

// ================== RENDER FUNCTIONS ==================

// Render danh sách Top Stories dựa vào số comment nhiều nhất
function renderTopCommented(list) {
    const container = document.getElementById("top-stories");
    if (!container) return;
    container.innerHTML = "";
    list.forEach((a, idx) => {
        const li = document.createElement("div");
        li.className = "d-flex py-3 border-bottom align-items-start";
        li.innerHTML = `
            <div class="me-3 fw-bold text-danger">${idx + 1}</div>
            <div class="flex-grow-1">
                <h6 class="mb-1">
                    <a href="formarticle.html?id=${a.id}" class="text-light fw-semibold text-decoration-none">
                        ${a.title}
                    </a>
                </h6>
                <div class="small text-muted">
                    <span class="text-uppercase fw-bold">${a.author_name || "Unknown"}</span> • 
                    <span>${new Date(a.created_at).toLocaleDateString()}</span> • 
                    <i class="fa-regular fa-comment"></i> ${a.comment_count ?? 0}
                </div>
            </div>
            <div class="ms-3" style="width:80px;height:60px;flex-shrink:0;">
                <img src="${a.image_url}" alt="${a.title}" 
                     style="width:100%;height:100%;object-fit:cover;border-radius:4px;">
            </div>
        `;
        container.appendChild(li);
    });
}

// Render danh sách bài viết ngẫu nhiên (Random Articles)
function renderRandomArticles(list) {
    const container = document.getElementById("article-list");
    if (!container) return;
    container.innerHTML = "";
    list.forEach(a => {
        const div = document.createElement("div");
        div.classList.add("article-item", "mb-4");
        div.onclick = () => {
            window.location.href = `formarticle.html?id=${a.id}`;
        };
        div.style.cursor = "pointer";

        div.innerHTML = `
            <div class="d-flex">
                <img src="${a.image_url}" class="me-3" style="width:120px;height:80px;object-fit:cover;">
                <div>
                    <h5>${a.title}</h5>
                    <p class="text-muted small">${a.description || ""}</p>
                    <div class="meta small">
                        <span>${a.author_name || "Unknown"}</span> • 
                        <span>${new Date(a.created_at).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

// Render bài viết chính (hiển thị ở phần to nhất bên trái)
function renderMainArticle(article) {
    document.querySelector(".main-article").onclick = () => {
        window.location.href = `formarticle.html?id=${article.id}`;
    };
    document.querySelector(".main-thumbnail").innerHTML = `
        <img src="${article.image_url}" alt="${article.title}" class="img-fluid rounded">
    `;
    document.querySelector(".main-title").textContent = article.title;
    document.querySelector(".main-desc").textContent = article.description;
    document.querySelector(".author").textContent = article.author_name;
    document.querySelector(".time").textContent = new Date(article.created_at).toLocaleDateString();
    document.querySelector(".comments").textContent = article.comment_count ?? 0;
    document.querySelector(".comments").href = `formarticle.html?id=${article.id}#comments`;
}

// Render danh sách bài viết còn lại (ngoại trừ main article)
function renderArticleList(articles) {
    const container = document.getElementById("article-list");
    container.innerHTML = "";
    articles.forEach(a => {
        const div = document.createElement("div");
        div.classList.add("article-item", "mb-4");
        div.onclick = () => {
            window.location.href = `formarticle.html?id=${a.id}`;
        };
        div.style.cursor = 'pointer'; 

        div.innerHTML = `
            <div class="d-flex">
                <img src="${a.image_url}" class="me-3" style="width:120px;height:80px;object-fit:cover;">
                <div>
                    <h5>${a.title}</h5>
                    <p class="text-muted small">${a.description}</p>
                    <div class="meta small">
                        <span>${a.author_name}</span> • 
                        <span>${new Date(a.created_at).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
        `;
        container.appendChild(div);
    });
}

// Placeholder cho các hàm render khác (chưa dùng)
function renderTopStoriesDetailed(articles) {}
function renderTopStories(articles) {}
function renderLatest(articles) {}

// đổi nền

// ================== FETCH FUNCTIONS ==================

// Lấy dữ liệu bài viết (main article + list)
async function fetchArticles() {
    try {
        // Lấy bài mới nhất cho phần main article
        const latestRes = await fetch(`${API_BASE}/articles/latest`);
        if (!latestRes.ok) throw new Error("Không lấy được bài mới nhất");
        const latest = await latestRes.json();
        if (latest.data) {
            renderMainArticle(latest.data);
        }

        // Lấy danh sách bài viết còn lại
        const res = await fetch(`${API_BASE}/articles`);
        if (!res.ok) throw new Error("Không lấy được danh sách articles");
        const result = await res.json();
        const articles = result.data || [];

        // Loại bỏ bài mới nhất để tránh lặp
        const filtered = articles.filter(a => a.id !== latest.data.id);
        renderArticleList(filtered);

        // Gọi thêm các phần khác
        fetchTopCommented();
        fetchRandomArticles();

    } catch (err) {
        console.error("Fetch error:", err);
    }
}

// Lấy danh sách Top Stories nhiều comment
async function fetchTopCommented() {
    try {
        const res = await fetch(`${API_BASE}/articles/top-commented`);
        if (!res.ok) throw new Error("Không lấy được top commented");
        const { data } = await res.json();
        renderTopCommented(data);
    } catch (e) {
        console.error("Top commented error:", e);
    }
}

// Lấy danh sách Random Articles
async function fetchRandomArticles() {
    try {
        const res = await fetch(`${API_BASE}/articles/random`);
        if (!res.ok) throw new Error("Không lấy được random articles");
        const { data } = await res.json();
        renderRandomArticles(data);
    } catch (e) {
        console.error("Random articles error:", e);
    }
}

// Lấy danh mục (categories) và render ra menu
async function fetchCategories() {
    try {
        const res = await fetch(`${API_BASE}/categories`);
        if (!res.ok) throw new Error("Không lấy được categories");
        const { data } = await res.json();

        const renderer = new CategoryRenderer();
        renderer.renderCategories(data);
    } catch (e) {
        console.error("Categories error:", e);
    }
}


// ================== CLASS ==================

// Class để render danh mục (Categories)
class CategoryRenderer {
    renderCategories(categories) {
        const container = document.getElementById("categoriesList");
        if (!container) {
            console.warn("Element 'categoriesList' not found.");
            return;
        }

        if (!Array.isArray(categories) || categories.length === 0) {
            container.innerHTML = "<span>No categories available</span>";
            return;
        }

        container.innerHTML = categories.map(c => `
            <a href="formcategory.html?id=${c.id}" class="nav-link">${c.name}</a>
        `).join("");
    }
}


// ================== UI EVENTS ==================

// Toggle giữa "Stream" và "Following"
const btnStream = document.getElementById("btn-stream");
const btnFollowing = document.getElementById("btn-following");
const followingSection = document.getElementById("following-section");
const articleList = document.getElementById("article-list");

btnStream.addEventListener("click", async () => {
    btnStream.classList.add("active", "btn-dark");
    btnStream.classList.remove("btn-danger");
    btnFollowing.classList.remove("active", "btn-dark");
    btnFollowing.classList.add("btn-danger");
    followingSection.classList.add("d-none");
    articleList.classList.remove("d-none");

    await fetchRandomArticles();
});

btnFollowing.addEventListener("click", () => {
    btnFollowing.classList.add("active", "btn-dark");
    btnFollowing.classList.remove("btn-danger");
    btnStream.classList.remove("active", "btn-dark");
    btnStream.classList.add("btn-danger");
    followingSection.classList.remove("d-none");
    articleList.classList.add("d-none");
});


// ================== AUTH & INIT ==================

// Render trạng thái đăng nhập (Sign In / Account)
document.addEventListener("DOMContentLoaded", () => {
  const authArea = document.getElementById("authArea");

  function renderAuth() {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || !user) {
      authArea.innerHTML = `<a href="formlogin.html" class="signin-btn">Đăng nhập</a>`;
    } else {
      authArea.innerHTML = `<a href="formprofile.html" class="signin-btn">Tài khoản</a>`;
    }
  }

  renderAuth();
  fetchArticles();
  fetchCategories(); 
});
