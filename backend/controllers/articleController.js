const Article = require("../models/Article");
const { sendResponse } = require("../utils/response");
const ControllerBase = require("./ControllerBase");

class ArticleController extends ControllerBase {
  async getAll(req, res) {
    try {
      const articles = await Article.getAll();
      this.sendResponse(res, 200, { data: articles });
    } catch (err) {
      this.handleError(res, err);
    }
  }

  async getById(req, res) {
    try {
      const { id } = req.params;
      const article = await Article.getById(id);
      if (!(await this.checkExists(article, res, "Article"))) return;

      const related = await Article.getRelatedArticles(
        article.id,
        article.main_category_id
      );
      this.sendResponse(res, 200, {
        data: { ...article, related_articles: related },
      });
    } catch (err) {
      this.handleError(res, err);
    }
  }

  async getByCategory(req, res) {
    try {
      const { categoryId } = req.params;
      const articles = await Article.getByCategory(categoryId);
      this.sendResponse(res, 200, { data: articles });
    } catch (err) {
      this.handleError(res, err);
    }
  }

  async search(req, res) {
    try {
      const { q } = req.query;
      if (!q)
        return this.sendResponse(res, 400, {
          error: "Thiếu truy vấn tìm kiếm.",
        });
      const articles = await Article.search(q);
      this.sendResponse(res, 200, { data: articles });
    } catch (err) {
      this.handleError(res, err);
    }
  }

  async getLatest(req, res) {
    try {
      const articles = await Article.getLatest();
      this.sendResponse(res, 200, { data: articles });
    } catch (err) {
      this.handleError(res, err);
    }
  }

  async getTopCommented(req, res) {
    try {
      const limit = parseInt(req.query?.limit, 10) || 5;
      const articles = await Article.getTopCommented(limit);
      this.sendResponse(res, 200, { data: articles });
    } catch (err) {
      this.handleError(res, err);
    }
  }

  async getRandom(req, res) {
    try {
      const limit = parseInt(req.query?.limit, 10) || 3;
      const articles = await Article.getRandom(limit);
      this.sendResponse(res, 200, { data: articles });
    } catch (err) {
      this.handleError(res, err);
    }
  }

  async create(req, res) {
    try {
      const { title, description, content, main_category_id, sub_categories } =
        req.body;
      if (!title || !content || !main_category_id)
        return this.sendResponse(res, 400, {
          error: "Thiếu các trường bắt buộc.",
        });

      const article = await Article.create({
        title,
        description,
        content,
        main_category_id,
        author_id: req.user.id,
        status: "published",
        sub_categories,
      });

      this.sendResponse(res, 201, {
        message: "Bài viết đã được tạo (đang chờ phê duyệt).",
        data: article,
      });
    } catch (err) {
      this.handleError(res, err);
    }
  }

  // Lấy tất cả bài viết của một tác giả (public)
  async getByAuthor(req, res) {
    try {
      const { authorId } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const articles = await Article.getByAuthor(authorId, limit, offset); // chỉ bài published
      this.sendResponse(res, 200, { data: articles });
    } catch (err) {
      this.handleError(res, err);
    }
  }

  // Lấy tất cả bài viết đã xuất bản của chính tác giả (author đăng nhập)
  async getMyArticles(req, res) {
    try {
      const authorId = req.user.id; // lấy từ token
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const offset = (page - 1) * limit;

      const articles = await Article.getByAuthor(
        authorId,
        limit,
        offset,
        false
      ); // false = chỉ lấy published
      this.sendResponse(res, 200, { data: articles });
    } catch (err) {
      this.handleError(res, err);
    }
  }
}

module.exports = new ArticleController();
