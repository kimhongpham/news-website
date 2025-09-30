const db = require('../utils/db');
const bcrypt = require("bcrypt");

class User {
    constructor(data) {
        this.id = data.id || null;
        this.username = data.username;
        this.email = data.email;
        this.password = data.password;
        this.fullName = data.full_name || null;
        this.role = data.role || "reader";
        this.createdAt = data.created_at || null;
        
        if (data.raw_password) {
            this.raw_password = data.raw_password;
        }
    }

    // --- Phương thức nghiệp vụ ---
    isAdmin() {
        return this.role === "admin";
    }

    async comparePassword(password) {
        if (!this.password) return false;
        // Kiểm tra mật khẩu hash
        return await bcrypt.compare(password, this.password);
    }

    async save() {
        // 1. Hash mật khẩu nếu đây là user mới hoặc mật khẩu được cập nhật
        if (this.raw_password) {
            // BĂM (hash) trước khi lưu vào database
            this.password = await bcrypt.hash(this.raw_password, 10);
            delete this.raw_password; // Loại bỏ mật khẩu chưa hash khỏi đối tượng
        } else if (!this.password && !this.id) {
             throw new Error("Không thể tạo người dùng nếu thiếu mật khẩu.");
        }

        // 2. Kiểm tra tính duy nhất (chỉ khi tạo mới)
        if (!this.id) {
             const existingByUsername = await User.findByUsername(this.username);
             if (existingByUsername) {
                 throw new Error("Tên đăng nhập đã tồn tại.");
             }
             const existingByEmail = await User.findByEmail(this.email);
             if (existingByEmail) {
                 throw new Error("Email đã tồn tại.");
             }
        }


        // 3. Thực thi SQL
        if (this.id) {
            const sql = `
                UPDATE users 
                SET username=?, email=?, password=?, full_name=?, role=? 
                WHERE id=?
            `;
            await db.query(sql, [
                this.username,
                this.email,
                this.password, // Lưu mật khẩu đã hash
                this.fullName,
                this.role,
                this.id,
            ]);
        } else {
            const sql = `
                INSERT INTO users (username, email, password, full_name, role) 
                VALUES (?, ?, ?, ?, ?)
            `;
            const [result] = await db.query(sql, [
                this.username,
                this.email,
                this.password, // Lưu mật khẩu đã hash
                this.fullName,
                this.role,
            ]);
            this.id = result.insertId;
        }
        return this;
    }

    async delete() {
        if (!this.id) {
            throw new Error("Người dùng phải có ID để xóa.");
        }
        const sql = `DELETE FROM users WHERE id=?`;
        const [result] = await db.query(sql, [this.id]);
        return result.affectedRows > 0;
    }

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
