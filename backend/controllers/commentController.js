const Comment = require("../models/Comment");
const { sendResponse } = require("../utils/response");
const ControllerBase = require('./ControllerBase');

class CommentController extends ControllerBase {
  async create(req, res) {
      try {
          const { articleId, userId, content } = req.body;
          if (!articleId || !content) return this.sendResponse(res, 400, { error: "Missing comment info." });

          const comment = new Comment({ article_id: parseInt(articleId), user_id: userId ? parseInt(userId) : null, content });
          await comment.save();

          const msg = comment.status === "approved"
              ? "Comment approved."
              : "Comment pending approval.";
          this.sendResponse(res, 201, { message: msg, data: { id: comment.id, article_id: comment.article_id, status: comment.status } });
      } catch (err) { this.handleError(res, err); }
  }

  async getApprovedByArticle(req, res) {
      try {
          const { articleId } = req.params;
          const comments = await Comment.findApprovedByArticle(articleId);
          this.sendResponse(res, 200, { data: comments });
      } catch (err) { this.handleError(res, err); }
  }
}

module.exports = new CommentController();