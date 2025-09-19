// models/Article.js
const db = require('../utils/db');

class Article {
    constructor(data) {
        this.id = data.id || null;
        this.title = data.title;
        this.content = data.content;
        this.categoryId = data.category_id;
        this.authorId = data.author_id;
        this.status = data.status || 'draft';
        this.createdAt = data.created_at || new Date();
    }

    validate() {
        if (!this.title || this.title.length < 5 || this.title.length > 200) {
            throw new Error('Tiêu đề phải dài từ 5 đến 200 ký tự.');
        }
        if (!this.content || this.content.length < 20) {
            throw new Error('Nội dung phải có ít nhất 20 ký tự.');
        }
        if (!this.categoryId) {
            throw new Error('Bài viết phải thuộc một chuyên mục.');
        }
    }

    isPublished() {
        return this.status === 'published';
    }

    canBePublished() {
        try {
            this.validate();
            return true;
        } catch {
            return false;
        }
    }

    async save() {
        this.validate();
        if (this.id) {
            const sql = `
                UPDATE articles 
                SET title=?, content=?, category_id=?, author_id=?, status=?
                WHERE id=?
            `;
            await db.query(sql, [this.title, this.content, this.categoryId, this.authorId, this.status, this.id]);
        } else {
            const sql = `
                INSERT INTO articles (title, content, category_id, author_id, status) 
                VALUES (?, ?, ?, ?, ?)
            `;
            const [result] = await db.query(sql, [this.title, this.content, this.categoryId, this.authorId, this.status]);
            this.id = result.insertId;
        }
        return this;
    }

    async delete() {
        if (!this.id) {
            throw new Error("Bài viết phải có ID để xóa.");
        }
        const sql = `DELETE FROM articles WHERE id=?`;
        await db.query(sql, [this.id]);
    }

    static async findById(id) {
        const sql = `SELECT * FROM articles WHERE id=?`;
        const [rows] = await db.query(sql, [id]);
        if (rows.length === 0) return null;
        return new Article(rows[0]);
    }

    static async findAll() {
        const sql = `SELECT * FROM articles ORDER BY created_at DESC`;
        const [rows] = await db.query(sql);
        return rows.map(row => new Article(row));
    }

    // 🔎 Tìm bài viết theo category
    static async findByCategory(categoryId) {
        const sql = `SELECT * FROM articles WHERE category_id=? ORDER BY created_at DESC`;
        const [rows] = await db.query(sql, [categoryId]);
        return rows.map(row => new Article(row));
    }

    // 🔎 Tìm kiếm bài viết theo từ khóa trong title hoặc content
    static async search(keyword) {
        const sql = `
            SELECT * FROM articles 
            WHERE title LIKE ? OR content LIKE ?
            ORDER BY created_at DESC
        `;
        const likeKeyword = `%${keyword}%`;
        const [rows] = await db.query(sql, [likeKeyword, likeKeyword]);
        return rows.map(row => new Article(row));
    }
}

module.exports = Article;
