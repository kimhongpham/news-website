const db = require("../utils/db");

class Article {
  /**
   * Khởi tạo một đối tượng Bài viết.
   * @param {object} articleData - Dữ liệu bài viết, bao gồm các trường: id, title, description, image_url, content, main_category_id, author_id, status, created_at, updated_at.
   */
  constructor({
    id,
    title,
    description,
    image_url,
    content,
    main_category_id,
    author_id,
    status,
    created_at,
    updated_at,
  }) {
    this.id = id;
    this.title = title;
    this.description = description;
    this.image_url = image_url;
    this.content = content;
    this.main_category_id = main_category_id;
    this.author_id = author_id;
    this.status = status;
    this.created_at = created_at;
    this.updated_at = updated_at;
  }

  /**
   * Phương thức kiểm tra tính hợp lệ của dữ liệu bài viết.
   * @throws {Error} Nếu dữ liệu không hợp lệ.
   */
  validate() {
    if (!this.title || this.title.length < 5) {
      throw new Error("Tiêu đề phải có ít nhất 5 ký tự.");
    }
    if (!this.content || this.content.length < 50) {
      throw new Error("Nội dung bài viết phải có ít nhất 50 ký tự.");
    }
    if (!this.main_category_id) {
      throw new Error("Bài viết phải thuộc về một danh mục chính.");
    }
    if (!this.author_id) {
      throw new Error("Bài viết phải có tác giả.");
    }
  }

  /**
   * Lưu (Tạo mới hoặc Cập nhật) bài viết vào cơ sở dữ liệu.
   * @param {number[]} sub_categories - Mảng các ID danh mục phụ (Chỉ dùng khi TẠO MỚI).
   * @returns {Article} Đối tượng Article đã được lưu.
   */
  async save(sub_categories = []) {
    this.validate(); // Đảm bảo validation được gọi

    if (this.id) {
      // Cập nhật bản ghi hiện có
      const sql = `
          UPDATE articles
          SET title=?, description=?, image_url=?, content=?, main_category_id=?, author_id=?, status=?, updated_at=NOW()
          WHERE id=?
      `;

      await db.query(sql, [
        this.title,
        this.description || null, // Cho phép NULL
        this.image_url || null, // Cho phép NULL
        this.content,
        this.main_category_id,
        this.author_id,
        this.status,
        this.id,
      ]);
    } else {
      // Thêm bản ghi mới
      const sql = `
          INSERT INTO articles 
          (title, description, image_url, content, main_category_id, author_id, status, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
      `;
      const [result] = await db.query(sql, [
        this.title,
        this.description || null,
        this.image_url || null,
        this.content,
        this.main_category_id,
        this.author_id,
        this.status || "draft", // Mặc định là 'draft'
      ]);
      this.id = result.insertId;

      // Xử lý Danh mục phụ (chỉ khi tạo mới)
      if (sub_categories.length > 0) {
        const values = sub_categories.map((catId) => [this.id, catId]);
        await db.query(
          `INSERT INTO article_categories (article_id, category_id) VALUES ?`,
          [values]
        );
      }
    }
    return this;
  }

  /**
   * Xóa bài viết khỏi cơ sở dữ liệu (dựa trên this.id).
   * @returns {boolean} True nếu xóa thành công, ngược lại là False.
   * @throws {Error} Nếu không có ID.
   */
  async delete() {
    if (!this.id) {
      throw new Error("Bài viết phải có ID để xóa.");
    }
    const sql = `DELETE FROM articles WHERE id=?`;
    const [result] = await db.query(sql, [this.id]);
    return result.affectedRows > 0;
  }

