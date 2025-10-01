const Comment = require("../models/Comment");
const { sendResponse } = require("../utils/response");

const adminCommentController = {
  // [ADMIN] Lấy tất cả bình luận CHỜ DUYỆT
  async getPendingComments(req, res) {
    try {
      const comments = await Comment.getPendingComments();
      sendResponse(res, 200, { data: comments });
    } catch (err) {
      sendResponse(res, 500, { error: err.message });
    }
  }, // [ADMIN] Duyệt bình luận (Cố định trạng thái là 'approved')

  async approve(req, res) {
    try {
      const { id } = req.params;
      const comment = await Comment.findById(id);
      if (!comment) {
        return sendResponse(res, 404, { error: "Không tìm thấy bình luận." });
      }
      comment.status = "approved";
      await comment.save();

      sendResponse(res, 200, {
        message: "Bình luận đã được duyệt thành công.",
        data: comment,
      });
    } catch (err) {
      console.error("Lỗi khi duyệt bình luận:", err);
      sendResponse(res, 500, { error: "Internal Server Error." });
    }
  }, // [ADMIN] Từ chối bình luận (chuyển trạng thái sang 'rejected')

  async reject(req, res) {
    try {
      const { id } = req.params;
      const comment = await Comment.findById(id);
      if (!comment) {
        return sendResponse(res, 404, { error: "Không tìm thấy bình luận." });
      } // Chuyển sang trạng thái 'rejected' (Soft Delete)
      comment.status = "rejected";
      await comment.save();

      sendResponse(res, 200, {
        message: "Bình luận đã được từ chối.",
        data: comment,
      });
    } catch (err) {
      console.error("Lỗi khi từ chối bình luận:", err);
      sendResponse(res, 500, { error: "Internal Server Error." });
    }
  },
};

// Ánh xạ tên hàm cũ
adminCommentController.getAll = adminCommentController.getPendingComments;
adminCommentController.delete = adminCommentController.reject;

module.exports = adminCommentController;
