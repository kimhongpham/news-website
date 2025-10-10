const BaseModel = require("./BaseModel");
const db = require("../utils/db");
const bcrypt = require("bcrypt");
const {
  validateUsername,
  validateEmail,
  validatePassword,
} = require("../utils/validator");

const SALT_ROUNDS = 10;

class User extends BaseModel {
  static tableName = "users";

  constructor(data = {}) {
    super(data.id);
    this.username = data.username;
    this.email = data.email;
    this.password = data.password; // hashed password
    this.fullName = data.full_name || data.fullName;
    this.role = data.role || "reader";
    this.createdAt = data.created_at;
    this.rawPassword = data.raw_password || null;
  }

  validate() {
    if (!validateUsername(this.username))
      throw new Error("Tên đăng nhập không hợp lệ (3-20 ký tự, chỉ chữ/số/_).");
    if (!validateEmail(this.email)) throw new Error("Email không hợp lệ.");
    if (
      !this.password &&
      this.rawPassword &&
      !validatePassword(this.rawPassword)
    )
      throw new Error("Mật khẩu không hợp lệ (ít nhất 6 ký tự).");
    if (!this.fullName || this.fullName.length < 3)
      throw new Error("Tên đầy đủ phải có ít nhất 3 ký tự.");
  }

  async save() {
    this.validate();

    const existingUsername = await User.findByUsername(this.username);
    if (existingUsername && existingUsername.id !== this.id)
      throw new Error("Tên đăng nhập đã tồn tại.");

    const existingEmail = await User.findByEmail(this.email);
    if (existingEmail && existingEmail.id !== this.id)
      throw new Error("Email đã tồn tại.");

    if (this.rawPassword) {
      this.password = await bcrypt.hash(this.rawPassword, SALT_ROUNDS);
      this.rawPassword = null;
    }
    else if (!this.password && !this.id) {
      const placeholder = "GOOGLE_OAUTH_USER_" + Date.now();
      this.password = await bcrypt.hash(placeholder, SALT_ROUNDS);
    }

    if (this.id) {
      const sql = `UPDATE users SET username=?, email=?, password=?, full_name=?, role=? WHERE id=?`;
      await db.query(sql, [
        this.username,
        this.email,
        this.password,
        this.fullName,
        this.role,
        this.id,
      ]);
    } else {
      // Cập nhật câu lệnh INSERT để chấp nhận `password` là NULL (cho Google user)
      const sql = `INSERT INTO users (username, email, password, full_name, role, created_at) VALUES (?, ?, ?, ?, ?, NOW())`;
      const [result] = await db.query(sql, [
        this.username,
        this.email,
        this.password,
        this.fullName,
        this.role,
      ]);
      this.id = result.insertId;
    }

    return this;
  }

  async comparePassword(candidatePassword) {
    if (!this.password) return false;
    return bcrypt.compare(candidatePassword, this.password);
  }

  static async findByUsername(username) {
    const [rows] = await db.query(`SELECT * FROM users WHERE username=?`, [
      username,
    ]);
    if (rows.length === 0) return null;
    return new User(rows[0]);
  }

  static async findByEmail(email) {
    const [rows] = await db.query(`SELECT * FROM users WHERE email=?`, [email]);
    if (rows.length === 0) return null;
    return new User(rows[0]);
  }
}

module.exports = User;
