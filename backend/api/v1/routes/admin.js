// api/v1/routes/admin.js

const url = require('url');
const adminArticleController = require('../controllers/adminArticleController');
const adminCategoryController = require('../controllers/adminCategoryController');
const adminUserController = require('../controllers/adminUserController');
const adminCommentController = require('../controllers/adminCommentController');
const authMiddleware = require('../../../middlewares/authMiddleware');

const handleAdminRoutes = (req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const method = req.method;

    // Áp dụng middleware xác thực và phân quyền cho tất cả các route admin
    authMiddleware.isAuthenticated(req, res, () => {
        authMiddleware.isAdmin(req, res, () => {
            // Route: Bài viết (FR6)
            if (method === 'POST' && path === '/api/v1/admin/articles') {
                adminArticleController.create(req, res);
            } else if (method === 'PUT' && path.startsWith('/api/v1/admin/articles/')) {
                req.params = { id: path.split('/').pop() };
                adminArticleController.update(req, res);
            } else if (method === 'DELETE' && path.startsWith('/api/v1/admin/articles/')) {
                req.params = { id: path.split('/').pop() };
                adminArticleController.delete(req, res);
            }

            // Route: Danh mục (FR5)
            else if (method === 'POST' && path === '/api/v1/admin/categories') {
                adminCategoryController.create(req, res);
            } else if (method === 'PUT' && path.startsWith('/api/v1/admin/categories/')) {
                req.params = { id: path.split('/').pop() };
                adminCategoryController.update(req, res);
            } else if (method === 'DELETE' && path.startsWith('/api/v1/admin/categories/')) {
                req.params = { id: path.split('/').pop() };
                adminCategoryController.delete(req, res);
            }

            // Route: Người dùng (FR7)
            else if (method === 'GET' && path === '/api/v1/admin/users') {
                adminUserController.getAll(req, res);
            } else if (method === 'DELETE' && path.startsWith('/api/v1/admin/users/')) {
                req.params = { id: path.split('/').pop() };
                adminUserController.delete(req, res);
            }

            // Route: Bình luận (FR8)
            else if (method === 'GET' && path === '/api/v1/admin/comments') {
                adminCommentController.getAll(req, res);
            } else if (method === 'PUT' && path.startsWith('/api/v1/admin/comments/')) {
                req.params = { id: path.split('/').pop() };
                adminCommentController.updateStatus(req, res);
            } else if (method === 'DELETE' && path.startsWith('/api/v1/admin/comments/')) {
                req.params = { id: path.split('/').pop() };
                adminCommentController.delete(req, res);
            }

            // Xử lý các route không tồn tại trong luồng admin
            else {
                // Sẽ được xử lý bởi server.js
                return false;
            }
            return true;
        });
    });
};

module.exports = handleAdminRoutes;