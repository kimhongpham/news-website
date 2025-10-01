const API_BASE = "http://localhost:3000";

/* -------------------- Render Search Results -------------------- */
function renderSearchResults(articles, keyword) {
    const searchResultsContainer = document.getElementById("searchResults");
    const resultsSummary = document.getElementById("resultsSummary");
    const initialSearchPrompt = document.getElementById("initialSearchPrompt");

    // Hide the initial prompt once a search is performed or keyword is present
    if (initialSearchPrompt) {
        initialSearchPrompt.style.display = "none";
    }

    if (!searchResultsContainer || !resultsSummary) return;

    if (keyword) {
        resultsSummary.textContent = `${articles.length} results for "${keyword}"`;
    } else {
        resultsSummary.textContent = ""; // Clear summary if no keyword
        // If there's no keyword and no articles, maybe show the prompt again or a default message
        if (articles.length === 0 && initialSearchPrompt) {
            initialSearchPrompt.style.display = "block";
        }
    }

    if (!Array.isArray(articles) || articles.length === 0) {
        if (keyword) { 
            // ĐÃ SỬA: Không in ra text chi tiết "No articles found"
            searchResultsContainer.innerHTML = "";
        } else {
            // Trường hợp không có từ khóa (khởi tạo trang), đặt chuỗi rỗng
            searchResultsContainer.innerHTML = ""; 
        }
        return;
    }

    searchResultsContainer.innerHTML = articles.map(a => `
        <div class="search-result-item">
            <div class="result-text-content">
                <div class="result-category">${a.category_name ? a.category_name.toUpperCase() : "GENERAL"}</div>
                <h3 class="result-title">
                    <a href="formarticle.html?id=${a.id}">${a.title}</a>
                </h3>
                <div class="result-meta">
                    <span class="author-name">${a.author_name || "Unknown Author"}</span>
                    <span>•</span>
                    <span>${new Date(a.created_at).toLocaleDateString('en-US', { hour: '2-digit', minute: '2-digit' })}</span>
                    <span>•</span>
                    <span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-chat-text" viewBox="0 0 16 16">
                            <path d="M2.678 11.894a1 1 0 0 1 .287.801 11 11 0 0 1-.398 2c1.395-.323 2.247-.697 2.634-1.117.42-.45.718-.831.933-1.222a1 1 0 0 1 .607-.639C8.625 10.332 10.33 10 12 10c1.09 0 1.987.16 2.763.454a1.056 1.056 0 0 0 1.056-.402c.074-.153.11-.337.067-.514A.944.944 0 0 0 14.854 9H15c.01-.26.002-.519-.013-.778a5.5 5.5 0 0 0-.573-2.32c-.37-.8-.853-1.464-1.41-1.996S11.233 3 10 3c-.933 0-1.745-.246-2.456-.739A3.003 3.003 0 0 0 5.405 1C4.484 1 3.73 1.294 3.197 1.832c-.53.538-.89 1.258-1.107 2.052A4.001 4.001 0 0 0 1 5c0 1.063.294 2.032.802 2.87.51.84.97 1.57 1.408 2.063zM1.992 1.328a.5.5 0 0 0-.825.15A5.5 5.5 0 0 0 1 5c0 1.55.433 2.977 1.18 4.043.682.977 1.558 1.77 2.585 2.37.758.448 1.637.79 2.587 1.026A.5.5 0 0 0 7.5 13.5c0-.4-.36-.725-.807-.639A10.999 10.999 0 0 0 5.093 13c-.961-.26-1.954-.66-2.884-1.18a.5.5 0 0 0-.173-.042.5.5 0 0 0-.494.398c-.06.248-.1.52-.1.794a.5.5 0 0 0 .5.5c.072 0 .146-.02.217-.058A11 11 0 0 0 4.298 12h-.001c.212 0 .426-.035.636-.098.373-.117.707-.279.99-.481.57-.402 1.03-.923 1.353-1.492A7.001 7.001 0 0 1 12 11c1.55 0 2.977-.433 4.043-1.18.977-.682 1.77-1.558 2.37-2.585.448-.758.79-1.637 1.026-2.587a.5.5 0 0 0-.398-.825.5.5 0 0 0-.15.825 5.5 5.5 0 0 0 .825-.15.5.5 0 0 0-.15-.825zM12 9c.961-.26 1.954-.66 2.884-1.18a.5.5 0 0 0-.173-.042c-.06.248-.1.52-.1.794a.5.5 0 0 0 .5.5c.072 0 .146-.02.217-.058A11 11 0 0 0 14.298 8h-.001c.212 0 .426-.035.636-.098.373-.117.707-.279.99-.481.57-.402 1.03-.923 1.353-1.492A7.001 7.001 0 0 1 12 7c-1.55 0-2.977-.433-4.043-1.18-.977-.682-1.77-1.558-2.37-2.585-.448-.758-.79-1.637-1.026-2.587a.5.5 0 0 0-.398-.825.5.5 0 0 0-.15.825zM12 5c-.961-.26-1.954-.66-2.884-1.18a.5.5 0 0 0-.173-.042c-.06.248-.1.52-.1.794a.5.5 0 0 0 .5.5c.072 0 .146-.02.217-.058A11 11 0 0 0 14.298 4h-.001c.212 0 .426-.035.636-.098.373-.117.707-.279.99-.481.57-.402 1.03-.923 1.353-1.492A7.001 7.001 0 0 1 12 3c-1.55 0-2.977-.433-4.043-1.18-.977-.682-1.77-1.558-2.37-2.585-.448-.758-.79-1.637-1.026-2.587a.5.5 0 0 0-.398-.825.5.5 0 0 0-.15.825z"/>
                        </svg>
                        ${a.comment_count || 0}
                    </span>
                </div>
            </div>
            <div class="result-thumbnail">
                 <img src="${a.image_url || './images/default-thumbnail.jpg'}" 
                alt="${a.title} thumbnail"
                onerror="this.src='./images/default-thumbnail.jpg';">
            </div>
        </div>
    `).join("");
}

