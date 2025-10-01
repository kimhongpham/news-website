const db = require('../utils/db');
const bcrypt = require('bcrypt');
const { validateUsername, validateEmail, validatePassword } = require('../utils/validator'); 

const SALT_ROUNDS = 10;

class User {
    constructor(data) {
        this.id = data.id || null;
        this.username = data.username;
        this.email = data.email;
        this.password = data.password; // Mật khẩu đã hash
        this.fullName = data.full_name || data.fullName;
        this.role = data.role || 'reader';
        this.createdAt = data.created_at || null;
        this.rawPassword = data.raw_password || null; 
    }

    // --- Validation (Mới) ---
    validate() {
        if (!validateUsername(this.username)) {
            throw new Error("Tên đăng nhập không hợp lệ (chỉ chấp nhận chữ cái, số, _, dài 3-20 ký tự).");
        }
        if (!validateEmail(this.email)) {
            throw new Error("Email không hợp lệ.");
        }
        // Kiểm tra mật khẩu thô (chỉ cần khi đăng ký hoặc cập nhật mật khẩu)
        if (!this.password && this.rawPassword && !validatePassword(this.rawPassword)) {
            throw new Error("Mật khẩu không hợp lệ (ít nhất 6 ký tự).");
        }
        if (!this.fullName || this.fullName.length < 3) {
            throw new Error("Tên đầy đủ phải có ít nhất 3 ký tự.");
        }
    }

    // --- Phương thức Hashing & Lưu ---
    async save() {
        // Bắt đầu bằng việc xác thực dữ liệu
        this.validate(); 

        // 1. Kiểm tra trùng lặp Username và Email trước khi lưu
        const existingUsername = await User.findByUsername(this.username);
        if (existingUsername && existingUsername.id !== this.id) {
            throw new Error('Tên đăng nhập đã tồn tại.');
        }

        const existingEmail = await User.findByEmail(this.email);
        if (existingEmail && existingEmail.id !== this.id) {
            throw new Error('Email đã tồn tại.');
        }

        // 2. Hashing mật khẩu nếu đây là tạo mới hoặc cập nhật mật khẩu
        if (this.rawPassword) {
            this.password = await bcrypt.hash(this.rawPassword, SALT_ROUNDS);
            // Loại bỏ mật khẩu thô sau khi hash
            this.rawPassword = null; 
        } else if (!this.password && !this.id) {
            // Không được tạo mới nếu không có mật khẩu
            throw new Error("Không thể tạo người dùng nếu thiếu mật khẩu.");
        }


        // 3. Thực thi SQL
        if (this.id) {
            // Cập nhật người dùng (bao gồm mật khẩu nếu đã hash)
            const sql = `
                UPDATE users 
                SET username=?, email=?, password=?, full_name=?, role=? 
                WHERE id=?
            `;
            await db.query(sql, [
                this.username,
                this.email,
                this.password, 
                this.fullName,
                this.role,
                this.id,
            ]);
        } else {
            // Tạo mới người dùng
            const sql = `
                INSERT INTO users (username, email, password, full_name, role, created_at) 
                VALUES (?, ?, ?, ?, ?, NOW())
            `;
            const [result] = await db.query(sql, [
                this.username,
                this.email,
                this.password, 
                this.fullName,
                this.role,
            ]);
            this.id = result.insertId;
        }
        
        return this;
    }

    // --- Phương thức so sánh mật khẩu ---
    async comparePassword(candidatePassword) {
        if (!this.password) return false;
        // So sánh mật khẩu thô từ input với mật khẩu đã hash trong DB
        return await bcrypt.compare(candidatePassword, this.password);
    }

    // --- Các phương thức tĩnh

    static async findById(id) {
        const sql = `SELECT * FROM users WHERE id=?`;
        const [rows] = await db.query(sql, [id]);
        if (rows.length === 0) return null;
        return new User(rows[0]);
    }

    static async findByUsername(username) {
        const sql = `SELECT * FROM users WHERE username=?`;
        const [rows] = await db.query(sql, [username]);
        if (rows.length === 0) return null;
        return new User(rows[0]);
    }

    static async findByEmail(email) {
        const sql = `SELECT * FROM users WHERE email=?`;
        const [rows] = await db.query(sql, [email]);
        if (rows.length === 0) return null;
        return new User(rows[0]);
    }

    static async findAll() {
        const sql = `SELECT * FROM users ORDER BY created_at DESC`;
        const [rows] = await db.query(sql);
        return rows.map((row) => {
            const user = new User(row);
            delete user.password; // Không trả về hash mật khẩu
            return user;
        });
    }
}

module.exports = User;
