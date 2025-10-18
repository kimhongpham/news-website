// home.js (complete)
const API_BASE = "http://localhost:3000";

/* -------------------- Helper -------------------- */
function authHeader() {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function safeJson(res) {
  const text = await res.text();
  try { return JSON.parse(text); } catch { return text; }
}

/* -------------------- Render Functions (unchanged behavior) -------------------- */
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

function renderMainArticle(article) {
  if (!article) return;
  const main = document.querySelector(".main-article");
  if (!main) return;

  main.onclick = () => window.location.href = `formarticle.html?id=${article.id}`;
  const thumb = document.querySelector(".main-thumbnail");
  if (thumb) thumb.innerHTML = `<img src="${article.image_url}" alt="${article.title}" class="img-fluid rounded">`;
  const titleEl = document.querySelector(".main-title");
  if (titleEl) titleEl.textContent = article.title;
  const descEl = document.querySelector(".main-desc");
  if (descEl) descEl.textContent = article.description || "";
  const authorEl = document.querySelector(".author");
  if (authorEl) authorEl.textContent = article.author_name || "Unknown";
  const timeEl = document.querySelector(".time");
  if (timeEl) timeEl.textContent = new Date(article.created_at).toLocaleDateString();
  const cmt = document.querySelector(".comments");
  if (cmt) {
    cmt.textContent = article.comment_count ?? 0;
    cmt.href = `formarticle.html?id=${article.id}#comments`;
  }
}

function renderArticleList(articles) {
  const container = document.getElementById("article-list");
  if (!container) return;
  container.innerHTML = "";
  articles.forEach(a => {
    const div = document.createElement("div");
    div.classList.add("article-item", "mb-4");
    div.onclick = () => window.location.href = `formarticle.html?id=${a.id}`;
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

/* -------------------- Basic Fetchers -------------------- */
async function fetchArticles() {
  try {
    const latestRes = await fetch(`${API_BASE}/articles/latest`);
    if (!latestRes.ok) throw new Error("Không lấy được bài mới nhất");
    const latest = await latestRes.json();
    if (latest?.data) renderMainArticle(latest.data);

    const res = await fetch(`${API_BASE}/articles`);
    if (!res.ok) throw new Error("Không lấy được danh sách bài viết");
    const result = await res.json();
    const articles = result.data || [];
    const filtered = latest?.data ? articles.filter(a => a.id !== latest.data.id) : articles;
    renderArticleList(filtered);
  } catch (err) {
    console.error("Fetch error:", err);
  }
}

async function fetchTopCommented() {
  try {
    const res = await fetch(`${API_BASE}/articles/top-commented`);
    if (!res.ok) throw new Error("Không lấy được top commented");
    const { data } = await res.json();
    renderTopCommented(data || []);
  } catch (e) {
    console.error("Top commented error:", e);
  }
}

async function fetchRandomArticles() {
  try {
    const res = await fetch(`${API_BASE}/articles/random`);
    if (!res.ok) throw new Error("Không lấy được random articles");
    const { data } = await res.json();
    renderRandomArticles(data || []);
  } catch (e) {
    console.error("Random articles error:", e);
  }
}

/* -------------------- Header categories (existing) -------------------- */
class CategoryRenderer {
  renderCategories(categories) {
    const container = document.getElementById("categoriesList");
    if (!container) return;
    if (!Array.isArray(categories) || categories.length === 0) {
      container.innerHTML = "<span>No categories available</span>";
      return;
    }
    container.innerHTML = categories
      .map(c => `<a href="formcategory.html?id=${c.id}" class="nav-link">${c.name}</a>`)
      .join("");
  }
}

async function fetchCategories() {
  try {
    const res = await fetch(`${API_BASE}/categories`);
    if (!res.ok) throw new Error("Không lấy được categories");
    const { data } = await res.json();
    new CategoryRenderer().renderCategories(data);
  } catch (e) {
    console.error("Categories error:", e);
  }
}

/* -------------------- Hiển thị chủ đề theo dõi -------------------- */
async function loadAllCategoriesWithFollowState() {
  const container = document.getElementById("followingCategories");
  if (!container) return;
  container.innerHTML = "<p class='text-white-50'>Đang tải danh mục...</p>";

  try {
    const token = localStorage.getItem("token");

    // Lấy toàn bộ category
    const resCat = await fetch(`${API_BASE}/categories`);
    if (!resCat.ok) throw new Error("Không lấy được danh mục");
    const { data: categories } = await resCat.json();

    // Lấy danh mục đã follow (nếu có token)
    let followedIds = [];
    if (token) {
      const resFollow = await fetch(`${API_BASE}/reader/followed-categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (resFollow.ok) {
        const json = await resFollow.json();
        followedIds = json.categories || [];
      }
    }

    // Render danh mục
    container.innerHTML = "";
    if (!categories?.length) {
      container.innerHTML = "<p class='text-white-50'>Không có chủ đề nào.</p>";
      return;
    }

    categories.forEach((cat) => {
      const isFollowed = followedIds.includes(Number(cat.id));

      const btn = document.createElement("button");
      btn.className = isFollowed
        ? "btn btn-danger rounded-pill px-3 me-2 mb-2"
        : "btn btn-outline-danger rounded-pill px-3 me-2 mb-2";
      btn.textContent = (isFollowed ? "✓ " : "+ ") + cat.name;

      btn.onclick = async () => {
        const tokenNow = localStorage.getItem("token");
        if (!tokenNow) {
          alert("Vui lòng đăng nhập để theo dõi chủ đề!");
          return;
        }

        // Xác định endpoint phù hợp
        const isNowFollowed = btn.classList.contains("btn-danger");
        const endpoint = isNowFollowed
          ? `${API_BASE}/reader/unfollow-category`
          : `${API_BASE}/reader/follow-category`;

        btn.disabled = true;

        try {
          const res = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${tokenNow}`,
            },
            body: JSON.stringify({ categoryId: cat.id }),
          });

          if (!res.ok) throw new Error("Không thể cập nhật theo dõi");

          // Toggle trạng thái ngay sau khi post thành công
          btn.classList.toggle("btn-danger");
          btn.classList.toggle("btn-outline-danger");
          const nowFollowed = !isNowFollowed;
          btn.textContent = (nowFollowed ? "✓ " : "+ ") + cat.name;

          // Cập nhật danh sách follow tại chỗ
          if (nowFollowed) followedIds.push(cat.id);
          else followedIds = followedIds.filter((id) => id !== cat.id);

          // Hiển thị bài viết chỉ trong category đó
          await loadArticlesForCategory(cat.id, cat.name);
        } catch (err) {
          console.error("Follow toggle error:", err);
          alert("Có lỗi xảy ra khi cập nhật theo dõi!");
        } finally {
          btn.disabled = false;
        }
      };

      container.appendChild(btn);
    });
  } catch (err) {
    console.error("Lỗi loadAllCategoriesWithFollowState:", err);
    container.innerHTML =
      "<p class='text-white-50'>Lỗi khi tải danh mục. Thử lại sau.</p>";
  }
}

