const pool = require('../utils/db');

class Article {
  constructor(data) {
    this.id = data.id;
    this.title = data.title;
    this.slug = data.slug;
    this.excerpt = data.excerpt;
    this.content = data.content;
    this.featuredImage = data.featured_image;
    this.categoryId = data.category_id;
    this.authorId = data.author_id;
    this.status = data.status;
    this.isFeatured = data.is_featured;
    this.viewCount = data.view_count;
    this.commentCount = data.comment_count;
    this.metaTitle = data.meta_title;
    this.metaDescription = data.meta_description;
    this.metaKeywords = data.meta_keywords;
    this.publishedAt = data.published_at;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
  }

  // Validation methods
  validateTitle() {
    return this.title && this.title.length >= 10 && this.title.length <= 200;
  }

  validateContent() {
    return this.content && this.content.length >= 100;
  }

  // Business logic methods
  isPublished() {
    return this.status === 'published' && this.publishedAt <= new Date();
  }

  canBePublished() {
    return this.validateTitle() && this.validateContent() && this.categoryId;
  }

  generateSlug() {
    return this.title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, ''); // xóa dấu - đầu/cuối
  }

  incrementViewCount() {
    this.viewCount = (this.viewCount || 0) + 1;
  }

  // SEO methods
  getMetaTitle() {
    return this.metaTitle || this.title;
  }

  getMetaDescription() {
    return this.metaDescription || this.excerpt || this.content.substring(0, 160);
  }

  // --- Database methods ---
  async save() {
    if (this.id) {
      // update
      await pool.execute(
        `UPDATE articles 
         SET title=?, slug=?, excerpt=?, content=?, featured_image=?, category_id=?, 
             author_id=?, status=?, is_featured=?, view_count=?, comment_count=?, 
             meta_title=?, meta_description=?, meta_keywords=?, published_at=?, updated_at=NOW() 
         WHERE id=?`,
        [
          this.title, this.slug, this.excerpt, this.content, this.featuredImage,
          this.categoryId, this.authorId, this.status, this.isFeatured,
          this.viewCount, this.commentCount, this.metaTitle, this.metaDescription,
          this.metaKeywords, this.publishedAt, this.id
        ]
      );
    } else {
      // insert
      const [result] = await pool.execute(
        `INSERT INTO articles 
         (title, slug, excerpt, content, featured_image, category_id, author_id, status, is_featured, 
          view_count, comment_count, meta_title, meta_description, meta_keywords, published_at, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          this.title, this.slug, this.excerpt, this.content, this.featuredImage,
          this.categoryId, this.authorId, this.status, this.isFeatured,
          this.viewCount, this.commentCount, this.metaTitle, this.metaDescription,
          this.metaKeywords, this.publishedAt
        ]
      );
      this.id = result.insertId;
    }
    return this;
  }

  async delete() {
    if (!this.id) throw new Error("Article must have an id to be deleted");
    await pool.execute(`DELETE FROM articles WHERE id=?`, [this.id]);
  }

  // --- Static methods ---
  static async findById(id) {
    const [rows] = await pool.execute(`SELECT * FROM articles WHERE id=?`, [id]);
    if (rows.length === 0) return null;
    return new Article(rows[0]);
  }

  static async findAll() {
    const [rows] = await pool.execute(`SELECT * FROM articles ORDER BY created_at DESC`);
    return rows.map(row => new Article(row));
  }
}

module.exports = Article;