/* -------------------- API Call: Search -------------------- */
async function fetchSearchResults(keyword) {
    if (!keyword) return [];

    try {
        // Đã sửa: Thay thế 'keyword' bằng 'q'
        const res = await fetch(`${API_BASE}/articles/search?q=${encodeURIComponent(keyword)}`);
        if (!res.ok) {
            const errorText = await res.text();
            console.error(`Error fetching search results: ${res.status} - ${errorText}`);
            throw new Error(`Failed to fetch search results: ${res.statusText}`);
        }
        const data = await res.json();
        return Array.isArray(data) ? data : data.data || [];
    } catch (e) {
        console.error("Search API error:", e);
        return [];
    }
}

/* -------------------- API Call: Categories -------------------- */
async function fetchCategories() {
    try {
        // Thêm hàm fetch Categories, giả định endpoint là /categories
        const res = await fetch(`${API_BASE}/categories`); 
        if (!res.ok) {
            console.error(`Error fetching categories: ${res.status}`);
            return [];
        }
        const data = await res.json();
        return Array.isArray(data) ? data : data.data || [];
    } catch (e) {
        console.error("Category API error:", e);
        return [];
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

/* -------------------- Init Search Page -------------------- */
async function initSearchPage() {
    const params = new URLSearchParams(window.location.search);
    const keyword = params.get("q") ? params.get("q").trim() : ""; // trim() keyword from URL

    const searchInput = document.getElementById("searchInput");
    if (searchInput && keyword) {
        searchInput.value = keyword;
    }

    const articles = await fetchSearchResults(keyword);
    renderSearchResults(articles, keyword);
}

/* -------------------- Form Submission Handler & Initialization -------------------- */
document.addEventListener("DOMContentLoaded", async () => {
    // 1. Logic để lấy và in Category ra header
    const categories = await fetchCategories();
    new CategoryRenderer().renderCategories(categories);

    // 2. Logic ngăn chặn form rỗng
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");

    if (searchForm && searchInput) {
        searchForm.addEventListener("submit", function(event) {
            const keyword = searchInput.value.trim(); 

            if (!keyword) {
                event.preventDefault(); 
                return;
            }
        });
    }

    // 3. Logic khởi tạo trang tìm kiếm
    initSearchPage();
});