/* -------------------- Lấy bài viết theo categoryId -------------------- */
async function loadArticlesForCategory(categoryId, categoryName) {
  const container = document.getElementById("article-following");
  if (!container) return;

  container.classList.remove("d-none");
  container.innerHTML = `<h5 class="text-white mb-3">${categoryName}</h5>
                         <p class="text-white-50">Đang tải bài viết...</p>`;

  try {
    const res = await fetch(`${API_BASE}/articles/category/${categoryId}`);
    if (!res.ok) throw new Error("Không lấy được bài viết theo chủ đề");

    const { data } = await res.json();
    container.innerHTML = `<h5 class="text-white mb-3">${categoryName}</h5>`;

    if (!data?.length) {
      container.innerHTML += `<p class='text-white-50'>Chưa có bài viết nào trong chủ đề này.</p>`;
      return;
    }

    data.forEach((a) => {
      const div = document.createElement("div");
      div.classList.add("article-item", "mb-3");
      div.innerHTML = `
        <div class="d-flex align-items-start">
          <img src="${a.image_url}" alt="${a.title}"
               style="width:120px;height:80px;object-fit:cover;" class="me-3 rounded">
          <div>
            <h6 class="mb-1">${a.title}</h6>
            <small class="text-white-50">${a.author_name || "Unknown"} • ${new Date(a.created_at).toLocaleDateString()}</small>
          </div>
        </div>
      `;
      div.onclick = () =>
        (window.location.href = `formarticle.html?id=${a.id}`);
      container.appendChild(div);
    });
  } catch (err) {
    console.error("Lỗi loadArticlesForCategory:", err);
    container.innerHTML =
      "<p class='text-white-50'>Không thể tải bài viết trong chủ đề này.</p>";
  }
}
/* -------------------- Tự động hiển thị bài viết theo các chủ đề đã follow -------------------- */
async function autoLoadFollowedArticles() {
  const token = localStorage.getItem("token");
  const container = document.getElementById("article-following");

  if (!token) {
    container.innerHTML = "<p>Vui lòng đăng nhập để xem bài theo dõi.</p>";
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/reader/followed-categories`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("Không lấy được danh sách follow");

    const { categories } = await res.json();
    if (!categories || !categories.length) {
      container.innerHTML = "<p>Bạn chưa theo dõi chủ đề nào.</p>";
      return;
    }

    container.innerHTML = `<h5 class="text-white mb-3">Bài viết từ các chủ đề bạn theo dõi</h5>`;
    // Lặp qua từng category và lấy bài viết
    for (const catId of categories) {
      await appendArticlesByCategory(catId);
    }
  } catch (err) {
    console.error("autoLoadFollowedArticles error:", err);
    container.innerHTML = "<p>Không thể tải bài theo dõi.</p>";
  }
}

/* -------------------- Load bài viết và append vào container theo từng category -------------------- */
async function appendArticlesByCategory(categoryId) {
  const container = document.getElementById("article-following");
  try {
    const res = await fetch(`${API_BASE}/articles/category/${categoryId}`);
    if (!res.ok) throw new Error("Không lấy được bài viết theo chủ đề");

    const { data } = await res.json();
    if (!data || !data.length) return;

    // Danh sách bài viết
    data.forEach((a) => {
      const div = document.createElement("div");
      div.classList.add("article-item", "mb-3");
      div.innerHTML = `
        <div class="d-flex align-items-start">
          <img src="${a.image_url}" alt="${a.title}"
               style="width:120px;height:80px;object-fit:cover;" class="me-3 rounded">
          <div>
            <h6 class="mb-1">${a.title}</h6>
            <small class="text-white-50">
              ${a.author_name || "Unknown"} • ${new Date(a.created_at).toLocaleDateString()}
            </small>
          </div>
        </div>
      `;
      div.onclick = () => window.location.href = `formarticle.html?id=${a.id}`;
      container.appendChild(div);
    });
  } catch (err) {
    console.error("appendArticlesByCategory error:", err);
  }
}


/* -------------------- DOMContentLoaded: wire everything -------------------- */
document.addEventListener("DOMContentLoaded", () => {
  // Elements used by toggles/buttons
  const btnStream = document.getElementById("btn-stream");
  const btnFollowing = document.getElementById("btn-following");
  const followingSection = document.getElementById("following-section");
  const articleList = document.getElementById("article-list");
  const articleFollowing = document.getElementById("article-following");
  const followingCategories = document.getElementById("followingCategories");
  const authArea = document.getElementById("authArea");
  const menuToggle = document.getElementById("menuToggle");
  const mobileMenu = document.getElementById("mobileMenu");
  const categoriesList = document.getElementById("categoriesList");

  // Auth render
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  if (authArea) {
    authArea.innerHTML = (!token || !user) ? `<a href="formlogin.html" class="signin-btn">Đăng nhập</a>` : `<a href="formprofile.html" class="signin-btn">Tài khoản</a>`;
  }

  // Stream / Following toggle
  if (btnStream && btnFollowing) {
    btnStream.addEventListener("click", async () => {
      btnStream.classList.add("active", "btn-dark");
      btnFollowing.classList.remove("active", "btn-dark");
      btnFollowing.classList.add("btn-danger");
      followingSection?.classList.add("d-none");
      articleList?.classList.remove("d-none");
      articleFollowing?.classList.add("d-none");
      await fetchRandomArticles();
    });

    btnFollowing.addEventListener("click", async () => {
      btnFollowing.classList.add("active", "btn-dark");
      btnStream.classList.remove("active", "btn-dark");
      btnStream.classList.add("btn-danger");

      followingSection.classList.remove("d-none");
      articleFollowing.classList.remove("d-none");
      articleList.classList.add("d-none");

  // Load toàn bộ chủ đề + trạng thái follow
  await loadAllCategoriesWithFollowState();

  // Sau khi có danh sách follow, tự động hiển thị bài trong các category đã theo dõi
  await autoLoadFollowedArticles();
});

  }

  // Mobile menu toggle
  if (menuToggle && mobileMenu && categoriesList) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!mobileMenu.dataset.populated) {
        mobileMenu.innerHTML = categoriesList.innerHTML;
        mobileMenu.dataset.populated = "true";
      }
      mobileMenu.classList.toggle("active");
    });

    document.addEventListener("click", (e) => {
      if (!mobileMenu.contains(e.target) && !menuToggle.contains(e.target)) {
        mobileMenu.classList.remove("active");
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 992) mobileMenu.classList.remove("active");
    });
  }

  // initial loads
  fetchArticles();
  fetchTopCommented();
  fetchRandomArticles();
  fetchCategories();
  // render category buttons with follow state (so guest sees buttons too)
  loadAllCategoriesWithFollowState();
});
