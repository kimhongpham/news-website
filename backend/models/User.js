// models/User.js

const db = require('../utils/db');
const bcrypt = require("bcrypt");

class User {
  constructor(data) {
    this.id = data.id || null;
    this.username = data.username;
    this.email = data.email;
    this.passwordHash = data.password_hash; // mapping đúng tên cột trong DB
    this.fullName = data.full_name || null;
    this.role = data.role || "reader";
    this.createdAt = data.created_at || null;
  }

  // --- Phương thức nghiệp vụ ---
  isAdmin() {
    return this.role === "admin";
  }

  async comparePassword(password) {
    if (!this.passwordHash) return false;
    return await bcrypt.compare(password, this.passwordHash);
  }

  // --- Phương thức tương tác database ---
  async save() {
    if (this.password) {
      this.passwordHash = await bcrypt.hash(this.password, 10);
      delete this.password;
    }

    if (this.id) {
      // ✅ sửa password -> password_hash
      const sql = `
                UPDATE users 
                SET username=?, email=?, password_hash=?, full_name=?, role=? 
                WHERE id=?
            `;
      await db.query(sql, [
        this.username,
        this.email,
        this.passwordHash,
        this.fullName,
        this.role,
        this.id,
      ]);
    } else {
      // ✅ sửa password -> password_hash
      const sql = `
                INSERT INTO users (username, email, password_hash, full_name, role) 
                VALUES (?, ?, ?, ?, ?)
            `;
      const [result] = await db.query(sql, [
        this.username,
        this.email,
        this.passwordHash,
        this.fullName,
        this.role,
      ]);
      this.id = result.insertId;
    }
    return this;
  }

  async delete() {
    if (!this.id) {
      throw new Error("Người dùng phải có ID để xóa.");
    }
    const sql = `DELETE FROM users WHERE id=?`;
    const [result] = await db.query(sql, [this.id]);
    return result.affectedRows > 0;
  }

  static async findById(id) {
    const sql = `SELECT * FROM users WHERE id=?`;
    const [rows] = await db.query(sql, [id]);
    if (rows.length === 0) return null;
    return new User(rows[0]);
  }

  static async findByUsername(username) {
    const sql = `SELECT * FROM users WHERE username=?`;
    const [rows] = await db.query(sql, [username]);
    if (rows.length === 0) return null;
    return new User(rows[0]);
  }

  static async findAll() {
    const sql = `SELECT * FROM users ORDER BY created_at DESC`;
    const [rows] = await db.query(sql);
    // Lưu ý: không trả về password hash
    return rows.map((row) => {
      const user = new User(row);
      delete user.passwordHash;
      return user;
    });
  }
}

module.exports = User;
