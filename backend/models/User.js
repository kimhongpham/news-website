const pool = require('../utils/db');

class User {
  constructor(data) {
    this.id = data.id;
    this.username = data.username;
    this.email = data.email;
    this.passwordHash = data.password_hash;
    this.fullName = data.full_name;
    this.role = data.role || 'user';
    this.avatarUrl = data.avatar_url;
    this.bio = data.bio;
    this.isActive = data.is_active ?? true;
    this.emailVerified = data.email_verified ?? false;
    this.createdAt = data.created_at;
    this.updatedAt = data.updated_at;
    this.lastLogin = data.last_login;
  }

  // --- Validation ---
  validateEmail() {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(this.email);
  }

  validateUsername() {
    return this.username && this.username.length >= 3 && this.username.length <= 50;
  }

  // --- Business logic ---
  isAdmin() {
    return this.role === 'admin';
  }

  isEditor() {
    return this.role === 'editor' || this.role === 'admin';
  }

  canEditArticle(article) {
    return this.isAdmin() || (this.isEditor() && article.authorId === this.id);
  }

  // --- Serialization ---
  toJSON() {
    return {
      id: this.id,
      username: this.username,
      email: this.email,
      fullName: this.fullName,
      role: this.role,
      avatarUrl: this.avatarUrl,
      bio: this.bio,
      isActive: this.isActive,
      emailVerified: this.emailVerified,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      lastLogin: this.lastLogin,
    };
  }

  toPublicJSON() {
    return {
      id: this.id,
      username: this.username,
      fullName: this.fullName,
      avatarUrl: this.avatarUrl,
      bio: this.bio,
    };
  }

  // --- Persistence methods (instance) ---
  async save() {
    if (this.id) {
      // Update
      const [result] = await pool.execute(
        `UPDATE users 
         SET username=?, email=?, password_hash=?, full_name=?, role=?, avatar_url=?, bio=?, 
             is_active=?, email_verified=?, last_login=?, updated_at=NOW()
         WHERE id=?`,
        [
          this.username, this.email, this.passwordHash, this.fullName, this.role,
          this.avatarUrl, this.bio, this.isActive, this.emailVerified, this.lastLogin, this.id
        ]
      );
      return result.affectedRows > 0 ? this : null;
    } else {
      // Insert
      const [result] = await pool.execute(
        `INSERT INTO users 
         (username, email, password_hash, full_name, role, avatar_url, bio, 
          is_active, email_verified, created_at, updated_at, last_login)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW(), ?)`,
        [
          this.username, this.email, this.passwordHash, this.fullName, this.role,
          this.avatarUrl, this.bio, this.isActive, this.emailVerified, this.lastLogin
        ]
      );
      this.id = result.insertId;
      return this;
    }
  }

  async delete() {
    if (!this.id) throw new Error("User must have an id to be deleted");
    const [result] = await pool.execute(`DELETE FROM users WHERE id=?`, [this.id]);
    return result.affectedRows > 0;
  }

  // --- Static methods ---
  static async findById(id) {
    const [rows] = await pool.execute(`SELECT * FROM users WHERE id=?`, [id]);
    if (rows.length === 0) return null;
    return new User(rows[0]);
  }

  static async findByEmail(email) {
    const [rows] = await pool.execute(`SELECT * FROM users WHERE email=?`, [email]);
    if (rows.length === 0) return null;
    return new User(rows[0]);
  }

  static async findAll(filters = {}) {
    let sql = `SELECT * FROM users`;
    const values = [];
    const conditions = [];

    if (filters.isActive !== undefined) {
      conditions.push('is_active = ?');
      values.push(filters.isActive);
    }
    if (filters.role) {
      conditions.push('role = ?');
      values.push(filters.role);
    }

    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }

    sql += ' ORDER BY created_at DESC';

    const [rows] = await pool.execute(sql, values);
    return rows.map(row => new User(row));
  }
}

module.exports = User;
