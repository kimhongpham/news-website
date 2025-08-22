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
      CREATE TABLE IF NOT EXISTS users (
        id INT PRIMARY KEY AUTO_INCREMENT,
        username VARCHAR(50) UNIQUE NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        full_name VARCHAR(100) NOT NULL,
        role ENUM('reader','editor','admin') DEFAULT 'reader',
        avatar_url VARCHAR(255),
        bio TEXT,
        is_active BOOLEAN DEFAULT TRUE,
        email_verified BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        last_login TIMESTAMP NULL
      );

      CREATE TABLE IF NOT EXISTS categories (
        id INT PRIMARY KEY AUTO_INCREMENT,
        name VARCHAR(100) NOT NULL,
        slug VARCHAR(100) UNIQUE NOT NULL,
        description TEXT,
        parent_id INT,
        display_order INT DEFAULT 0,
        is_active BOOLEAN DEFAULT TRUE,
        meta_title VARCHAR(150),
        meta_description VARCHAR(300),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (parent_id) REFERENCES categories(id) ON DELETE SET NULL
      );

      CREATE TABLE IF NOT EXISTS articles (
        id INT PRIMARY KEY AUTO_INCREMENT,
        title VARCHAR(200) NOT NULL,
        slug VARCHAR(200) UNIQUE NOT NULL,
        excerpt TEXT,
        content LONGTEXT NOT NULL,
        featured_image VARCHAR(255),
        category_id INT NOT NULL,
        author_id INT NOT NULL,
        status ENUM('draft','pending','published','archived') DEFAULT 'draft',
        is_featured BOOLEAN DEFAULT FALSE,
        view_count INT DEFAULT 0,
        comment_count INT DEFAULT 0,
        meta_title VARCHAR(150),
        meta_description VARCHAR(300),
        meta_keywords VARCHAR(500),
        published_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE RESTRICT,
        FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE RESTRICT
      );

      CREATE TABLE IF NOT EXISTS comments (
        id INT PRIMARY KEY AUTO_INCREMENT,
        article_id INT NOT NULL,
        user_id INT,
        parent_id INT,
        author_name VARCHAR(100) NOT NULL,
        author_email VARCHAR(100) NOT NULL,
        content TEXT NOT NULL,
        status ENUM('pending','approved','rejected','spam') DEFAULT 'pending',
        ip_address VARCHAR(45),
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        FOREIGN KEY (parent_id) REFERENCES comments(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS subscriptions (
        id INT PRIMARY KEY AUTO_INCREMENT,
        email VARCHAR(100) UNIQUE NOT NULL,
        full_name VARCHAR(100),
        status ENUM('active','inactive','unsubscribed') DEFAULT 'active',
        subscription_type ENUM('all','weekly','daily') DEFAULT 'weekly',
        verification_token VARCHAR(255),
        verified_at TIMESTAMP NULL,
        last_sent_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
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

// Chạy
new Database().init();
