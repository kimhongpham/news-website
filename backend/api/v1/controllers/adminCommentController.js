// api/v1/controllers/adminCommentController.js

const Comment = require('../../../models/Comment');
const { sendResponse } = require('../../../utils/response');

const adminCommentController = {
    async getAll(req, res) {
        try {
            const comments = await Comment.findAll();
            sendResponse(res, 200, { data: comments });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    },

    async updateStatus(req, res) {
        try {
            const { id } = req.params;
            const { status } = req.body;
            
            const comment = await Comment.findById(id);
            if (!comment) {
                return sendResponse(res, 404, { error: 'Không tìm thấy bình luận.' });
            }
            
            comment.status = status;
            await comment.save();

            sendResponse(res, 200, { message: 'Trạng thái bình luận đã được cập nhật.', data: comment });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    },

    async delete(req, res) {
        try {
            const { id } = req.params;
            const comment = await Comment.findById(id);
            if (!comment) {
                return sendResponse(res, 404, { error: 'Không tìm thấy bình luận.' });
            }
            await comment.delete();
            sendResponse(res, 200, { message: 'Bình luận đã được xóa thành công.' });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    }
};

module.exports = adminCommentController;