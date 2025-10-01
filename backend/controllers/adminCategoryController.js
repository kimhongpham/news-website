const Category = require('../models/Category');
const { sendResponse } = require('../utils/response');

const adminCategoryController = {
    // [GET] Lấy tất cả chuyên mục (cho Admin)
    async getAll(req, res) {
        try {
            const categories = await Category.findAll();
            sendResponse(res, 200, { data: categories });
        } catch (err) {
            console.error("Lỗi lấy chuyên mục:", err);
            sendResponse(res, 500, { error: 'Lỗi server nội bộ.' });
        }
    },
    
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
            // Xử lý lỗi trùng lặp (giả định Model ném lỗi có chứa 'đã tồn tại')
            if (err.message.includes('đã tồn tại')) {
                return sendResponse(res, 409, { error: 'Tên danh mục đã tồn tại.' });
            }
            console.error("Lỗi tạo danh mục:", err.message);
            sendResponse(res, 500, { error: 'Lỗi server nội bộ.' });
        }
    },

    // FR5: Admin quản lý danh mục (sửa)
    async update(req, res) {
        try {
            const { id } = req.params;
            const { name } = req.body;
            
            if (!name) {
                 return sendResponse(res, 400, { error: 'Tên danh mục không được để trống.' });
            }

            const category = await Category.findById(id);
            if (!category) {
                return sendResponse(res, 404, { error: 'Không tìm thấy danh mục.' });
            }

            category.name = name; 
            
            await category.save();
            sendResponse(res, 200, { message: 'Danh mục đã được cập nhật thành công.', data: category });
        } catch (err) {
            // Xử lý lỗi trùng lặp (giả định Model ném lỗi có chứa 'đã tồn tại')
            if (err.message.includes('đã tồn tại')) {
                return sendResponse(res, 409, { error: 'Tên danh mục đã tồn tại.' });
            }
            console.error("Lỗi cập nhật danh mục:", err.message);
            sendResponse(res, 500, { error: 'Lỗi server nội bộ.' });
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
            // Xử lý lỗi khóa ngoại (nếu danh mục đang được sử dụng)
            if (err.code === 'ER_ROW_IS_REFERENCED_2') {
                return sendResponse(res, 409, { error: 'Không thể xóa vì danh mục này đang được sử dụng bởi các bài viết.' });
            }
            console.error("Lỗi xóa danh mục:", err.message);
            sendResponse(res, 500, { error: 'Lỗi server nội bộ.' });
        }
    }
};

module.exports = adminCategoryController;
