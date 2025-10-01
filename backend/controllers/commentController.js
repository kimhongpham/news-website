const Comment = require("../models/Comment");
const { sendResponse } = require("../utils/response");

const commentController = {
  // FR4: Bình luận dưới bài viết (Public)
  async create(req, res) {
    try {
      const { articleId, userId, content } = req.body;
      if (!articleId || !content) {
        return sendResponse(res, 400, {
          error: "Vui lòng điền đầy đủ thông tin bình luận.",
        });
      }

      // Chuyển đổi ID sang kiểu số nguyên
      const safeArticleId = parseInt(articleId, 10);
      const safeUserId = userId ? parseInt(userId, 10) : null;

      const comment = new Comment({
        article_id: safeArticleId,
        user_id: safeUserId,
        content,
      });
      await comment.save();

      // Kiểm tra trạng thái cuối cùng do Model đặt (approved hoặc pending)
      if (comment.status === "approved") {
        return sendResponse(res, 201, {
          message: "Bình luận đã được duyệt và hiển thị thành công.",
          data: {
            id: comment.id,
            article_id: comment.article_id,
            status: comment.status,
          },
        });
      } else {
        // Mặc định là 'pending' (nếu không phải approved)
        return sendResponse(res, 201, {
          message: "Bình luận của bạn đang chờ được kiểm duyệt.",
          data: {
            id: comment.id,
            article_id: comment.article_id,
            status: comment.status,
          },
        });
      }
    } catch (err) {
      console.error("Lỗi khi tạo bình luận:", err);
      sendResponse(res, 500, { error: "Internal Server Error" });
    }
  }, // Lấy danh sách bình luận đã duyệt của một bài viết (Public)

  async getApprovedByArticle(req, res) {
    try {
      const { articleId } = req.params;
      const comments = await Comment.findApprovedByArticle(articleId);
      sendResponse(res, 200, { data: comments });
    } catch (err) {
      sendResponse(res, 500, { error: err.message });
    }
  },
};

module.exports = commentController;
