// article.render.js - Render article content from backend

// 👉 Khai báo URL backend API
const API_BASE = "http://localhost:3000";

// Get article ID from URL
function getArticleIdFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    return id ? parseInt(id, 10) : null;
}

// Format date to a more readable format (e.g., "Ngày 24 tháng 9 năm 2025")
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('vi-VN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

// Load all categories into the sidebar
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE}/categories`);
        if (!response.ok) {
            throw new Error('Failed to fetch categories');
        }

        const categories = await response.json();
        const container = document.getElementById('categoriesList');

        // Assuming the backend for categories returns an array of {id, name}
        const html = categories.map(category => `
            <li><a href="#">${category.name}</a></li>
        `).join('');

        container.innerHTML = html;
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

// Render the main article content
async function renderArticle(articleId) {
    try {
        const res = await fetch(`${API_BASE}/articles/${articleId}`);
        if (!res.ok) {
            throw new Error('Article not found');
        }

        const article = await res.json();

        // Update page title and meta description
        document.getElementById('pageTitle').textContent = `TheGRID - ${article.title}`;
        document.getElementById('metaDescription').setAttribute('content', article.description || '');

        // Populate article details
        document.getElementById('title').textContent = article.title || '';
        document.getElementById('author_id').textContent = article.author_name || 'Unknown';
        document.getElementById('created_at').textContent = formatDate(article.created_at);
        document.getElementById('content').innerHTML = article.content || '';

        // Render category tags for the article
        const categoryContainer = document.getElementById('category_id');
        let categoryHtml = '';
        if (article.main_category_name) {
            categoryHtml += `<a href="#" class="category-tag">${article.main_category_name}</a>`;
        }
        if (article.sub_categories && article.sub_categories.length > 0) {
            categoryHtml += article.sub_categories.map(cat =>
                `<a href="#" class="category-tag">${cat.name}</a>`
            ).join('');
        }
        categoryContainer.innerHTML = categoryHtml;

        // After rendering the article, load related content
        await loadRelatedArticles(article.main_category_id, articleId);
        await loadComments(articleId);

    } catch (error) {
        console.error('Error loading article:', error);
        document.getElementById('title').textContent = 'Article Not Found';
        document.getElementById('content').innerHTML = '<p>Sorry, the article you are looking for could not be loaded or does not exist.</p>';
    }
}

// Load related articles based on the main category
async function loadRelatedArticles(categoryId, currentArticleId) {
    try {
        // Based on Article.js, this endpoint should get articles by category
        const res = await fetch(`${API_BASE}/articles/category/${categoryId}`);
        if (!res.ok) return;

        const articles = await res.json();
        const relatedArticlesContainer = document.getElementById('relatedArticlesContainer');

        const html = articles
            // Filter out the current article from the related list
            .filter(article => article.id !== currentArticleId)
            .slice(0, 5) // Limit to 5 related articles
            .map(article => `
                <a href="/formarticle.html?id=${article.id}" class="related-article-item">
                    <img src="${article.image_url || 'https://via.placeholder.com/80'}" alt="${article.title}" style="width: 80px; height: 80px; object-fit: cover; border-radius: 4px;">
                    <div class="content">
                        <h4>${article.title}</h4>
                    </div>
                </a>
            `).join('');

        relatedArticlesContainer.innerHTML = html;
    } catch (error) {
        console.error('Error loading related articles:', error);
    }
}

// Load comments for the article
async function loadComments(articleId) {
    try {
        // This endpoint is derived from Comment.js's findApprovedByArticle method
        const res = await fetch(`${API_BASE}/articles/${articleId}/comments`);
        if (!res.ok) return;

        const comments = await res.json();
        const container = document.getElementById('commentsContainer');
        const commentsTitle = document.getElementById('commentsTitle');

        commentsTitle.textContent = `Comments (${comments.length})`;

        if (comments.length === 0) {
            container.innerHTML = '<p style="color:#999;">No comments yet. Be the first to comment!</p>';
            return;
        }

        const html = comments.map(comment => `
            <div class="comment-item">
                <div class="comment-content">${comment.content}</div>
            </div>
        `).join('');
        container.innerHTML = html;
    } catch (error) {
        console.error('Error loading comments:', error);
    }
}

// Handle new comment submission
async function submitComment(articleId) {
    const commentContent = document.getElementById('commentContent').value.trim();
    if (!commentContent) {
        alert('Comment content cannot be empty.');
        return;
    }

    try {
        // This endpoint is for creating a new comment
        const response = await fetch(`${API_BASE}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: commentContent, article_id: articleId }),
        });

        const result = await response.json();

        if (response.ok) {
            alert(result.message || 'Comment submitted successfully! It will appear after approval.');
            document.getElementById('commentForm').style.display = 'none';
            document.getElementById('commentContent').value = '';
            // We can optionally reload comments, but since they need approval, we might not.
            // For now, we'll just hide the form.
        } else {
            alert(`Error: ${result.error || 'Failed to submit comment'}`);
        }
    } catch (error) {
        console.error('Error submitting comment:', error);
        alert('An unexpected error occurred. Please try again.');
    }
}

// --- Main execution block ---
document.addEventListener('DOMContentLoaded', () => {
    const articleId = getArticleIdFromUrl();

    if (!articleId) {
        document.getElementById('title').textContent = 'Article ID Not Provided';
        document.getElementById('content').innerHTML = '<p>Please provide a valid article ID in the URL (e.g., ?id=1).</p>';
        return;
    }

    // Start loading all necessary data
    renderArticle(articleId);
    loadCategories();

    // Attach event listeners for the comment section
    const commentBtn = document.getElementById('commentButton');
    const submitBtn = document.getElementById('submitComment');
    const cancelBtn = document.getElementById('cancelComment');
    const commentForm = document.getElementById('commentForm');

    if (commentBtn) {
        commentBtn.addEventListener('click', () => {
            commentForm.style.display = 'block';
        });
    }

    if (submitBtn) {
        submitBtn.addEventListener('click', () => {
            submitComment(articleId);
        });
    }

    if (cancelBtn) {
        cancelBtn.addEventListener('click', () => {
            commentForm.style.display = 'none';
        });
    }
});