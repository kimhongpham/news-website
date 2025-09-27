// public/js/home.js
const API_BASE = "http://localhost:3000"; // Không có /api/v1 nữa

function renderArticle(item) {
    return `
        <div style="background:#000; padding:20px; max-width:500px; margin:auto; font-family:sans-serif;">
            <div style="width:100%; aspect-ratio:16/9; background:#222; margin-bottom:15px;">
                <img src="${item.image_url}" alt="${item.title}"
                    style="width:100%; height:100%; object-fit:cover; display:block;" />
            </div>
            <h2 style="color:#fff; font-size:22px; line-height:1.3; margin:0 0 10px 0; font-weight:700;">
                ${item.title}
            </h2>
            <p style="color:#ccc; margin:0 0 12px 0; line-height:1.5; display:-webkit-box; -webkit-line-clamp:4; -webkit-box-orient:vertical; overflow:hidden;">
                ${item.description}
            </p>
            <div style="font-size:13px; color:#999; display:flex; align-items:center; gap:10px;">
                <span style="color:#ff4c00; font-weight:bold;">${item.author_name}</span>
                <span>|</span>
                <span>${new Date(item.created_at).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'})}</span>
                <span>|</span>
                <span>💬 ${item.comment_count || 0}</span>
            </div>
        </div>
    `;
}

/* -------------------- MỚI: Render Top Commented -------------------- */
function renderTopCommented(list) {
    const container = document.getElementById("top-commented");
    if (!container) return;
    container.innerHTML = "";
    list.forEach((a, idx) => {
        const li = document.createElement("li");
        li.className = "d-flex justify-content-between align-items-center py-2 border-bottom";
        li.innerHTML = `
            <span class="flex-grow-1 text-truncate">
                <a href="/formarticle.html?id=${a.id}" class="text-light fw-semibold">${idx + 1}. ${a.title}</a>
            </span>
            <span class="text-muted small"><i class="fa-regular fa-comment"></i> ${a.comment_count || 0}</span>
        `;
        container.appendChild(li);
    });
}

/* -------------------- MỚI: Render Random 3 Bài -------------------- */
function renderRandomArticles(list) {
    const container = document.getElementById("random-articles");
    if (!container) return;
    container.innerHTML = "";
    list.forEach(a => {
        const card = document.createElement("div");
        card.className = "col-md-4 mb-3";
        card.innerHTML = `
            <div class="card bg-dark text-white h-100">
                <a href="/formarticle.html?id=${a.id}">
                    <img src="${a.image_url}" class="card-img-top" alt="${a.title}">
                </a>
                <div class="card-body">
                    <h6 class="card-title text-truncate">
                        <a href="/formarticle.html?id=${a.id}" class="text-light">${a.title}</a>
                    </h6>
                    <p class="card-text small text-muted mb-0">${new Date(a.created_at).toLocaleDateString()}</p>
                </div>
            </div>
        `;
        container.appendChild(card);
    });
}

// === Gọi API lấy bài viết chính ===
async function fetchArticles() {
    try {
        const res = await fetch(`${API_BASE}/articles`);
        if (!res.ok) throw new Error("Không lấy được dữ liệu từ server");

        const result = await res.json();
        const articles = result.data || [];

        if (articles.length > 0) {
            renderMainArticle(articles[0]);
            renderArticleList(articles.slice(1));
            // renderTopStoriesDetailed(articles); // (Không thấy định nghĩa)
            // renderLatest(articles); // (Không thấy định nghĩa)
            
            // XÓA DÒNG CODE THỪA NÀY: container.insertAdjacentHTML("beforeend", renderArticle(articles[0]));
        }

        // === MỚI: Gọi top-commented & random sau khi tải xong trang ===
        fetchTopCommented();
        fetchRandomArticles();

    } catch (err) {
        console.error("Fetch error:", err);
    }
}

/* -------------------- MỚI: API gọi Top Commented -------------------- */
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

/* -------------------- MỚI: API gọi Random Articles -------------------- */
async function fetchRandomArticles() {
    try {
        const res = await fetch(`${API_BASE}/articles/random`);
        // Có thể thêm ?limit=3 nếu bạn muốn ép buộc 3 bài
        // const res = await fetch(`${API_BASE}/articles/random?limit=3`); 
        if (!res.ok) throw new Error("Không lấy được random articles");
        const { data } = await res.json();
        renderRandomArticles(data);
    } catch (e) {
        console.error("Random articles error:", e);
    }
}

// Toggle logic cũ
const btnStream = document.getElementById("btn-stream");
const btnFollowing = document.getElementById("btn-following");
const followingSection = document.getElementById("following-section");
const articleList = document.getElementById("article-list"); // Dùng lại id này từ HTML

btnStream.addEventListener("click", () => {
    btnStream.classList.add("active", "btn-dark");
    btnStream.classList.remove("btn-danger");
    btnFollowing.classList.remove("active", "btn-dark");
    btnFollowing.classList.add("btn-danger");
    followingSection.classList.add("d-none");
    articleList.classList.remove("d-none");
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
    // Thêm link cho bài viết chính
    document.querySelector(".main-article").onclick = () => {
        window.location.href = `/formarticle.html?id=${article.id}`;
    };

    document.querySelector(".main-thumbnail").innerHTML = `
        <img src="${article.image_url}" alt="${article.title}" class="img-fluid rounded">
    `;
    document.querySelector(".main-title").textContent = article.title;
    document.querySelector(".main-desc").textContent = article.description;
    document.querySelector(".author").textContent = article.author_name;
    document.querySelector(".time").textContent = new Date(article.created_at).toLocaleDateString();
    document.querySelector(".comments").textContent = article.comment_count || 0;
    document.querySelector(".comments").href = `/formarticle.html?id=${article.id}#comments`;
}

function renderArticleList(articles) {
    const container = document.getElementById("article-list");
    container.innerHTML = "";
    articles.forEach(a => {
        const div = document.createElement("div");
        div.classList.add("article-item", "mb-4");
        // Thêm sự kiện click/link cho từng bài viết
        div.onclick = () => {
            window.location.href = `/formarticle.html?id=${a.id}`;
        };
        div.style.cursor = 'pointer'; // Thêm con trỏ để báo hiệu có thể click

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

function renderTopStoriesDetailed(articles) { /* Giữ nguyên các hàm không hiển thị */ }
function renderTopStories(articles) { /* Giữ nguyên các hàm không hiển thị */ }
function renderLatest(articles) { /* Giữ nguyên các hàm không hiển thị */ }

document.addEventListener("DOMContentLoaded", fetchArticles);