const db = require('../utils/db');

class Article {
    constructor({ id, title, description, image_url, content, main_category_id, author_id, status, created_at }) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.image_url = image_url;
        this.content = content;
        this.main_category_id = main_category_id;
        this.author_id = author_id;
        this.status = status;
        this.created_at = created_at;
    }

    static async getAll() {
        const [rows] = await db.query(`
            SELECT 
                a.id, a.title, a.description, a.image_url, a.created_at,
                c.name AS category_name,
                u.full_name AS author_name
            FROM articles AS a
            JOIN categories AS c ON a.main_category_id = c.id
            JOIN users AS u ON a.author_id = u.id
            WHERE a.status = 'published'
            ORDER BY a.created_at DESC
        `);
        return rows;
    }
    
    static async getById(id) {
        const [rows] = await db.query(`
            SELECT 
                a.*,
                u.full_name AS author_name,
                c_main.name AS main_category_name
            FROM articles AS a
            LEFT JOIN users AS u ON a.author_id = u.id
            LEFT JOIN categories AS c_main ON a.main_category_id = c_main.id
            WHERE a.id = ? AND a.status = 'published'`,
            [id]
        );
        if (rows.length === 0) {
            return null;
        }

        const article = rows[0];

        // Lấy các chủ đề phụ của bài viết
        const [subCategories] = await db.query(`
            SELECT c.name, c.id
            FROM article_categories AS ac
            JOIN categories AS c ON ac.category_id = c.id
            WHERE ac.article_id = ?`,
            [id]
        );

        // Hợp nhất dữ liệu để trả về một đối tượng duy nhất
        article.sub_categories = subCategories;

        return article;
    }

    static async getRelatedArticles(articleId, mainCategoryId) {
        const [rows] = await db.query(`
            SELECT id, title, image_url, created_at
            FROM articles
            WHERE main_category_id = ? AND id != ? AND status = 'published'
            ORDER BY created_at DESC
            LIMIT 5`,
            [mainCategoryId, articleId]
        );
        return rows;
    }

    static async getByCategory(categoryId) {
        const [rows] = await db.query(`
            SELECT 
                a.id, a.title, a.description, a.image_url, a.created_at,
                c.name AS category_name,
                u.full_name AS author_name
            FROM articles AS a
            JOIN categories AS c ON a.main_category_id = c.id
            JOIN users AS u ON a.author_id = u.id
            WHERE a.main_category_id = ? AND a.status = 'published'
            ORDER BY a.created_at DESC`,
            [categoryId]
        );
        return rows;
    }

    static async search(query) {
        const [rows] = await db.query(`
            SELECT 
                a.id, a.title, a.description, a.image_url, a.created_at,
                c.name AS category_name,
                u.full_name AS author_name
            FROM articles AS a
            JOIN categories AS c ON a.main_category_id = c.id
            JOIN users AS u ON a.author_id = u.id
            WHERE 
                (a.title LIKE ? OR a.content LIKE ? OR a.description LIKE ?)
                AND a.status = 'published'
            ORDER BY a.created_at DESC`,
            [`%${query}%`, `%${query}%`, `%${query}%`]
        );
        return rows;
    }

    // Admin methods
    static async create({ title, description, content, main_category_id, author_id, status = 'draft', sub_categories = [] }) {
        const [result] = await db.query(
            `INSERT INTO articles (title, description, content, main_category_id, author_id, status) VALUES (?, ?, ?, ?, ?, ?)`,
            [title, description, content, main_category_id, author_id, status]
        );
        const articleId = result.insertId;

        if (sub_categories.length > 0) {
            const values = sub_categories.map(catId => [articleId, catId]);
            await db.query(`INSERT INTO article_categories (article_id, category_id) VALUES ?`, [values]);
        }
        return { id: articleId };
    }

        /**
     * Lấy 1 bài viết mới nhất
     */
    static async getLatest() {
        const [rows] = await db.query(`
            SELECT 
                a.id, a.title, a.description, a.image_url, a.created_at,
                c.name AS category_name,
                u.full_name AS author_name
            FROM articles AS a
            JOIN categories AS c ON a.main_category_id = c.id
            JOIN users AS u ON a.author_id = u.id
            WHERE a.status = 'published'
            ORDER BY a.created_at DESC
            LIMIT 1
        `);
        return rows[0] || null;
    }

    /**
     * Lấy danh sách bài viết có nhiều bình luận nhất
     * @param {number} limit  Số lượng cần lấy, mặc định 5
     */
    static async getTopCommented(limit = 5) {
        const [rows] = await db.query(`
            SELECT 
                a.id, a.title, a.description, a.image_url, a.created_at,
                c.name AS category_name,
                u.full_name AS author_name,
                COUNT(cm.id) AS comment_count
            FROM articles AS a
            JOIN categories AS c ON a.main_category_id = c.id
            JOIN users AS u ON a.author_id = u.id
            LEFT JOIN comments AS cm ON cm.article_id = a.id AND cm.status = 'approved'
            WHERE a.status = 'published'
            GROUP BY a.id
            ORDER BY comment_count DESC
            LIMIT ?
        `, [limit]);
        return rows;
    }

    /**
     * Lấy danh sách bài viết ngẫu nhiên
     * @param {number} limit Số lượng cần lấy, mặc định 3
     */
    static async getRandom(limit = 3) {
        const [rows] = await db.query(`
            SELECT 
                a.id, a.title, a.description, a.image_url, a.created_at,
                c.name AS category_name,
                u.full_name AS author_name
            FROM articles AS a
            JOIN categories AS c ON a.main_category_id = c.id
            JOIN users AS u ON a.author_id = u.id
            WHERE a.status = 'published'
            ORDER BY RAND()
            LIMIT ?
        `, [limit]);
        return rows;
    }
}

module.exports = Article;
