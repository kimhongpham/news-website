const API_BASE = "http://localhost:3000";

/* -------------------- Render Categories -------------------- */
function renderCategories(categories) {
    const container = document.getElementById("categoriesList");
    if (!container) return;

    if (!Array.isArray(categories) || categories.length === 0) {
        container.innerHTML = "<span>No categories available</span>";
        return;
    }

    container.innerHTML = categories.map(c => `
        <a href="#" class="nav__link" data-id="${c.id}">${c.name}</a>
    `).join("");

    // ✅ Gắn sự kiện click cho từng category
    container.querySelectorAll(".nav__link").forEach(link => {
        link.addEventListener("click", async (e) => {
            e.preventDefault();
            const categoryId = link.getAttribute("data-id");

            // Lấy thông tin category
            const category = await fetchCategoryById(categoryId);
            if (category) {
                document.title = `TheGRID - ${category.name}`;
            }

            // Lấy bài báo theo category
            const articles = await fetchArticlesByCategory(categoryId);
            renderAdminArticles(articles);
        });
    });
}

/* -------------------- Render Articles trong Admin -------------------- */
function renderAdminArticles(articles) {
    const section = document.querySelector(".articles-section");
    if (!section) return;

    if (!articles.length) {
        section.innerHTML = "<p style='color:#fff'>Không có bài báo nào</p>";
        return;
    }

    section.innerHTML = articles.map(a => `
        <article class="article">
            <div class="article-content">
                <div class="article-meta">
                    ${a.author_name || "Unknown"} • ${new Date(a.created_at).toLocaleDateString()}
                </div>
                <h3 class="article-title">${a.title}</h3>
            </div>
            <img class="article-image" src="${a.image_url || "default.jpg"}" alt="Article image">
        </article>
    `).join("");
}

/* -------------------- API calls -------------------- */
async function fetchCategories() {
    try {
        const res = await fetch(`${API_BASE}/categories`);
        if (!res.ok) throw new Error("Không lấy được categories");
        const data = await res.json();
        return Array.isArray(data) ? data : data.data || [];
    } catch (e) {
        console.error("Categories error:", e);
        return [];
    }
}

async function fetchCategoryById(id) {
    try {
        const categories = await fetchCategories();
        return categories.find(c => c.id == id) || null;
    } catch (e) {
        console.error("Category error:", e);
        return null;
    }
}

async function fetchArticlesByCategory(id) {
    try {
        const res = await fetch(`${API_BASE}/articles/category/${id}`);
        if (!res.ok) throw new Error("Không lấy được articles trong category");
        const data = await res.json();
        return Array.isArray(data) ? data : data.data || [];
    } catch (e) {
        console.error("Articles error:", e);
        return [];
    }
}

/* -------------------- Khởi chạy trang Admin -------------------- */
async function initAdminPage() {
    const categories = await fetchCategories();
    renderCategories(categories);

    // Khi load trang lần đầu, lấy toàn bộ articles (nếu muốn)
    try {
        const res = await fetch(`${API_BASE}/articles`);
        if (res.ok) {
            const allArticles = await res.json();
            renderAdminArticles(Array.isArray(allArticles) ? allArticles : allArticles.data || []);
        }
    } catch (e) {
        console.error("Articles error:", e);
    }
}

document.addEventListener("DOMContentLoaded", initAdminPage);
