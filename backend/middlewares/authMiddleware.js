//admin login & phân quyền.
const jwt = require('jsonwebtoken');
const { sendResponse } = require('../utils/response');

// Lấy secret key từ biến môi trường (hoặc dùng giá trị mặc định)
const JWT_SECRET = process.env.JWT_SECRET || 'secret123';

/**
 * Middleware để kiểm tra và xác thực token JWT.
 * Gán thông tin user đã giải mã vào req.user.
 */
const verifyToken = async (req, res) => {
    // 1. Lấy token từ header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        sendResponse(res, 401, { error: 'Access denied. No token provided or token format is invalid.' });
        return false; // Ngăn request tiếp tục
    }

    // Lấy chuỗi token (bỏ qua 'Bearer ')
    const token = authHeader.split(' ')[1];

    try {
        // 2. Giải mã token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 3. Gán thông tin user vào req.user để các Controller sau này sử dụng
        req.user = decoded; 
        
        return true; // Cho phép request tiếp tục
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            sendResponse(res, 401, { error: 'Token has expired.' });
        } else {
            sendResponse(res, 401, { error: 'Invalid token.' });
        }
        return false; // Ngăn request tiếp tục
    }
};

/**
 * Middleware để kiểm tra xem người dùng đã xác thực có vai trò 'admin' hay không.
 * Phải được gọi SAU verifyToken.
 */
const isAdmin = async (req, res) => {
    // req.user phải tồn tại do verifyToken đã chạy trước đó
    if (!req.user || req.user.role !== 'admin') {
        sendResponse(res, 403, { error: 'Access denied. Admin role required.' });
        return false; // Ngăn request tiếp tục
    }
    return true; // Cho phép request tiếp tục
};


module.exports = { verifyToken, isAdmin };
