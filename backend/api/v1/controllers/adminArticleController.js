// api/v1/controllers/adminArticleController.js

const Article = require('../../../models/Article');
const { sendResponse } = require('../../../utils/response');

const adminArticleController = {
    // FR6: Quản lý bài viết (Admin)
    async create(req, res) {
        try {
            const article = new Article(req.body);
            await article.save();
            sendResponse(res, 201, { message: 'Bài viết đã được tạo thành công.', data: article });
        } catch (err) {
            if (err.message.includes("Tiêu đề") || err.message.includes("Nội dung")) {
                return sendResponse(res, 400, { error: err.message });
            }
            sendResponse(res, 500, { error: err.message });
        }
    },

    async update(req, res) {
        try {
            const { id } = req.params;
            const article = await Article.findById(id);
            if (!article) {
                return sendResponse(res, 404, { error: 'Không tìm thấy bài viết.' });
            }
            Object.assign(article, req.body);
            await article.save();
            sendResponse(res, 200, { message: 'Bài viết đã được cập nhật thành công.', data: article });
        } catch (err) {
            if (err.message.includes("Tiêu đề") || err.message.includes("Nội dung")) {
                return sendResponse(res, 400, { error: err.message });
            }
            sendResponse(res, 500, { error: err.message });
        }
    },

    async delete(req, res) {
        try {
            const { id } = req.params;
            const article = await Article.findById(id);
            if (!article) {
                return sendResponse(res, 404, { error: 'Không tìm thấy bài viết.' });
            }
            await article.delete();
            sendResponse(res, 200, { message: 'Bài viết đã được xóa thành công.' });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    }
};

module.exports = adminArticleController;