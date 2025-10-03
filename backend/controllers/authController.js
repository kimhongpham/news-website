const User = require('../models/User');
const { sendResponse } = require('../utils/response');
const jwt = require('jsonwebtoken');
const ControllerBase = require('./ControllerBase');

// cài đặt npm install jsonwebtoken và bcrypt

class AuthController extends ControllerBase {
    async register(req, res) {
        try {
            const { username, email, password, full_name } = req.body;
            if (!username || !email || !password || !full_name)
                return this.sendResponse(res, 400, { error: "Missing required fields." });

            const user = new User({ username, email, raw_password: password, full_name, role: "reader" });
            await user.save();

            const token = jwt.sign(
                { id: user.id, role: user.role, username: user.username },
                process.env.JWT_SECRET || "secret123",
                { expiresIn: "1d" }
            );

            delete user.password;
            this.sendResponse(res, 201, {
                message: "Registered successfully.",
                token,
                user: { id: user.id, username: user.username, email: user.email, fullName: user.fullName, role: user.role }
            });
        } catch (err) {
            const msg = err.message;
            if (msg.includes("không hợp lệ") || msg.includes("phải có ít nhất")) return this.sendResponse(res, 400, { error: msg });
            if (msg.includes("đã tồn tại")) return this.sendResponse(res, 409, { error: msg });
            this.handleError(res, err);
        }
    }

    async login(req, res) {
        try {
            const { username, password } = req.body;
            if (!username || !password) return this.sendResponse(res, 400, { error: "Missing username or password." });

            const user = await User.findByUsername(username);
            if (!user) return this.sendResponse(res, 401, { error: "Wrong credentials." });

            const match = await user.comparePassword(password);
            if (!match) return this.sendResponse(res, 401, { error: "Wrong credentials." });

            const token = jwt.sign(
                { id: user.id, role: user.role, username: user.username },
                process.env.JWT_SECRET || "secret123",
                { expiresIn: "1d" }
            );

            this.sendResponse(res, 200, {
                message: "Login successful.",
                token,
                user: { id: user.id, username: user.username, email: user.email, fullName: user.fullName, role: user.role }
            });
        } catch (err) { this.handleError(res, err); }
    }
}

module.exports = new AuthController();
