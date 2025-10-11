const db = require("./utils/db");
const bcrypt = require("bcrypt");

const seedDatabase = async () => {
  try {
    await db.init();
    console.log(
      "Bắt đầu tạo dữ liệu thực tế cho web tin tức AI (Cấu trúc Category mới)..."
    );

    // Clear old data
    await db.query("SET FOREIGN_KEY_CHECKS = 0");
    await db.query("TRUNCATE TABLE subscriptions");
    await db.query("TRUNCATE TABLE article_categories");
    await db.query("TRUNCATE TABLE comments");
    await db.query("TRUNCATE TABLE articles");
    await db.query("TRUNCATE TABLE categories");
    await db.query("TRUNCATE TABLE users");
    await db.query("SET FOREIGN_KEY_CHECKS = 1");

    // Hash passwords
    const hashedPassword = await bcrypt.hash("password123", 10);

    // 1. Insert users
    // ID 1: 'admin', ID 2: 'reader1', ID 3: 'author1', ID 4: 'author2', ID 5: 'reader2'
    await db.query(
      `INSERT INTO users (username, email, password, full_name, role) VALUES 
        ('admin', 'admin@ai-news.com', ?, 'Admin AI', 'admin'),
        ('reader1', 'reader1@ai-news.com', ?, 'AI Reader One', 'reader'),
        ('author1', 'author1@ai-news.com', ?, 'AI Author One', 'author'), 
        ('author2', 'author2@ai-news.com', ?, 'AI Author Two', 'author'), 
        ('reader2', 'reader2@ai-news.com', ?, 'AI Reader Two', 'reader');`,
      [
        hashedPassword,
        hashedPassword,
        hashedPassword,
        hashedPassword,
        hashedPassword,
      ]
    );
    console.log("5 users created.");

    // 2. Insert categories (ĐÃ CẬP NHẬT CÓ CỘT DESCRIPTION)
    // ID: 1: 'AI Research', 2: 'Machine Learning', 3: 'AI Application', 4: 'Ethics & Policy', 5: 'Society & Future of Work'
    await db.query(
      `INSERT INTO categories (name, description) VALUES 
    ('Nghiên cứu AI', 'Nghiên cứu mới, công bố khoa học và đột phá lý thuyết trong lĩnh vực Trí tuệ Nhân tạo.'), 
    ('Học máy', 'Các thuật toán, mô hình học máy, Deep Learning, và khoa học dữ liệu.'), 
    ('Ứng dụng AI', 'Ứng dụng thực tế của AI trong các ngành công nghiệp như y tế, tài chính, và bảo mật.'),
    ('Đạo đức & Chính sách', 'Các vấn đề về đạo đức, luật pháp, quy định và chính sách quản lý AI trên toàn cầu.'),
    ('Xã hội & Tương lai việc làm', 'Tác động của AI đến thị trường lao động, xã hội, giáo dục và đời sống con người.');`
    );
    console.log("5 categories created with new names and descriptions.");

    // 3. Insert articles
    // Lưu ý: ID Bài viết là 1 đến 10
    await db.query(
      `INSERT INTO articles (title, description, image_url, content, main_category_id, author_id, status) VALUES 
    
    -- Bài viết ID 1: FPT AI Factory
    -- Society & Future of Work (5)
    ('FPT ra mắt FPT AI Factory, hướng tới xây dựng Trí tuệ Nhân tạo Chủ quyền cho doanh nghiệp', 
    'FPT cùng NVIDIA giới thiệu FPT AI Factory, một nền tảng giúp doanh nghiệp tự chủ phát triển và triển khai ứng dụng AI an toàn, hướng đến Trí tuệ Nhân tạo Chủ quyền (Sovereign AI).', 
    'https://devops.vn/uploads/images/2025/09/0199769b-353b-7341-8152-a0e4ba64b429.webp', 
    'Tại một sự kiện công nghệ gần đây, FPT cùng các đối tác lớn như NVIDIA đã thảo luận về xu hướng Trí tuệ Nhân tạo Chủ quyền (Sovereign AI). [NỘI DUNG DÀI]', 
    5, -- Society & Future of Work
    1, -- admin
    'published'),

    -- Bài viết ID 2: PTIT NVIDIA
    -- Machine Learning (2)
    ('Giảng viên PTIT trở thành Đại sứ của NVIDIA, mở ra cơ hội chứng chỉ quốc tế cho sinh viên PTIT', 
    'TS. Vũ Hoài Nam, giảng viên Khoa Trí tuệ nhân tạo PTIT, được công nhận là Đại sứ NVIDIA, mang lại cho sinh viên PTIT cơ hội học tập và nhận chứng chỉ quốc tế DLI có giá trị toàn cầu.', 
    'https://devops.vn/uploads/images/2025/09/6277c304-a500-4528-b361-35ad11dccb3a.webp', 
    'Tiến sĩ Vũ Hoài Nam, giảng viên Khoa Trí tuệ nhân tạo Học viện Công nghệ Bưu chính Viễn thông (PTIT), đã chính thức được công nhận là Đại sứ của NVIDIA tại Việt Nam. [NỘI DUNG DÀI]', 
    2, -- Machine Learning
    2, -- reader1
    'published'),

    -- Bài viết ID 3: VNPT Cyber Immunity
    -- AI Application (3)
    ('VNPT Cyber Immunity chia sẻ phương pháp ứng dụng AI trong Reverse Engineering tại Security Bootcamp 2025', 
    'Các kỹ sư bảo mật VNPT Cyber Immunity trình bày cách ứng dụng AI trong Reverse Engineering (phân tích ngược) để tăng tốc và nâng cao độ chính xác trong kiểm thử bảo mật và phân tích mã độc.', 
    'https://devops.vn/uploads/images/2025/09/01994380-f8cd-7ce4-b063-fda0484174ec.webp', 
    'Tại sự kiện Security Bootcamp 2025 đang diễn ra ở Huế, các kỹ sư bảo mật của VNPT Cyber Immunity đã trình bày một tham luận đáng chú ý, giới thiệu cách ứng dụng Trí tuệ nhân tạo để tạo ra bước đột phá. [NỘI DUNG DÀI]', 
    3, -- AI Application
    1, -- admin
    'published'),
    
    -- Bài viết ID 4: AI trong an ninh mạng 2025
    -- AI Application (3)
    ('AI trong an ninh mạng 2025: Thách thức hay Cơ hội?', 
    'Viettel Threat Intelligence báo cáo: AI đang được tội phạm mạng khai thác để tạo ra các cuộc tấn công lừa đảo, deepfake tinh vi, buộc các hệ thống phòng thủ phải tích hợp sâu công nghệ AI.', 
    'https://devops.vn/uploads/images/2025/09/01993e20-3083-753e-a1b5-6ab47586b6d0.webp', 
    'Trí tuệ nhân tạo đang định hình lại cuộc chiến an ninh mạng theo hai hướng trái ngược: vừa là công cụ đắc lực cho tội phạm mạng, vừa là chìa khóa cho các hệ thống phòng thủ thế hệ mới. [NỘI DUNG DÀI]', 
    3, -- AI Application
    1, -- admin
    'published'),

    -- Bài viết ID 5: VCS chia sẻ nghiên cứu
    -- AI Research (1)
    ('Viettel Cyber Security chia sẻ nghiên cứu về APT và AI tại sự kiện Security Bootcamp 2025', 
    'Các chuyên gia VCS trình bày nghiên cứu mới nhất về chiến dịch tấn công của nhóm Lotus Blossom, APT Earth Baxia, sự cố rò rỉ dữ liệu, và ứng dụng AI Agent để nâng cao năng lực phòng thủ.', 
    'https://devops.vn/uploads/images/2025/09/1ce29165-03b9-40c3-a747-340bbf898140.webp', 
    'Một đội ngũ chuyên gia hàng đầu từ Viettel Cyber Security sẽ trình bày những nghiên cứu mới nhất về các chiến dịch tấn công có chủ đích (APT) và ứng dụng của AI trong an ninh mạng tại sự kiện SBC 2025. [NỘI DUNG DÀI]', 
    1, -- AI Research
    2, -- reader1
    'published'),

    -- Bài viết ID 6: Perplexity Pro
    -- AI Application (3)
    ('Cách nhận Perplexity Pro miễn phí trị giá $200', 
    'Perplexity AI công bố chương trình hợp tác với PayPal/Venmo, tặng miễn phí 12 tháng gói Perplexity AI Pro (trị giá 200 USD) chỉ bằng cách liên kết tài khoản thanh toán.', 
    'https://devops.vn/uploads/images/2025/09/bb65209c-5001-4a4b-aa2c-7863356d51f0.webp', 
    'Perplexity Pro được đánh giá là một trong những công cụ AI tìm kiếm và tổng hợp thông tin tốt nhất hiện nay. Để nhận ưu đãi, người dùng cần liên kết tài khoản PayPal hoặc Venmo. [NỘI DUNG DÀI]', 
    3, -- AI Application
    2, -- reader1
    'published'),
    
    -- Bài viết ID 7: LinkedIn HDFS
    -- Machine Learning (2)
    ('LinkedIn đã vận hành 1 Exabyte dữ liệu trên HDFS như thế nào?', 
    'LinkedIn chia sẻ cách họ scale hệ thống HDFS (Hadoop Distributed File System) lên tới 1 Exabyte dữ liệu bằng cách replica NameNode và tinh chỉnh Java heap size để đạt hiệu suất cao.', 
    'https://devops.vn/uploads/images/2025/08/0198f0c2-01f0-73ef-89f3-ab61c9ca2e69.webp', 
    'Mạng xã hội nghề nghiệp lớn nhất hành tinh với hơn 800 triệu người dùng, LinkedIn phụ thuộc vào Hadoop/HDFS để lưu trữ. Đến 2021, họ chạm mốc lưu trữ 1 exabyte dữ liệu. [NỘI DUNG DÀI]', 
    2, -- Machine Learning
    1, -- admin
    'published'),

    -- Bài viết ID 8: Security BootCamp 2025
    -- Ethics & Policy (4)
    ('Security BootCamp 2025: Chủ đề Resilience - Tái sinh', 
    'Security Bootcamp (SBC) 2025 tại Huế với chủ đề “Cyber Resilience” tập trung vào khả năng phục hồi của hệ thống trước các sự cố an ninh mạng trong bối cảnh thế giới TUNA.', 
    'https://devops.vn/uploads/images/2025/08/ed65307c-47ad-41d1-bef5-025a380e5724.webp', 
    'Cyber Resilience – khả năng phục hồi của hệ thống trước các sự cố an ninh mạng – đang trở thành một chiến lược trọng yếu. SBC 2025 lần thứ 11 sẽ là nơi quy tụ các chuyên gia hàng đầu. [NỘI DUNG DÀI]', 
    4, -- Ethics & Policy
    2, -- reader1
    'published'),

    -- Bài viết ID 9: Olympic AI Việt Nam
    -- AI Research (1)
    ('Đội tuyển Việt Nam giành 3 Huy chương Vàng tại Olympic AI Quốc tế 2025, lọt vào Top 4', 
    'Với 3 HCV, 1 HCB, 3 HCĐ, đội tuyển Việt Nam lọt Top 4 tại Olympic Trí tuệ nhân tạo Quốc tế (IOAI 2025), khẳng định vị thế tài năng trẻ AI Việt Nam.', 
    'https://devops.vn/uploads/images/2025/08/8fa69d96-07e5-4011-a48a-eae513050bc9.webp', 
    'Đội tuyển quốc gia Việt Nam đã có màn ra mắt đầy ấn tượng và thành công rực rỡ tại IOAI 2025. Thành tích này là nhờ sự chuẩn bị kỹ lưỡng trên hạ tầng FPT AI Factory. [NỘI DUNG DÀI]', 
    1, -- AI Research
    1, -- admin
    'published'),

    -- Bài viết ID 10: Meta đầu tư Gigawatt
    -- Society & Future of Work (5)
    ('Meta tuyên bố đầu tư hàng trăm tỷ USD vào AI, xây dựng siêu data center quy mô Gigawatt', 
    'CEO Mark Zuckerberg công bố kế hoạch đầu tư khổng lồ của Meta vào AI, xây dựng các AI cluster quy mô gigawatt để theo đuổi mục tiêu Trí tuệ tổng quát (AGI).', 
    'https://devops.vn/uploads/images/2025/08/1ce29165-03b9-40c3-a747-340bbf898140.webp', 
    'Mark Zuckerberg vừa đưa ra một tuyên bố chấn động ngành công nghệ, khẳng định Meta sẽ chi hàng trăm tỷ USD. Dự án đầu tiên mang tên mã Prometheus, là AI cluster quy mô gigawatt đầu tiên. [NỘI DUNG DÀI]', 
    5, -- Society & Future of Work
    2, -- reader1
    'published');`
    );
    console.log("10 bài viết thực tế đã được tạo.");

    // 4. Link sub-topics (Liên kết cho ID 1 đến 10)
    await db.query(
      `INSERT INTO article_categories (article_id, category_id) VALUES
    -- Bài viết FPT (ID 1): Main ID 5, Sub ID 3
    (1, 3), -- Liên kết với 'AI Application' (3)
    
    -- Bài viết PTIT (ID 2): Main ID 2, Sub ID 1
    (2, 1), -- Liên kết với 'AI Research' (1)
    
    -- Bài viết VNPT (ID 3): Main ID 3, Sub ID 2
    (3, 2), -- Liên kết với 'Machine Learning' (2)
    
    -- Bài viết AI Cyber Security (ID 4): Main ID 3, Sub ID 4
    (4, 4), -- Liên kết với 'Ethics & Policy' (4)
    
    -- Bài viết VCS APT/AI (ID 5): Main ID 1, Sub ID 3
    (5, 3), -- Liên kết với 'AI Application' (3)

    -- Bài viết Perplexity (ID 6): Main ID 3, Sub ID 5
    (6, 5), -- Liên kết với 'Society & Future of Work' (5)

    -- Bài viết LinkedIn (ID 7): Main ID 2, Sub ID 1
    (7, 1), -- Liên kết với 'AI Research' (1)

    -- Bài viết SBC 2025 (ID 8): Main ID 4, Sub ID 3
    (8, 3), -- Liên kết với 'AI Application' (3)

    -- Bài viết IOAI 2025 (ID 9): Main ID 1, Sub ID 2
    (9, 2), -- Liên kết với 'Machine Learning' (2)

    -- Bài viết Meta (ID 10): Main ID 5, Sub ID 1
    (10, 1); -- Liên kết với 'AI Research' (1)`
    );
    console.log("Sub-topics linked for 10 real articles.");

    // 5. Insert comments
    await db.query(
      `INSERT INTO comments (article_id, user_id, content, status) VALUES
    (6, 2, 'Bài viết về AI Chủ quyền của FPT rất đáng quan tâm!', 'approved'), -- Bài 1
    (7, 1, 'Cơ hội chứng chỉ NVIDIA cho sinh viên PTIT thật tuyệt vời.', 'approved'), -- Bài 2
    (8, 2, 'Ứng dụng AI trong Reverse Engineering là xu hướng tất yếu của bảo mật.', 'pending'), -- Bài 3
    (9, 1, 'Báo cáo của Viettel Threat Intelligence rất kịp thời, thách thức AI là có thật.', 'approved'), -- Bài 4
    (9, 2, 'Rất mong chờ phần trình bày về LLM to AI Agent của VCS.', 'approved'), -- Bài 5
    
    -- Comments mới cho Bài 6 - 10
    (6, 1, 'Vừa claim Perplexity Pro thành công, cảm ơn bài viết đã chia sẻ!', 'approved'), -- Bài 6
    (7, 2, 'Scale lên 1 Exabyte mà latency vẫn dưới 10ms, kỹ thuật NameNode của LinkedIn thật đáng nể.', 'approved'), -- Bài 7
    (8, 1, 'Chủ đề Cyber Resilience rất cần thiết trong bối cảnh TUNA hiện nay.', 'approved'), -- Bài 8
    (9, 2, '3 HCV là một thành tích lịch sử của đội tuyển AI Việt Nam, rất tự hào!', 'approved'), -- Bài 9
    (10, 1, 'Quy mô Gigawatt cho data center AI là một bước đi điên rồ nhưng cần thiết của Meta.', 'approved');`
    );
    console.log("10 comments created and linked.");

    // 6. Insert subscriptions
    await db.query(
      `INSERT INTO subscriptions (email) VALUES
            ('ai_lover1@example.com'),
            ('ai_enthusiast2@example.com');`
    );
    console.log("2 subscriptions created.");

    console.log(
      "Hoàn thành tạo dữ liệu thực tế AI (5 bài viết) với cấu trúc category mới."
    );
  } catch (err) {
    console.error("Lỗi khi tạo dữ liệu mẫu:", err);
  }
};

seedDatabase();
