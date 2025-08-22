require('dotenv').config();  
const mysql = require('mysql2/promise');

class Database {
  constructor() {
    this.pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      database: process.env.DB_NAME || 'news_website',
      waitForConnections: true,
      connectionLimit: 10,
      namedPlaceholders: true
    });
  }

  async query(sql, params = {}) {
    try {
      const [rows] = await this.pool.execute(sql, params);
      return rows;
    } catch (error) {
      console.error('Database query error:', error);
      throw error;
    }
  }

  async close() {
    try {
      await this.pool.end();
    } catch (error) {
      console.error('Error closing database connection:', error);
    }
  }
}

module.exports = new Database();
