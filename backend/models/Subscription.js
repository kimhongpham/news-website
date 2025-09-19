// models/Subscription.js

const db = require('../utils/db');

class Subscription {
    constructor(data) {
        this.id = data.id || null;
        this.email = data.email;
        this.createdAt = data.created_at || null;
    }

    // --- Phương thức nghiệp vụ và Validation ---
    validate() {
        if (!this.email || !this.email.includes('@')) {
            throw new Error("Email không hợp lệ.");
        }
    }

    // --- Phương thức tương tác database ---
    async save() {
        // Áp dụng validation trước khi lưu
        this.validate();

        // Kiểm tra xem email đã tồn tại chưa để tránh trùng lặp
        const existingSubscription = await Subscription.findByEmail(this.email);
        if (existingSubscription) {
            throw new Error("Email này đã được đăng ký nhận tin.");
        }

        const sql = `
            INSERT INTO subscriptions (email)
            VALUES (?)
        `;
        const [result] = await db.query(sql, [this.email]);
        this.id = result.insertId;

        return this;
    }

    async delete() {
        if (!this.id) {
            throw new Error("Đăng ký phải có ID để xóa.");
        }
        const sql = `DELETE FROM subscriptions WHERE id=?`;
        const [result] = await db.query(sql, [this.id]);
        return result.affectedRows > 0;
    }

    // --- Phương thức tìm kiếm tĩnh ---
    static async findById(id) {
        const sql = `SELECT * FROM subscriptions WHERE id=?`;
        const [rows] = await db.query(sql, [id]);
        if (rows.length === 0) {
            return null;
        }
        return new Subscription(rows[0]);
    }

    static async findByEmail(email) {
        const sql = `SELECT * FROM subscriptions WHERE email=?`;
        const [rows] = await db.query(sql, [email]);
        if (rows.length === 0) {
            return null;
        }
        return new Subscription(rows[0]);
    }

    static async findAll() {
        const sql = `SELECT * FROM subscriptions ORDER BY created_at DESC`;
        const [rows] = await db.query(sql);
        return rows.map(row => new Subscription(row));
    }
}

module.exports = Subscription;