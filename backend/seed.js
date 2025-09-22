const db = require('./utils/db');
const bcrypt = require('bcrypt');

const seedDatabase = async () => {
    try {
        await db.init();
        console.log('🌱 Bắt đầu tạo dữ liệu mẫu cho web tin tức AI...');

        // Clear old data
        await db.query('SET FOREIGN_KEY_CHECKS = 0');
        await db.query('TRUNCATE TABLE subscriptions');
        await db.query('TRUNCATE TABLE article_categories');
        await db.query('TRUNCATE TABLE comments');
        await db.query('TRUNCATE TABLE articles');
        await db.query('TRUNCATE TABLE categories');
        await db.query('TRUNCATE TABLE users');
        await db.query('SET FOREIGN_KEY_CHECKS = 1');

        // Hash passwords
        const hashedPassword = await bcrypt.hash('password123', 10);

        // 1. Insert users
        await db.query(
            `INSERT INTO users (username, email, password, full_name, role) VALUES 
            ('admin', 'admin@ai-news.com', ?, 'Admin AI', 'admin'),
            ('reader1', 'reader1@ai-news.com', ?, 'AI Reader', 'reader');`,
            [hashedPassword, hashedPassword]
        );
        console.log('✅ 2 users created.');

        // 2. Insert categories
        await db.query(
            `INSERT INTO categories (name) VALUES 
            ('AI cơ bản'), 
            ('Ứng dụng AI'), 
            ('Machine Learning'),
            ('Deep Learning'),
            ('Xu hướng AI');`
        );
        console.log('✅ 5 categories created.');

        // 3. Insert articles
        await db.query(
            `INSERT INTO articles (title, description, image_url, content, main_category_id, author_id, status) VALUES 
            ('Giới thiệu Trí tuệ Nhân tạo', 'AI là gì và tại sao nó quan trọng trong kỷ nguyên số...', 'https://placehold.co/600x400/2962FF/FFFFFF?text=AI+Co+Ban', 'Nội dung chi tiết về khái niệm AI...', 1, 1, 'published'),
            ('AI trong Y tế', 'Ứng dụng AI trong chẩn đoán và điều trị bệnh...', 'https://placehold.co/600x400/00C853/FFFFFF?text=Ung+dung+AI', 'AI đang hỗ trợ bác sĩ trong nhiều ca phẫu thuật...', 2, 1, 'published'),
            ('Thuật toán Học máy', 'Các thuật toán Machine Learning phổ biến nhất...', 'https://placehold.co/600x400/FFAB00/FFFFFF?text=Machine+Learning', 'Nội dung giải thích về ML, supervised và unsupervised...', 3, 2, 'published'),
            ('Mạng Nơ-ron Sâu', 'Deep Learning và cách nó thay đổi nhận diện hình ảnh...', 'https://placehold.co/600x400/9C27B0/FFFFFF?text=Deep+Learning', 'Chi tiết về CNN, RNN và Transformer...', 4, 2, 'published'),
            ('Xu hướng AI 2025', 'Tương lai của AI: GenAI, AGI và tự động hóa...', 'https://placehold.co/600x400/E53935/FFFFFF?text=Xu+huong+AI', 'Phân tích các xu hướng AI nổi bật năm 2025...', 5, 1, 'published');`
        );
        console.log('✅ 5 AI articles created.');

        // 4. Link sub-topics
        await db.query(
            `INSERT INTO article_categories (article_id, category_id) VALUES
            (1, 3),
            (2, 4),
            (3, 5),
            (4, 2);`
        );
        console.log('✅ Sub-topics linked for AI articles.');

        // 5. Insert comments
        await db.query(
            `INSERT INTO comments (article_id, user_id, content, status) VALUES
            (1, 2, 'Bài viết AI rất dễ hiểu!', 'approved'),
            (2, 1, 'Ứng dụng AI trong y tế thật tuyệt vời.', 'approved'),
            (3, 2, 'Machine Learning cần thêm ví dụ minh họa.', 'pending'),
            (5, 1, 'Xu hướng GenAI là điều tôi quan tâm.', 'approved');`
        );
        console.log('✅ 4 comments created.');

        // 6. Insert subscriptions
        await db.query(
            `INSERT INTO subscriptions (email) VALUES
            ('ai_lover1@example.com'),
            ('ai_enthusiast2@example.com');`
        );
        console.log('✅ 2 subscriptions created.');

        console.log('🎉 Hoàn thành tạo dữ liệu mẫu AI.');
    } catch (err) {
        console.error('❌ Lỗi khi tạo dữ liệu mẫu:', err);
    }
};

seedDatabase();
