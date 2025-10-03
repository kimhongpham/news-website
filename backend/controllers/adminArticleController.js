const Article = require("../models/Article");
const ControllerBase = require('./ControllerBase');

class AdminArticleController extends ControllerBase {
    async getAll(req, res) {
        try {
            const articles = await Article.getAll();
            this.sendResponse(res, 200, { data: articles });
        } catch (err) {
            this.handleError(res, err);
        }
    }

    async create(req, res) {
        try {
            const article = new Article(req.body);
            await article.save();
            this.sendResponse(res, 201, { message: 'Bài viết đã được tạo.', data: article });
        } catch (err) {
            this.handleError(res, err);
        }
    }

    async update(req, res) {
        try {
            const { id } = req.params;
            const article = await Article.findById(id);
            if (!await this.checkExists(article, res, 'Bài viết')) return;
            Object.assign(article, req.body);
            await article.save();
            this.sendResponse(res, 200, { message: 'Bài viết đã được cập nhật.', data: article });
        } catch (err) {
            this.handleError(res, err);
        }
    }

    async delete(req, res) {
        try {
            const { id } = req.params;
            const article = await Article.findById(id);
            if (!await this.checkExists(article, res, 'Bài viết')) return;
            await article.delete();
            this.sendResponse(res, 200, { message: 'Bài viết đã xóa.' });
        } catch (err) {
            this.handleError(res, err);
        }
    }
}

// Xuất class đã khởi tạo
module.exports = new AdminArticleController();
