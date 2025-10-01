const User = require('../models/User');
const { sendResponse } = require('../utils/response');
const jwt = require('jsonwebtoken');

// cài đặt npm install jsonwebtoken và bcrypt

const authController = {
    // POST /auth/register
    async register(req, res) {
        try {
            const { username, email, password, full_name } = req.body;
            
            if (!username || !email || !password || !full_name) {
                return sendResponse(res, 400, { error: 'Vui lòng điền đủ Tên đăng nhập, Email, Mật khẩu và Tên đầy đủ.' });
            }

            // Tạo instance User mới. Truyền 'password' vào 'raw_password' để Model hash
            const user = new User({
                username,
                email,
                raw_password: password, // Mật khẩu chưa hash
                full_name,
                role: 'reader' // Mặc định
            });

            // Hàm save sẽ tự động gọi user.validate() và kiểm tra trùng lặp
            await user.save(); 

            // 1. Tạo JWT token sau khi đăng ký thành công (Tự động đăng nhập)
            const token = jwt.sign(
                { id: user.id, role: user.role, username: user.username },
                process.env.JWT_SECRET || 'secret123', // Lấy SECRET KEY từ biến môi trường
                { expiresIn: '1d' }
            );

            // Loại bỏ hash mật khẩu trước khi trả về
            delete user.password;

            sendResponse(res, 201, { 
                message: 'Đăng ký thành công và tự động đăng nhập.',
                token, // Trả về token
                user: { id: user.id, username: user.username, email: user.email, full_name: user.fullName, role: user.role } 
            });
        } catch (err) {
            // --- CẬP NHẬT LOGIC PHÂN LOẠI LỖI ---
            const errorMessage = err.message;

            // 1. Lỗi Validation (Do thiếu/sai định dạng đầu vào)
            if (errorMessage.includes('không hợp lệ') || errorMessage.includes('phải có ít nhất')) {
                return sendResponse(res, 400, { error: errorMessage });
            }

            // 2. Lỗi Trùng lặp từ Model
            if (errorMessage.includes('đã tồn tại')) {
                return sendResponse(res, 409, { error: errorMessage });
            }
            
            // 3. Lỗi Khác
            console.error("Lỗi đăng ký:", err);
            sendResponse(res, 500, { error: 'Lỗi server nội bộ.' });
        }
    },

    // POST /auth/login
    async login(req, res) {
        try {
            // Đăng nhập bằng username
            const { username, password } = req.body; 

            if (!username || !password) {
                return sendResponse(res, 400, { error: 'Vui lòng nhập tên đăng nhập và mật khẩu.' });
            }

            // 1. Tìm User bằng Username
            const user = await User.findByUsername(username);
            if (!user) {
                return sendResponse(res, 401, { error: 'Sai Tên đăng nhập hoặc Mật khẩu.' });
            }

            // 2. So sánh mật khẩu
            const match = await user.comparePassword(password);
            if (!match) {
                return sendResponse(res, 401, { error: 'Sai Tên đăng nhập hoặc Mật khẩu.' });
            }

            // 3. Tạo JWT token
            const token = jwt.sign(
                { id: user.id, role: user.role, username: user.username },
                process.env.JWT_SECRET || 'secret123', // Lấy SECRET KEY từ biến môi trường
                { expiresIn: '1d' }
            );

            // 4. Trả về dữ liệu người dùng công khai và token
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
            console.error("Lỗi đăng nhập:", err);
            sendResponse(res, 500, { error: 'Lỗi server nội bộ.' });
        }
    }
};

module.exports = authController;
