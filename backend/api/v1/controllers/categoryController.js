// api/v1/controllers/categoryController.js

const Category = require('../../../models/Category');
const { sendResponse } = require('../../../utils/response');

const categoryController = {
    // FR1: Người dùng xem danh sách chuyên mục
    async getAll(req, res) {
        try {
            const categories = await Category.findAll();
            sendResponse(res, 200, { data: categories });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    }
};

module.exports = categoryController;