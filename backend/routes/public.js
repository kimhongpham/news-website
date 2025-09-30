const articleController = require("../controllers/articleController");
const commentController = require("../controllers/commentController");
const categoryController = require("../controllers/categoryController");
const authController = require("../controllers/authController");
const { sendResponse } = require("../utils/response");

const handlePublicRoutes = async (req, res) => {
    const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
    const path = parsedUrl.pathname;
    const method = req.method;

    try {
        // ===== AUTH ROUTES =====
        
        // Route: Đăng ký
        if (method === 'POST' && path === '/auth/register') {
            return await authController.register(req, res);
        } 
        
        // Route: Đăng nhập
        else if (method === 'POST' && path === '/auth/login') {
            return await authController.login(req, res);
        }
        
        // ===== ARTICLE & COMMENT ROUTES

        // Route: Lấy bình luận đã duyệt của một bài viết
        const articleCommentsRegex = /^\/articles\/(\d+)\/comments$/;
        const articleCommentsMatch = path.match(articleCommentsRegex);

        if (method === "GET" && articleCommentsMatch) {
            const articleId = articleCommentsMatch[1];
            req.params = { articleId };
            return await commentController.getApprovedByArticle(req, res);
        }

        // Route: Lấy chi tiết bài viết
        const articleDetailsRegex = /^\/articles\/(\d+)$/;
        const articleDetailsMatch = path.match(articleDetailsRegex);

        if (method === "GET" && articleDetailsMatch) {
            const id = articleDetailsMatch[1];
            req.params = { id };
            return await articleController.getById(req, res);
        }

        // Route: Lấy bài viết theo chuyên mục
        const categoryRegex = /^\/articles\/category\/(\d+)$/;
        const categoryMatch = path.match(categoryRegex);

        if (method === "GET" && categoryMatch) {
            const categoryId = categoryMatch[1];
            req.params = { categoryId };
            return await articleController.getByCategory(req, res);
        }

        // Route: Lấy tất cả bài viết
        if (method === "GET" && path === "/articles") {
            return await articleController.getAll(req, res);
        }

        // Route: Tìm kiếm bài viết
        if (method === "GET" && path.startsWith("/articles/search")) {
            req.query = Object.fromEntries(parsedUrl.searchParams.entries());
            return await articleController.search(req, res);
        }

        // Route: Gửi bình luận
        if (method === "POST" && path === "/comments") {
            return await commentController.create(req, res);
        }

        // Route: Lấy tất cả chuyên mục
        if (method === "GET" && path === "/categories") {
            return await categoryController.getAll(req, res);
        }

        // Route: Lấy 1 bài viết mới nhất cho Main Article
        if (method === "GET" && path === "/articles/latest") {
            return await articleController.getLatest(req, res);
        }

        // Route: Lấy 5 bài nhiều comment nhất cho Top Stories
        if (method === "GET" && path === "/articles/top-commented") {
            req.query = Object.fromEntries(parsedUrl.searchParams.entries());
            return await articleController.getTopCommented(req, res);
        }

        // Route: Lấy 3 bài viết ngẫu nhiên cho Today Stream
        if (method === "GET" && path === "/articles/random") {
            req.query = Object.fromEntries(parsedUrl.searchParams.entries());
            return await articleController.getRandom(req, res);
        }

        // ===== Nếu không khớp route nào =====
        return false;
    } catch (err) {
        console.error("Lỗi định tuyến công khai:", err);
        sendResponse(res, 500, { error: "Internal Server Error" });
        return true;
    }
};

module.exports = handlePublicRoutes;
