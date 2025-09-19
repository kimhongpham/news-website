// seed.js

require("dotenv").config();
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt"); // Cần cài đặt: npm install bcrypt

async function seed() {
    const config = {
        host: process.env.DB_HOST || "localhost",
        user: process.env.DB_USER || "root",
        password: process.env.DB_PASS || "",
        database: process.env.DB_NAME || "news_website",
        multipleStatements: true,
    };

    let connection;
    try {
        connection = await mysql.createConnection(config);
        
        console.log("🗑️ Xóa dữ liệu cũ...");
        await connection.execute("SET FOREIGN_KEY_CHECKS = 0");
        await connection.execute("TRUNCATE TABLE comments");
        await connection.execute("TRUNCATE TABLE articles");
        await connection.execute("TRUNCATE TABLE categories");
        await connection.execute("TRUNCATE TABLE users");
        await connection.execute("TRUNCATE TABLE subscriptions");
        await connection.execute("SET FOREIGN_KEY_CHECKS = 1");

        const hashedPassword = await bcrypt.hash("password123", 10);

        console.log("👤 Thêm users...");
        const [resultUser1] = await connection.execute(
            "INSERT INTO users (username, email, password, full_name, role) VALUES (?,?,?,?,?)",
            ["admin", "admin@example.com", hashedPassword, "Admin User", "admin"]
        );
        const [resultUser2] = await connection.execute(
            "INSERT INTO users (username, email, password, full_name, role) VALUES (?,?,?,?,?)",
            ["hong123", "hong@example.com", hashedPassword, "Phạm Thị Kim Hồng", "reader"]
        );
        const adminId = resultUser1.insertId;
        const readerId = resultUser2.insertId;

        console.log("📂 Thêm categories...");
        const [resultCat1] = await connection.execute(
            "INSERT INTO categories (name) VALUES (?)",
            ["Thể thao"]
        );
        const [resultCat2] = await connection.execute(
            "INSERT INTO categories (name) VALUES (?)",
            ["Kinh tế"]
        );
        const [resultCat3] = await connection.execute(
            "INSERT INTO categories (name) VALUES (?)",
            ["Công nghệ"]
        );
        const cat1Id = resultCat1.insertId;
        const cat2Id = resultCat2.insertId;
        const cat3Id = resultCat3.insertId;
        
        console.log("📰 Thêm articles...");
        const articlesData = [
            ["Việt Nam thắng đậm", "Nội dung bài viết bóng đá...", cat1Id, adminId, "published"],
            ["Startup Việt gọi vốn", "Chi tiết gọi vốn...", cat2Id, adminId, "published"],
            ["AI bùng nổ", "Nội dung về trí tuệ nhân tạo...", cat3Id, readerId, "published"],
            ["Ra mắt iPhone mới", "Thông tin sản phẩm Apple...", cat3Id, readerId, "published"]
        ];

        // Sửa lỗi cú pháp chèn nhiều dòng
        const articleQuery = "INSERT INTO articles (title, content, category_id, author_id, status) VALUES ?";
        await connection.query(articleQuery, [articlesData]);

        console.log("✅ Seed dữ liệu thành công!");
    } catch (err) {
        console.error("❌ Lỗi seed:", err);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

seed();