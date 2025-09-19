require('dotenv').config();
const mysql = require('mysql2/promise');

class Database {
  constructor() {
    this.config = {
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      multipleStatements: true
    };
    this.dbName = process.env.DB_NAME || 'news_website';
  }

  async connect() {
    this.connection = await mysql.createConnection(this.config);
  }

  async createDatabase() {
    await this.connection.query(`CREATE DATABASE IF NOT EXISTS \`${this.dbName}\`;`);
    console.log(`✅ Database '${this.dbName}' ensured.`);
    await this.connection.query(`USE \`${this.dbName}\`;`);
  }

  async createTables() {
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

    await this.connection.query(schema);
    console.log('✅ All tables created successfully.');
  }

  async close() {
    await this.connection.end();
  }

  async init() {
    try {
      await this.connect();
      await this.createDatabase();
      await this.createTables();
    } catch (err) {
      console.error('❌ Error creating database/tables:', err);
    } finally {
      await this.close();
    }
  }
}

// Chạy script
new Database().init();
