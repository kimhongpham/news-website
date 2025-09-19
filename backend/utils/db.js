// utils/db.js

require('dotenv').config();
const mysql = require('mysql2/promise');

class Database {
    constructor() {
        this.config = {
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS || '',
            multipleStatements: true,
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        };
        this.dbName = process.env.DB_NAME || 'news_website';
        this.pool = null; // Sử dụng pool để quản lý kết nối
    }

    async createDatabase() {
        const tempConnection = await mysql.createConnection(this.config);
        try {
            await tempConnection.query(`CREATE DATABASE IF NOT EXISTS \`${this.dbName}\`;`);
            console.log(`✅ Database '${this.dbName}' ensured.`);
        } finally {
            await tempConnection.end();
        }
    }

    async createTables() {
        // Tái sử dụng kết nối pool để tạo bảng
        const connection = await this.pool.getConnection();
        try {
            await connection.query(`USE \`${this.dbName}\`;`);
            const schema = `
                -- Bảng users
                CREATE TABLE IF NOT EXISTS users (
                  id INT PRIMARY KEY AUTO_INCREMENT,
                  username VARCHAR(50) UNIQUE NOT NULL,
                  email VARCHAR(100) UNIQUE NOT NULL,
                  password VARCHAR(255) NOT NULL,
                  full_name VARCHAR(100),
                  role ENUM('reader', 'admin') DEFAULT 'reader',
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
                
                -- Bảng categories
                CREATE TABLE IF NOT EXISTS categories (
                  id INT PRIMARY KEY AUTO_INCREMENT,
                  name VARCHAR(100) NOT NULL
                );
                
                -- Bảng articles
                CREATE TABLE IF NOT EXISTS articles (
                  id INT PRIMARY KEY AUTO_INCREMENT,
                  title VARCHAR(200) NOT NULL,
                  content TEXT NOT NULL,
                  category_id INT,
                  author_id INT,
                  status ENUM('draft','pending','published') DEFAULT 'draft',
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  FOREIGN KEY (category_id) REFERENCES categories(id),
                  FOREIGN KEY (author_id) REFERENCES users(id)
                );
                
                -- Bảng comments
                CREATE TABLE IF NOT EXISTS comments (
                  id INT PRIMARY KEY AUTO_INCREMENT,
                  article_id INT NOT NULL,
                  user_id INT,
                  content TEXT NOT NULL,
                  status ENUM('pending','approved') DEFAULT 'pending',
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                  FOREIGN KEY (article_id) REFERENCES articles(id),
                  FOREIGN KEY (user_id) REFERENCES users(id)
                );
                
                -- Bảng subscriptions
                CREATE TABLE IF NOT EXISTS subscriptions (
                  id INT PRIMARY KEY AUTO_INCREMENT,
                  email VARCHAR(100) UNIQUE NOT NULL,
                  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                );
            `;
            await connection.query(schema);
            console.log('✅ All tables created successfully.');
        } finally {
            connection.release(); // Luôn giải phóng kết nối
        }
    }

    // Phương thức để lấy một kết nối từ pool
    async getConnection() {
        if (!this.pool) {
            throw new Error("Connection pool is not initialized. Please call 'init()' first.");
        }
        return this.pool.getConnection();
    }
    
    // Phương thức tiện ích để thực hiện truy vấn
    async query(sql, params) {
        if (!this.pool) {
            throw new Error("Connection pool is not initialized. Please call 'init()' first.");
        }
        return this.pool.execute(sql, params);
    }

    async init() {
        try {
            // Bước 1: Tạo database nếu chưa tồn tại
            await this.createDatabase();
            
            // Bước 2: Tạo pool sau khi database đã được đảm bảo
            this.config.database = this.dbName; // Thêm tên database vào config
            this.pool = mysql.createPool(this.config);

            // Bước 3: Tạo các bảng
            await this.createTables();

            console.log('✅ Database and tables are ready.');
        } catch (err) {
            console.error('❌ Lỗi khi khởi tạo database/tables:', err);
            // Có thể chọn thoát ứng dụng nếu không thể kết nối DB
            throw err;
        }
    }
}

const db = new Database();
module.exports = db;