const BaseModel = require('./BaseModel');
const db = require('../utils/db');

class Subscription extends BaseModel {
    static tableName = 'subscriptions';

    constructor(data = {}) {
        super(data.id);
        this.email = data.email;
        this.created_at = data.created_at;
    }

    validate() {
        if (!this.email || !this.email.includes('@')) throw new Error("Email không hợp lệ.");
    }

    async save() {
        this.validate();

        const existing = await Subscription.findByEmail(this.email);
        if (existing) throw new Error("Email này đã được đăng ký nhận tin.");

        const sql = `INSERT INTO subscriptions (email) VALUES (?)`;
        const [result] = await db.query(sql, [this.email]);
        this.id = result.insertId;

        return this;
    }

    // Các phương thức tĩnh đặc thù
    static async findByEmail(email) {
        const [rows] = await db.query(`SELECT * FROM subscriptions WHERE email=?`, [email]);
        if (!rows.length) return null;
        return new Subscription(rows[0]);
    }
}

module.exports = Subscription;
