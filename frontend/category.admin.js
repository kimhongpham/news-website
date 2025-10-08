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

    // Gắn sự kiện click cho từng category
    container.querySelectorAll(".nav__link").forEach(link => {
        link.addEventListener("click", async (e) => {
            e.preventDefault();
            const categoryId = link.getAttribute("data-id");

            // Update title
            const category = categories.find(c => c.id == categoryId);
            if (category) document.title = `TheGRID - ${category.name}`;

            // Lấy bài báo theo category
            const articles = await fetchArticlesByCategory(categoryId);
            renderAdminArticles(articles);
        });
    });
}


/* -------------------- Render Articles -------------------- */
function renderAdminArticles(articles) {
    const section = document.querySelector(".articles-section");
    if (!section) return;

    if (!articles || articles.length === 0) {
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
                <p class="article-desc">${a.description || ""}</p>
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
        const result = await res.json();
        return Array.isArray(result) ? result : result.data || [];
    } catch (e) {
        console.error("Categories error:", e);
        return [];
    }
}

async function fetchArticlesByCategory(id) {
    try {
        const res = await fetch(`${API_BASE}/articles/category/${id}`);
        if (!res.ok) throw new Error("Không lấy được articles trong category");
        const result = await res.json();
        console.log("Articles by category:", result);
        // ✅ backend trả { data: [...] }
        return Array.isArray(result) ? result : result.data || [];
    } catch (e) {
        console.error("Articles error:", e);
        return [];
    }
}


async function fetchAllArticles() {
    try {
        const res = await fetch(`${API_BASE}/articles`);
        if (!res.ok) throw new Error("Không lấy được articles");
        const result = await res.json();
        return Array.isArray(result) ? result : result.data || [];
    } catch (e) {
        console.error("Articles error:", e);
        return [];
    }
}

/* -------------------- Init Admin Page -------------------- */
async function initAdminPage() {
    const categories = await fetchCategories();
    renderCategories(categories);

    // Load tất cả bài báo khi trang load
    const allArticles = await fetchAllArticles();
    renderAdminArticles(allArticles);
}


document.addEventListener("DOMContentLoaded", initAdminPage);
