// api/v1/controllers/articleController.js

const Article = require("../../../models/Article");
const { sendResponse } = require("../../../utils/response");

const articleController = {
  // FR1: Xem tin tức theo chuyên mục (Public)
  async getByCategory(req, res) {
    try {
      const { categoryId } = req.params;
      const articles = await Article.findByCategory(categoryId);
      sendResponse(res, 200, { data: articles });
    } catch (err) {
      sendResponse(res, 500, { error: err.message });
    }
  },

  // FR2: Tìm kiếm bài viết theo từ khóa (Public)
  async search(req, res) {
    try {
      const { keyword } = req.query;
      if (!keyword) {
        return sendResponse(res, 400, {
          error: "Vui lòng nhập từ khóa tìm kiếm.",
        });
      }
      const articles = await Article.search(keyword);
      sendResponse(res, 200, { data: articles });
    } catch (err) {
      sendResponse(res, 500, { error: err.message });
    }
  },

  async getAll(req, res) {
    try {
      const articles = await Article.findAllPublished();
      sendResponse(res, 200, { data: articles });
    } catch (err) {
      sendResponse(res, 500, { error: err.message });
    }
  },

  async getById(req, res) {
    try {
      const { id } = req.params;
      const article = await Article.findById(id);
      if (!article || article.status !== "published") {
        return sendResponse(res, 404, { error: "Không tìm thấy bài viết." });
      }
      sendResponse(res, 200, { data: article });
    } catch (err) {
      sendResponse(res, 500, { error: err.message });
    }
  },
};

module.exports = articleController;
