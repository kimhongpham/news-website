const jwt = require('jsonwebtoken');
const { sendResponse } = require('../utils/response');

// Lấy secret key từ biến môi trường (hoặc dùng giá trị mặc định)
const JWT_SECRET = process.env.JWT_SECRET || 'secret123';

/**
 * Middleware để kiểm tra và xác thực token JWT.
 * Gán thông tin user đã giải mã vào req.user.
 * Trả về true nếu xác thực thành công, false và gửi response lỗi nếu thất bại.
 */
const verifyToken = async (req, res) => {
    // 1. Lấy token từ header Authorization
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        sendResponse(res, 401, { error: 'Truy cập bị từ chối. Token không hợp lệ hoặc thiếu.' });
        return false; // Ngăn request tiếp tục
    }

    // Lấy chuỗi token (bỏ qua 'Bearer ')
    const token = authHeader.split(' ')[1];

    try {
        // 2. Giải mã token
        const decoded = jwt.verify(token, JWT_SECRET);
        
        // 3. Gán thông tin user đã xác thực vào req.user
        req.user = decoded; 
        
        return true; // Cho phép request tiếp tục
    } catch (err) {
        if (err.name === 'TokenExpiredError') {
            sendResponse(res, 401, { error: 'Token đã hết hạn.' });
        } else {
            sendResponse(res, 401, { error: 'Token không hợp lệ.' });
        }
        return false; // Ngăn request tiếp tục
    }
};

/**
 * Middleware để kiểm tra xem người dùng đã xác thực có vai trò 'admin' hay không.
 * Phải được gọi SAU verifyToken.
 * Trả về true nếu là admin, false và gửi response lỗi nếu không phải.
 */
const isAdmin = async (req, res) => {
    // req.user phải tồn tại do verifyToken đã chạy trước đó
    if (!req.user || req.user.role !== 'admin') {
        sendResponse(res, 403, { error: 'Truy cập bị từ chối. Chỉ Admin mới có quyền.' });
        return false; // Ngăn request tiếp tục
    }
    return true; // Cho phép request tiếp tục
};

// ------------------------------------------------------------------
// ⭐ BỔ SUNG: isAuthor
// ------------------------------------------------------------------

/**
 * Middleware để kiểm tra xem người dùng đã xác thực có vai trò 'author' hoặc 'admin' (vai trò cao hơn) hay không.
 * Phải được gọi SAU verifyToken.
 * Trả về true nếu là author/admin, false và gửi response lỗi nếu không phải.
 */
const isAuthor = async (req, res) => {
    // Vai trò author bao gồm cả admin
    if (!req.user || (req.user.role !== 'author' && req.user.role !== 'admin')) {
        sendResponse(res, 403, { error: 'Truy cập bị từ chối. Chỉ Author/Admin mới có quyền.' });
        return false;
    }
    return true;
};

// ------------------------------------------------------------------
// ⭐ BỔ SUNG: isReader (Khắc phục lỗi TypeError)
// ------------------------------------------------------------------

/**
 * Middleware để kiểm tra xem người dùng đã xác thực có ít nhất vai trò 'reader' hay không.
 * Tức là bất kỳ người dùng đã đăng nhập nào.
 * Phải được gọi SAU verifyToken.
 * Trả về true nếu đã đăng nhập, false và gửi response lỗi nếu chưa.
 */
const isReader = async (req, res) => {
    // Bất kỳ user nào có req.user (tức là đã đăng nhập thành công) đều được coi là Reader
    // Hoặc kiểm tra rõ ràng role: (req.user.role === 'reader' || req.user.role === 'author' || req.user.role === 'admin')
    if (!req.user) {
        // Mặc dù verifyToken đã xử lý, nhưng đây là kiểm tra bổ sung
        sendResponse(res, 403, { error: 'Truy cập bị từ chối. Vui lòng đăng nhập.' });
        return false;
    }
    // Nếu req.user tồn tại, request được phép tiếp tục (tức là user đã được xác thực/là Reader)
    return true;
};

module.exports = { 
    verifyToken, 
    isAdmin,
    isAuthor, // Export hàm mới
    isReader  // Export hàm mới (Khắc phục lỗi TypeError)
};