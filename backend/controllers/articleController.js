const Article = require('../models/Article');
const { sendResponse } = require('../utils/response');

const getById = async (req, res) => {
    try {
        const { id } = req.params;
        const article = await Article.getById(id);

        if (!article) {
            return sendResponse(res, 404, { error: 'Article not found.' });
        }
        
        // Lấy 5 bài viết liên quan dựa trên chủ đề chính
        const relatedArticles = await Article.getRelatedArticles(article.id, article.main_category_id);

        // Hợp nhất dữ liệu và gửi phản hồi
        const responseData = {
            ...article,
            related_articles: relatedArticles
        };

        sendResponse(res, 200, { data: responseData });
    } catch (err) {
        console.error('Lỗi khi lấy chi tiết bài viết:', err);
        sendResponse(res, 500, { error: 'Internal Server Error' });
    }
};

const getByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        const articles = await Article.getByCategory(categoryId);
        sendResponse(res, 200, { data: articles });
    } catch (err) {
        console.error('Lỗi khi lấy bài viết theo chuyên mục:', err);
        sendResponse(res, 500, { error: 'Internal Server Error' });
    }
};

const search = async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return sendResponse(res, 400, { error: 'Missing search query parameter.' });
        }
        const articles = await Article.search(q);
        sendResponse(res, 200, { data: articles });
    } catch (err) {
        console.error('Lỗi khi tìm kiếm bài viết:', err);
        sendResponse(res, 500, { error: 'Internal Server Error' });
    }
};

const getAll = async (req, res) => {
    try {
        const articles = await Article.getAll();
        sendResponse(res, 200, { data: articles });
    } catch (err) {
        console.error('Lỗi khi lấy tất cả bài viết:', err);
        sendResponse(res, 500, { error: 'Internal Server Error' });
    }
};

// --- Public/General Access Methods ---

/**
 * Lấy bài viết mới nhất.
 */
const getLatest = async (req, res) => {
    try {
        // Giả định Article.getLatest() trả về một mảng bài viết (thường là 1 bài hoặc giới hạn)
        const articles = await Article.getLatest();
        sendResponse(res, 200, { data: articles });
    } catch (err) {
        console.error('Lỗi khi lấy bài viết mới nhất:', err);
        sendResponse(res, 500, { error: 'Internal Server Error' });
    }
};

/**
 * Lấy danh sách bài viết có nhiều bình luận nhất.
 */
const getTopCommented = async (req, res) => {
    try {
        // Mặc định lấy 5 bài viết, hoặc có thể lấy từ req.query nếu cần linh hoạt hơn
        const limit = (req.query && parseInt(req.query.limit, 10)) || 5; 
        // HOẶC dùng cách đơn giản nhất để loại bỏ lỗi:
        // const limit = 5;
        const articles = await Article.getTopCommented(limit);
        sendResponse(res, 200, { data: articles });
    } catch (err) {
        console.error('Lỗi khi lấy top comment:', err);
        sendResponse(res, 500, { error: 'Internal Server Error' });
    }
};

/**
 * Lấy các bài viết ngẫu nhiên.
 */
const getRandom = async (req, res) => {
    try {
        // Lấy giới hạn từ query string, mặc định là 3
        const limit = parseInt(req.query.limit, 10) || 3;
        const articles = await Article.getRandom(limit);
        sendResponse(res, 200, { data: articles });
    } catch (err) {
        console.error('Lỗi khi lấy bài ngẫu nhiên:', err);
        sendResponse(res, 500, { error: 'Internal Server Error' });
    }
};

// --- Admin methods ---
const create = async (req, res) => {
    try {
        const { title, description, content, main_category_id, sub_categories } = req.body;
        // Kiểm tra dữ liệu đầu vào tối thiểu
        if (!title || !content || !main_category_id) {
            return sendResponse(res, 400, { error: 'Missing required fields: title, content, and main_category_id.' });
        }
        
        const newArticle = await Article.create({
            title,
            description,
            content,
            main_category_id,
            author_id: req.user.id,
            status: 'pending',
            sub_categories
        });

        sendResponse(res, 201, { data: newArticle, message: 'Article created successfully and is pending approval.' });
    } catch (err) {
        console.error('Lỗi khi tạo bài viết:', err);
        sendResponse(res, 500, { error: 'Internal Server Error' });
    }
};

module.exports = {
    getAll,
    getByCategory,
    search,
    getById,
    getLatest,
    getTopCommented,
    getRandom,
    create 
};