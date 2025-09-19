// api/v1/controllers/authController.js

const User = require('../../../models/User');
const { sendResponse } = require('../../../utils/response');
const jwt = require('jsonwebtoken');

const authController = {
    // Đăng ký
    async register(req, res) {
        try {
            const { username, email, password, fullName } = req.body;

            // Model đã xử lý logic kiểm tra username/email đã tồn tại hay chưa
            const user = new User({
                username,
                email,
                password, // Mật khẩu sẽ được hash trong model
                full_name: fullName
            });

            await user.save();

            sendResponse(res, 201, { message: 'Đăng ký thành công.' });
        } catch (err) {
            // Xử lý lỗi trùng lặp từ model
            if (err.message.includes('Tên đăng nhập đã tồn tại') || err.message.includes('Email đã tồn tại')) {
                return sendResponse(res, 409, { error: err.message });
            }
            sendResponse(res, 500, { error: 'Lỗi server nội bộ.' });
        }
    },

    // Đăng nhập
    async login(req, res) {
        try {
            const { username, password } = req.body; // Thường dùng username hoặc email để đăng nhập

            if (!username || !password) {
                return sendResponse(res, 400, { error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' });
            }

            const user = await User.findByUsername(username);
            if (!user) {
                return sendResponse(res, 401, { error: 'Tên đăng nhập không tồn tại.' });
            }

            const match = await user.comparePassword(password);
            if (!match) {
                return sendResponse(res, 401, { error: 'Sai mật khẩu.' });
            }

            // Tạo JWT token
            const token = jwt.sign(
                { id: user.id, role: user.role },
                process.env.JWT_SECRET || 'secret123',
                { expiresIn: '1d' }
            );

            // Trả về dữ liệu người dùng công khai
            const publicUser = {
                id: user.id,
                username: user.username,
                email: user.email,
                fullName: user.fullName,
                role: user.role
            };

            sendResponse(res, 200, {
                message: 'Đăng nhập thành công.',
                token,
                user: publicUser
            });
        } catch (err) {
            sendResponse(res, 500, { error: 'Lỗi server nội bộ.' });
        }
    }
};

module.exports = authController;