  /**
   * Lấy tất cả bài viết đã được 'published' (Xuất bản) cùng với tên danh mục và tác giả.
   * @returns {Promise<Array<object>>} Mảng các bài viết.
   */
  static async getAll() {
    const [rows] = await db.query(`
        SELECT 
            a.id, a.title, a.description, a.image_url, a.created_at, a.updated_at,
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

  /**
   * Lấy tất cả bài viết (kể cả draft) (Chỉ dùng cho Admin).
   * @returns {Promise<Array<object>>} Mảng các bài viết.
   */
  static async getAllForAdmin() {
    const [rows] = await db.query(`
        SELECT 
            a.id, a.title, a.status, a.created_at, a.updated_at,
            u.full_name AS author_name
        FROM articles AS a
        JOIN users AS u ON a.author_id = u.id
        ORDER BY a.created_at DESC
    `);
    return rows;
  }

  /**
   * Lấy một bài viết đã được 'published' bằng ID, bao gồm thông tin chi tiết và danh mục phụ.
   * Phương thức này thích hợp dùng cho giao diện người dùng (user view).
   * @param {number} id - ID của bài viết.
   * @returns {Promise<object|null>} Bài viết hoặc null nếu không tìm thấy.
   */
  static async getById(id) {
    const [rows] = await db.query(
      `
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
    const [subCategories] = await db.query(
      `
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

  /**
   * Lấy một bài viết bằng ID và trả về một INSTANCE của Article (dành cho Admin CRUD).
   * @param {number} id - ID của bài viết.
   * @returns {Promise<Article|null>} Instance Article hoặc null nếu không tìm thấy.
   */
  static async findById(id) {
    // Lấy tất cả các trường, không giới hạn bởi status = 'published'
    const [rows] = await db.query(
      `
            SELECT *
            FROM articles
            WHERE id = ?`,
      [id]
    );
    if (rows.length === 0) {
      return null;
    }
    // Trả về một INSTANCE Article
    return new Article(rows[0]);
  }

  /**
   * Lấy các bài viết liên quan (cùng danh mục chính, không bao gồm bài viết hiện tại).
   * @param {number} articleId - ID của bài viết hiện tại.
   * @param {number} mainCategoryId - ID danh mục chính.
   * @returns {Promise<Array<object>>} Mảng các bài viết liên quan.
   */
  static async getRelatedArticles(articleId, mainCategoryId) {
    const [rows] = await db.query(
      `
            SELECT id, title, image_url, created_at
            FROM articles
            WHERE main_category_id = ? AND id != ? AND status = 'published'
            ORDER BY created_at DESC
            LIMIT 5`,
      [mainCategoryId, articleId]
    );
    return rows;
  }

  /**
   * Lấy tất cả bài viết thuộc một danh mục chính cụ thể.
   * @param {number} categoryId - ID danh mục chính.
   * @returns {Promise<Array<object>>} Mảng các bài viết.
   */
  static async getByCategory(categoryId) {
    const [rows] = await db.query(
      `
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

  /**
   * Tìm kiếm bài viết dựa trên tiêu đề, nội dung hoặc mô tả.
   * @param {string} query - Chuỗi tìm kiếm.
   * @returns {Promise<Array<object>>} Mảng các bài viết phù hợp.
   */
  static async search(query) {
    const [rows] = await db.query(
      `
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

  /**
   * Lấy bài viết mới nhất đã được 'published'.
   * @returns {Promise<object|null>} Bài viết mới nhất hoặc null.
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
        ORDER BY a.created_at DESC, a.id DESC
        LIMIT 1
    `);
    return rows[0] || null;
  }

  /**
   * Lấy các bài viết có nhiều bình luận nhất.
   * @param {number} [limit=5] - Số lượng bài viết muốn lấy.
   * @returns {Promise<Array<object>>} Mảng các bài viết.
   */
  static async getTopCommented(limit = 5) {
    const safeLimit = parseInt(limit, 10) || 5;
    // Sử dụng ? cho LIMIT KHÔNG được khuyến khích trong nhiều driver MySQL, nên nối trực tiếp.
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
        LIMIT ${safeLimit}
    `);
    return rows;
  }

  /**
   * Lấy các bài viết ngẫu nhiên đã được 'published'.
   * @param {number} [limit=3] - Số lượng bài viết muốn lấy.
   * @returns {Promise<Array<object>>} Mảng các bài viết.
   */
  static async getRandom(limit = 3) {
    const safeLimit = parseInt(limit, 10) || 3;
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
        LIMIT ${safeLimit}
    `);
    return rows;
  }
}

module.exports = Article;