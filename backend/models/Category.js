const db = require('../utils/db');

class Category {
    constructor(data) {
        this.id = data.id || null;
        this.name = data.name;
        this.description = data.description || ''; 
    }
    validate() {
        if (!this.name || this.name.length < 2 || this.name.length > 100) {
            throw new Error("Tên chuyên mục phải dài từ 2 đến 100 ký tự.");
        }
        if (this.description && this.description.length > 500) {
            throw new Error("Mô tả chuyên mục không được vượt quá 500 ký tự.");
        }
    }
    async save() {
        // Validation trước khi lưu
        this.validate();

        if (this.id) {
            // Cập nhật bản ghi hiện có
            const sql = `UPDATE categories SET name=?, description=? WHERE id=?`;
            await db.query(sql, [this.name, this.description, this.id]);
        } else {
            // Thêm bản ghi mới
            const sql = `INSERT INTO categories (name, description) VALUES (?, ?)`;
            const [result] = await db.query(sql, [this.name, this.description]);
            this.id = result.insertId;
        }
        return this; // Trả về đối tượng sau khi đã lưu
    }

    async delete() {
        if (!this.id) {
            throw new Error("Chuyên mục phải có ID để xóa.");
        }
        const sql = `DELETE FROM categories WHERE id=?`;
        const [result] = await db.query(sql, [this.id]);
        return result.affectedRows > 0;
    }

    // --- Phương thức tìm kiếm tĩnh (static) ---
    static async findById(id) {
        const sql = `SELECT * FROM categories WHERE id=?`;
        const [rows] = await db.query(sql, [id]);
        if (rows.length === 0) {
            return null;
        }
        return new Category(rows[0]);
    }

    static async findAll() {
        const sql = `SELECT * FROM categories ORDER BY id ASC`;
        const [rows] = await db.query(sql);
        return rows.map(row => new Category(row));
    }
}

module.exports = Category;