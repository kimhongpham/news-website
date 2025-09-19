// models/Comment.js

const db = require('../utils/db');

class Comment {
    constructor(data) {
        this.id = data.id || null;
        this.articleId = data.article_id;
        this.userId = data.user_id || null;
        this.content = data.content;
        this.status = data.status || 'pending';
        this.createdAt = data.created_at || null;
    }

    // --- Validation (tùy chọn) ---
    validate() {
        if (!this.articleId) {
            throw new Error("Bình luận phải liên kết với một bài viết.");
        }
        if (!this.content || this.content.length < 5) {
            throw new Error("Nội dung bình luận phải có ít nhất 5 ký tự.");
        }
        if (this.userId === undefined) {
            throw new Error("Bình luận phải có người dùng hoặc được gán là ẩn danh.");
        }
    }

    // --- Phương thức tương tác database (CRUD) ---
    async save() {
        // Áp dụng validation trước khi lưu
        this.validate();

        if (this.id) {
            // Cập nhật bản ghi hiện có
            const sql = `
                UPDATE comments
                SET article_id=?, user_id=?, content=?, status=?
                WHERE id=?
            `;
            await db.query(sql, [this.articleId, this.userId, this.content, this.status, this.id]);
        } else {
            // Thêm bản ghi mới
            const sql = `
                INSERT INTO comments (article_id, user_id, content, status, created_at)
                VALUES (?, ?, ?, ?, NOW())
            `;
            const [result] = await db.query(sql, [this.articleId, this.userId, this.content, this.status]);
            this.id = result.insertId;
        }
        return this; // Luôn trả về đối tượng sau khi đã lưu
    }

    async delete() {
        if (!this.id) {
            throw new Error("Bình luận phải có ID để xóa.");
        }
        const sql = `DELETE FROM comments WHERE id=?`;
        const [result] = await db.query(sql, [this.id]);
        return result.affectedRows > 0;
    }

    async updateStatus(newStatus) {
        if (!this.id) {
            throw new Error("Bình luận phải có ID để cập nhật trạng thái.");
        }
        const sql = `UPDATE comments SET status=? WHERE id=?`;
        const [result] = await db.query(sql, [newStatus, this.id]);
        
        if (result.affectedRows > 0) {
            this.status = newStatus;
            return this;
        }
        return null;
    }

    // --- Phương thức tìm kiếm tĩnh (static) ---
    static async findById(id) {
        const sql = `SELECT * FROM comments WHERE id=?`;
        const [rows] = await db.query(sql, [id]);
        if (rows.length === 0) {
            return null;
        }
        return new Comment(rows[0]);
    }

    static async findAll(filters = {}) {
        let sql = `SELECT * FROM comments`;
        const values = [];
        const conditions = [];

        if (filters.articleId) {
            conditions.push('article_id = ?');
            values.push(filters.articleId);
        }
        if (filters.status) {
            conditions.push('status = ?');
            values.push(filters.status);
        }

        if (conditions.length > 0) {
            sql += ' WHERE ' + conditions.join(' AND ');
        }

        sql += ' ORDER BY created_at DESC';

        const [rows] = await db.query(sql, values);
        return rows.map(row => new Comment(row));
    }
    
    // Thêm phương thức mới vào đây
    static async findApprovedByArticle(articleId) {
        const [rows] = await db.query(
            "SELECT id, content, created_at, user_id FROM comments WHERE article_id = ? AND status = 'approved' ORDER BY created_at ASC",
            [articleId]
        );
        return rows;
    }
}

module.exports = Comment;