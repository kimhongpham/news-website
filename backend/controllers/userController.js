const ControllerBase = require('./ControllerBase'); 
const User = require('../models/User'); 

class UserController extends ControllerBase {
    
    /**
     * [GET] /reader/profile
     * Lấy thông tin hồ sơ của người dùng đã đăng nhập.
     */
    async getProfile(req, res) {
        try {
            const userId = req.user.id; 
            
            // Giả sử User.findById có thể loại trừ password
            const user = await User.findById(userId, { excludePassword: true });

            // Sử dụng hàm tiện ích checkExists
            if (!this.checkExists(user, res, 'Người dùng')) {
                return true; 
            }

            return this.sendResponse(res, 200, { user });
        } catch (error) {
            return this.handleError(res, error); // Sử dụng hàm xử lý lỗi
        }
    }

    /**
     * [PUT] /reader/profile
     * Cập nhật thông tin hồ sơ.
     */
    async updateProfile(req, res) {
        try {
            const userId = req.user.id;
            const { username, email, fullName, currentPassword, newPassword } = req.body;

            const user = await User.findById(userId);

            if (!this.checkExists(user, res, 'Người dùng')) {
                return true; 
            }
            
            // Xử lý logic đổi mật khẩu
            if (newPassword && currentPassword) {
                if (!(await user.comparePassword(currentPassword))) {
                    return this.sendResponse(res, 400, { error: 'Mật khẩu hiện tại không đúng.' });
                }
                user.rawPassword = newPassword; 
            }

            // Cập nhật các trường thông tin
            user.username = username || user.username;
            user.email = email || user.email;
            user.fullName = fullName || user.fullName;
            
            await user.save();

            return this.sendResponse(res, 200, { message: 'Cập nhật hồ sơ thành công.' });
        } catch (error) {
            // Xử lý lỗi validate (400) hoặc lỗi server (500)
            const statusCode = (error.message && (error.message.includes('không hợp lệ') || error.message.includes('đã tồn tại'))) ? 400 : 500;
            return this.sendResponse(res, statusCode, { error: error.message || "Internal Server Error" });
        }
    }
}

// Export một instance của class
module.exports = new UserController();