const API_BASE = "http://localhost:3000"; 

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

async function fetchArticles() {
    try {
        const latestRes = await fetch(`${API_BASE}/articles/latest`);
        if (!latestRes.ok) throw new Error("Không lấy được bài mới nhất");
        const latest = await latestRes.json();
        if (latest.data) renderMainArticle(latest.data);

        const res = await fetch(`${API_BASE}/articles`);
        if (!res.ok) throw new Error("Không lấy được danh sách articles");
        const result = await res.json();
        const articles = result.data || [];
        const filtered = articles.filter(a => a.id !== latest.data.id);
        renderArticleList(filtered);
        fetchTopCommented();
        fetchRandomArticles();
    } catch (err) {
        console.error("Fetch error:", err);
    }
}

class CategoryRenderer {
    renderCategories(categories) {
        const container = document.getElementById("categoriesList");
        if (!container) {
            console.warn("Element 'categoriesList' not found. Cannot render categories in header.");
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

document.addEventListener("DOMContentLoaded", () => {
  const authArea = document.getElementById("authArea");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const categoriesList = document.getElementById("categoriesList");

  // --- Render phần đăng nhập / tài khoản ---
  function renderAuth() {
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || !user) {
      authArea.innerHTML = `<a href="formlogin.html" class="signin-btn">Đăng nhập</a>`;
    } else {
      authArea.innerHTML = `<a href="formprofile.html" class="signin-btn">Tài khoản</a>`;
    }
  }

  // --- Menu toggle cho mobile ---
  if (menuToggle && mobileMenu && categoriesList) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();

      // Chỉ copy danh mục 1 lần duy nhất
      if (!mobileMenu.dataset.populated) {
        mobileMenu.innerHTML = categoriesList.innerHTML;
        mobileMenu.dataset.populated = "true";
      }

      // Hiển thị / ẩn menu
      mobileMenu.classList.toggle("active");
    });

    // Click ra ngoài thì ẩn menu
    document.addEventListener("click", (e) => {
      if (!mobileMenu.contains(e.target) && !menuToggle.contains(e.target)) {
        mobileMenu.classList.remove("active");
      }
    });

    // Khi resize về desktop thì ẩn menu
    window.addEventListener("resize", () => {
      if (window.innerWidth > 992) {
        mobileMenu.classList.remove("active");
      }
    });
  }

  // --- Gọi các hàm khởi tạo ---
  renderAuth();
  fetchArticles();
  fetchCategories();
});

