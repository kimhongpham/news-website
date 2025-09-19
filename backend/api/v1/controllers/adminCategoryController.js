// api/v1/controllers/adminCategoryController.js

const Category = require('../../../models/Category');
const { sendResponse } = require('../../../utils/response');

const adminCategoryController = {
    // FR5: Admin quản lý danh mục (thêm)
    async create(req, res) {
        try {
            const { name } = req.body;
            if (!name) {
                return sendResponse(res, 400, { error: 'Tên danh mục không được để trống.' });
            }

            const category = new Category({ name });
            await category.save();
            sendResponse(res, 201, { message: 'Danh mục đã được tạo thành công.', data: category });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    },

    // FR5: Admin quản lý danh mục (sửa)
    async update(req, res) {
        try {
            const { id } = req.params;
            const { name } = req.body;
            
            const category = await Category.findById(id);
            if (!category) {
                return sendResponse(res, 404, { error: 'Không tìm thấy danh mục.' });
            }

            // Chỉ cập nhật nếu có dữ liệu mới được cung cấp
            if (name) {
                category.name = name;
            } else {
                return sendResponse(res, 400, { error: 'Tên danh mục không được để trống.' });
            }
            
            await category.save();
            sendResponse(res, 200, { message: 'Danh mục đã được cập nhật thành công.', data: category });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    },

    // FR5: Admin quản lý danh mục (xóa)
    async delete(req, res) {
        try {
            const { id } = req.params;
            const category = await Category.findById(id);
            if (!category) {
                return sendResponse(res, 404, { error: 'Không tìm thấy danh mục.' });
            }
            await category.delete();
            sendResponse(res, 200, { message: 'Danh mục đã được xóa thành công.' });
        } catch (err) {
            sendResponse(res, 500, { error: err.message });
        }
    }
};

module.exports = adminCategoryController;