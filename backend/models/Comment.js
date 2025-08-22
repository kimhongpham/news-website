const pool = require('../utils/db');

class Comment {
  constructor(data) {
    this.id = data.id;
    this.articleId = data.article_id;
    this.userId = data.user_id || null;
    this.parentId = data.parent_id || null;
    this.authorName = data.author_name;
    this.authorEmail = data.author_email;
    this.content = data.content;
    this.status = data.status || 'pending';
    this.ipAddress = data.ip_address || null;
    this.userAgent = data.user_agent || null;
    this.createdAt = data.created_at || null;
    this.updatedAt = data.updated_at || null;
  }

  // --- CRUD theo instance ---
  async save() {
    if (this.id) {
      // update
      const [result] = await pool.execute(
        `UPDATE comments
         SET article_id=?, user_id=?, parent_id=?, author_name=?, author_email=?, 
             content=?, status=?, ip_address=?, user_agent=?, updated_at=NOW()
         WHERE id=?`,
        [
          this.articleId, this.userId, this.parentId, this.authorName, this.authorEmail,
          this.content, this.status, this.ipAddress, this.userAgent, this.id
        ]
      );
      return result.affectedRows > 0 ? this : null;
    } else {
      // insert
      const [result] = await pool.execute(
        `INSERT INTO comments
         (article_id, user_id, parent_id, author_name, author_email, content, status, ip_address, user_agent, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
        [
          this.articleId, this.userId, this.parentId, this.authorName, this.authorEmail,
          this.content, this.status, this.ipAddress, this.userAgent
        ]
      );
      this.id = result.insertId;
      return this;
    }
  }

  async delete() {
    if (!this.id) throw new Error("Comment must have an id to be deleted");
    const [result] = await pool.execute(`DELETE FROM comments WHERE id=?`, [this.id]);
    return result.affectedRows > 0;
  }

  async updateStatus(newStatus) {
    if (!this.id) throw new Error("Comment must have an id to update status");
    const [result] = await pool.execute(
      `UPDATE comments SET status=?, updated_at=NOW() WHERE id=?`,
      [newStatus, this.id]
    );
    if (result.affectedRows > 0) {
      this.status = newStatus;
      return this;
    }
    return null;
  }

  // --- Static methods ---
  static async findById(id) {
    const [rows] = await pool.execute(`SELECT * FROM comments WHERE id=?`, [id]);
    if (rows.length === 0) return null;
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

    const [rows] = await pool.execute(sql, values);
    return rows.map(row => new Comment(row));
  }
}

module.exports = Comment;
