// api/v1/controllers/adminUserController.js

const User = require('../../../models/User');
const { sendResponse } = require('../../../utils/response');

const adminUserController = {
    // Lấy tất cả người dùng
    async getAll(req, res) {
        try {
            const users = await User.findAll();
            sendResponse(res, 200, { data: users });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    },
    
    // Xóa một người dùng
    async delete(req, res) {
        try {
            const { id } = req.params;
            const user = await User.findById(id);
            
            if (!user) {
                return sendResponse(res, 404, { error: 'Không tìm thấy người dùng.' });
            }
            
            await user.delete();
            sendResponse(res, 200, { message: 'Người dùng đã được xóa thành công.' });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    }
};

module.exports = adminUserController;