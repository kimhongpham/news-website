// api/v1/controllers/commentController.js

const Comment = require('../../../models/Comment');
const { sendResponse } = require('../../../utils/response');

const commentController = {
    // FR4: Bình luận dưới bài viết (Public)
    async create(req, res) {
        try {
            const { articleId, userId, content } = req.body;
            if (!articleId || !content) {
                return sendResponse(res, 400, { error: 'Vui lòng điền đầy đủ thông tin bình luận.' });
            }

            const comment = new Comment({ article_id: articleId, user_id: userId, content });
            await comment.save();

            sendResponse(res, 201, { message: 'Bình luận của bạn đang chờ được kiểm duyệt.' });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    },

    // Lấy danh sách bình luận đã duyệt của một bài viết (Public)
    async getApprovedByArticle(req, res) {
        try {
            const { articleId } = req.params;
            const comments = await Comment.findApprovedByArticle(articleId);
            sendResponse(res, 200, { data: comments });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    }
};

module.exports = commentController;