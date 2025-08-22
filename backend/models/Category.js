const pool = require('../utils/db');

class Category {
  constructor(data) {
    this.id = data.id;
    this.name = data.name;
    this.slug = data.slug;
    this.description = data.description || null;
    this.parentId = data.parent_id || null;
    this.displayOrder = data.display_order || 0;
    this.isActive = data.is_active !== undefined ? data.is_active : true;
    this.metaTitle = data.meta_title || null;
    this.metaDescription = data.meta_description || null;
    this.createdAt = data.created_at || null;
    this.updatedAt = data.updated_at || null;
  }

  // --- CRUD theo instance ---
  async save() {
    if (this.id) {
      // update
      const [result] = await pool.execute(
        `UPDATE categories
         SET name=?, slug=?, description=?, parent_id=?, display_order=?, is_active=?, 
             meta_title=?, meta_description=?, updated_at=NOW()
         WHERE id=?`,
        [
          this.name, this.slug, this.description, this.parentId, this.displayOrder,
          this.isActive, this.metaTitle, this.metaDescription, this.id
        ]
      );
      return result.affectedRows > 0 ? this : null;
    } else {
      // insert
      const [result] = await pool.execute(
        `INSERT INTO categories
         (name, slug, description, parent_id, display_order, is_active, meta_title, meta_description, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          this.name, this.slug, this.description, this.parentId, this.displayOrder,
          this.isActive, this.metaTitle, this.metaDescription
        ]
      );
      this.id = result.insertId;
      return this;
    }
  }

  async delete() {
    if (!this.id) throw new Error("Category must have an id to be deleted");
    const [result] = await pool.execute(`DELETE FROM categories WHERE id=?`, [this.id]);
    return result.affectedRows > 0;
  }

  // --- Static methods ---
  static async findById(id) {
    const [rows] = await pool.execute(`SELECT * FROM categories WHERE id=?`, [id]);
    if (rows.length === 0) return null;
    return new Category(rows[0]);
  }

  static async findBySlug(slug) {
    const [rows] = await pool.execute(`SELECT * FROM categories WHERE slug=?`, [slug]);
    if (rows.length === 0) return null;
    return new Category(rows[0]);
  }

  static async findAll() {
    const [rows] = await pool.execute(`SELECT * FROM categories ORDER BY display_order ASC`);
    return rows.map(row => new Category(row));
  }
}

module.exports = Category;
