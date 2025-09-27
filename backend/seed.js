const db = require('./utils/db');
const bcrypt = require('bcrypt');

const seedDatabase = async () => {
    try {
        await db.init();
        console.log('🌱 Bắt đầu tạo dữ liệu thực tế cho web tin tức AI (Cấu trúc Category mới)...');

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
        // ID 1: 'admin', ID 2: 'reader1'
        await db.query(
            `INSERT INTO users (username, email, password, full_name, role) VALUES 
            ('admin', 'admin@ai-news.com', ?, 'Admin AI', 'admin'),
            ('reader1', 'reader1@ai-news.com', ?, 'AI Reader', 'reader');`,
            [hashedPassword, hashedPassword]
        );
        console.log('✅ 2 users created.');

        // 2. Insert categories (ĐÃ CẬP NHẬT TÊN MỚI VÀ ID TƯƠNG ỨNG)
        // ID: 1: 'AI Research', 2: 'Machine Learning', 3: 'AI Application', 4: 'Ethics & Policy', 5: 'Society & Future of Work'
        await db.query(
            `INSERT INTO categories (name) VALUES 
            ('AI Research'), 
            ('Machine Learning'), 
            ('AI Application'),
            ('Ethics & Policy'),
            ('Society & Future of Work');`
        );
        console.log('✅ 5 categories created with new names.');

        // 3. Insert articles (5 bài viết thực tế)
        // Lưu ý: ID Bài viết là 1, 2, 3, 4, 5
        await db.query(
            `INSERT INTO articles (title, description, image_url, content, main_category_id, author_id, status) VALUES 
            
            -- BÀI VIẾT THỰC TẾ 1 (ID 1): FPT AI Factory
            -- Phù hợp nhất với 'Society & Future of Work' (ID 5)
            ('FPT ra mắt FPT AI Factory, hướng tới xây dựng Trí tuệ Nhân tạo Chủ quyền cho doanh nghiệp', 
            'FPT cùng NVIDIA giới thiệu FPT AI Factory, một nền tảng giúp doanh nghiệp tự chủ phát triển và triển khai ứng dụng AI an toàn, hướng đến Trí tuệ Nhân tạo Chủ quyền (Sovereign AI).', 
            'https://placehold.co/600x400/FF5722/FFFFFF?text=FPT+AI+Factory', 
            'Tại một sự kiện công nghệ gần đây, FPT cùng các đối tác lớn như NVIDIA đã thảo luận về xu hướng Trí tuệ Nhân tạo Chủ quyền (Sovereign AI). Sự kiện này, FPT đã giới thiệu nền tảng FPT AI Factory, một giải pháp được thiết kế để giúp doanh nghiệp tự chủ phát triển và triển khai ứng dụng AI một cách an toàn. Trong khuôn khổ sự kiện “Boosting Efficiency & Security in the Digital Transformation Era”, đại diện FPT và các đối tác công nghệ như NVIDIA, F5, và Tech Data APAC đã tập trung vào vấn đề an ninh dữ liệu và chủ quyền AI. Bà Nguyễn Thị Phương Anh, Giám đốc Vận hành FPT AI Factory, đã giới thiệu chi tiết về nền tảng này. Theo đại diện FPT, đây là một “nhà máy AI” sở hữu năng lực tính toán quy mô lớn, có khả năng xử lý hàng tỷ tỷ phép tính mỗi giây và tích hợp sẵn hệ sinh thái Generative AI. Nền tảng được thiết kế để giúp doanh nghiệp rút ngắn thời gian tạo ra một “nhân sự AI”, tối ưu hóa các mô hình ngôn ngữ lớn (LLM) hiện có. Mục tiêu của FPT AI Factory không chỉ dừng lại ở việc cung cấp hạ tầng mạnh mẽ. Giải pháp này còn bao gồm các công cụ linh hoạt và ứng dụng AI có sẵn, nhằm giúp doanh nghiệp tăng tốc đổi mới. Qua đó, FPT cam kết hỗ trợ các tổ chức cân bằng giữa việc triển khai công nghệ AI tiên tiến và việc đảm bảo các yếu tố về an toàn, bền vững và lợi thế cạnh tranh lâu dài.', 
            5, -- Society & Future of Work
            1, -- admin
            'published'),

            -- BÀI VIẾT THỰC TẾ 2 (ID 2): PTIT NVIDIA
            -- Phù hợp nhất với 'Machine Learning' (ID 2)
            ('Giảng viên PTIT trở thành Đại sứ của NVIDIA, mở ra cơ hội chứng chỉ quốc tế cho sinh viên PTIT', 
            'TS. Vũ Hoài Nam, giảng viên Khoa Trí tuệ nhân tạo PTIT, được công nhận là Đại sứ NVIDIA, mang lại cho sinh viên PTIT cơ hội học tập và nhận chứng chỉ quốc tế DLI có giá trị toàn cầu.', 
            'https://placehold.co/600x400/004D40/FFFFFF?text=PTIT+NVIDIA+Ambassador', 
            'Tiến sĩ Vũ Hoài Nam, giảng viên Khoa Trí tuệ nhân tạo Học viện Công nghệ Bưu chính Viễn thông (PTIT), đã chính thức được công nhận là Đại sứ của NVIDIA tại Việt Nam. Thành tựu này mang lại cho sinh viên PTIT cơ hội tiếp cận trực tiếp với hệ sinh thái AI hàng đầu và được cấp các chứng chỉ quốc tế có giá trị toàn cầu. Tập đoàn công nghệ NVIDIA vừa chính thức công nhận TS. Vũ Hoài Nam là Đại sứ của University Ambassador sau khi ông vượt qua kỳ sát hạch chuyên môn của hãng. Chương trình này là một sáng kiến toàn cầu của NVIDIA nhằm kết nối với các giảng viên và nhà nghiên cứu xuất sắc tại các trường đại học hàng đầu, tạo thành một cầu nối để đưa những công nghệ AI tiên tiến nhất vào môi trường học thuật. Với vai trò mới này, TS. Vũ Hoài Nam sẽ được cấp quyền truy cập toàn diện vào kho tài nguyên giáo dục và công nghệ của NVIDIA. Lợi ích lớn nhất và trực tiếp nhất cho sinh viên PTIT là cơ hội được học tập và nhận các chứng chỉ quốc tế của NVIDIA ngay tại trường. Các chứng chỉ này được công nhận rộng rãi trên toàn thế giới và là một lợi thế cạnh tranh rất lớn cho sinh viên khi tham gia vào thị trường lao động trong lĩnh vực AI, khoa học dữ liệu và học máy. Bên cạnh công tác giảng dạy, TS. Vũ Hoài Nam còn được biết đến là mentor cho nhiều dự án nghiên cứu của sinh viên tại Trung tâm Sáng tạo và Vườn ươm PTIT (PTIT IEC).', 
            2, -- Machine Learning
            2, -- reader1
            'published'),

            -- BÀI VIẾT THỰC TẾ 3 (ID 3): VNPT Cyber Immunity
            -- Phù hợp nhất với 'AI Application' (ID 3)
            ('VNPT Cyber Immunity chia sẻ phương pháp ứng dụng AI trong Reverse Engineering tại Security Bootcamp 2025', 
            'Các kỹ sư bảo mật VNPT Cyber Immunity trình bày cách ứng dụng AI trong Reverse Engineering (phân tích ngược) để tăng tốc và nâng cao độ chính xác trong kiểm thử bảo mật và phân tích mã độc.', 
            'https://placehold.co/600x400/8E24AA/FFFFFF?text=AI+Reverse+Engineering', 
            'Tại sự kiện Security Bootcamp 2025 đang diễn ra ở Huế, các kỹ sư bảo mật của VNPT Cyber Immunity đã trình bày một tham luận đáng chú ý, giới thiệu cách ứng dụng Trí tuệ nhân tạo để tạo ra bước đột phá trong lĩnh vực kiểm thử bảo mật và phân tích mã độc. Với chủ đề chung của sự kiện là Cyber Resilience, bài tham luận có tiêu đề “AI & Reverse Engineering: Đòn bẩy tối thượng cho chuyên gia Pentest Black Box” đã tập trung vào việc giải quyết một trong những thách thức lớn nhất của ngành bảo mật: quá trình phân tích ngược. Theo chia sẻ của các kỹ sư VNPT Cyber Immunity, phương pháp truyền thống yêu cầu các chuyên gia phải mất hàng giờ, thậm chí hàng ngày để phân tích thủ công từng dòng mã. Tuy nhiên, với sự trợ giúp của các mô hình AI hiện đại, quy trình này có thể được tăng tốc đáng kể. Bài trình bày đã chứng minh cách AI có thể tự động thực hiện các công việc phức tạp như giải thích chức năng của các đoạn code, nhận diện các hàm quan trọng, dự đoán cấu trúc dữ liệu và hỗ trợ phân tích firmware một cách hiệu quả.', 
            3, -- AI Application
            1, -- admin
            'published'),
            
            -- BÀI VIẾT THỰC TẾ 4 (ID 4): AI trong an ninh mạng 2025 (MỚI)
            -- Main Category ID: 3 (AI Application)
            ('AI trong an ninh mạng 2025: Thách thức hay Cơ hội?', 
            'Viettel Threat Intelligence báo cáo: AI đang được tội phạm mạng khai thác để tạo ra các cuộc tấn công lừa đảo, deepfake tinh vi, buộc các hệ thống phòng thủ phải tích hợp sâu công nghệ AI.', 
            'https://placehold.co/600x400/000000/FFFFFF?text=AI+Cyber+Security', 
            'Trí tuệ nhân tạo đang định hình lại cuộc chiến an ninh mạng theo hai hướng trái ngược: vừa là công cụ đắc lực cho tội phạm mạng tạo ra các cuộc tấn công tinh vi chưa từng có, vừa là chìa khóa cho các hệ thống phòng thủ thế hệ mới. Theo báo cáo tình hình nguy cơ An toàn thông tin 6 tháng đầu năm 2025 do Viettel Threat Intelligence công bố, Trí tuệ nhân tạo và công nghệ deepfake đã trở thành những yếu tố then chốt, thúc đẩy một làn sóng tấn công mạng mới. Báo cáo chỉ ra rằng, AI đang giúp tội phạm mạng tự động hóa và cá nhân hóa các chiến dịch lừa đảo ở quy mô chưa từng có. Đáng báo động hơn, công nghệ deepfake voice và video có khả năng giả mạo giọng nói và hình ảnh của các lãnh đạo doanh nghiệp để yêu cầu chuyển tiền hoặc tiết lộ thông tin nhạy cảm. Bên cạnh đó, AI còn được tận dụng để tạo ra polymorphic malware – loại mã độc có khả năng tự biến đổi, liên tục thay đổi mã nguồn để lẩn tránh các hệ thống phòng thủ. Trước bối cảnh này, các chuyên gia nhận định câu hỏi quan trọng đối với các doanh nghiệp không còn là “Liệu chúng ta có bị tấn công không?”, mà phải là “Chúng ta sẽ ứng dụng AI như thế nào để bảo vệ chính mình?”. Đây chính là lúc vai trò của các nhà cung cấp dịch vụ an ninh mạng chuyên nghiệp như Viettel Cyber Security đang tập trung nghiên cứu và tích hợp sâu AI vào các nền tảng phòng thủ thế hệ mới.', 
            3, -- AI Application
            1, -- admin
            'published'),

            -- BÀI VIẾT THỰC TẾ 5 (ID 5): VCS chia sẻ nghiên cứu (MỚI)
            -- Main Category ID: 1 (AI Research)
            ('Viettel Cyber Security chia sẻ nghiên cứu về APT và AI tại sự kiện Security Bootcamp 2025', 
            'Các chuyên gia VCS trình bày nghiên cứu mới nhất về chiến dịch tấn công của nhóm Lotus Blossom, APT Earth Baxia, sự cố rò rỉ dữ liệu, và ứng dụng AI Agent để nâng cao năng lực phòng thủ.', 
            'https://placehold.co/600x400/3F51B5/FFFFFF?text=VCS+Security+Bootcamp', 
            'Một đội ngũ chuyên gia hàng đầu từ Viettel Cyber Security sẽ trình bày những nghiên cứu mới nhất về các chiến dịch tấn công có chủ đích (APT), các vụ rò rỉ dữ liệu quy mô lớn và ứng dụng của AI trong an ninh mạng tại sự kiện Security Bootcamp 2025. Sự kiện năm nay, với chủ đề Cyber Resilience (Tái sinh), là diễn đàn uy tín quy tụ các chuyên gia hàng đầu. Các phiên trình bày năm nay hứa hẹn sẽ bao quát những lĩnh vực được quan tâm nhất. Trong đó, mảng phân tích các mối đe dọa tinh vi (APT) chiếm một vị trí quan trọng, với phần trình bày của chuyên gia Vũ Đức Hoàng về chiến dịch tấn công mới của nhóm Lotus Blossom. Tiếp nối mạch phân tích này, chuyên gia Nguyễn Đức Kiên sẽ trình bày chiến dịch gián điệp mạng của nhóm APT Earth Baxia. Bên cạnh đó, chuyên gia Bùi Tiến Giang chia sẻ về bài học từ một vụ việc rò rỉ 38 triệu bản ghi dữ liệu. Hướng tới tương lai, kỹ sư AI Nguyễn Thúy Hằng sẽ mang đến một cái nhìn mới mẻ qua chủ đề “From LLM to AI Agent”, khám phá cách nâng cao năng lực phòng thủ bằng các tác tử AI chủ động. Sự tham gia của Viettel Cyber Security với những chủ đề đa dạng và chuyên sâu được kỳ vọng sẽ đóng góp những kiến thức và kỹ năng giá trị cho cộng đồng ATTT.', 
            1, -- AI Research
            2, -- reader1
            'published');`
        );
        console.log('✅ 5 bài viết thực tế đã được tạo.');

        // 4. Link sub-topics (Liên kết cho ID 1, 2, 3, 4, và 5)
        await db.query(
            `INSERT INTO article_categories (article_id, category_id) VALUES
            -- Bài viết FPT (ID 1): Main ID 5, Sub ID 3
            (1, 3), -- Liên kết với 'AI Application' (ID 3)
            
            -- Bài viết PTIT (ID 2): Main ID 2, Sub ID 1
            (2, 1), -- Liên kết với 'AI Research' (ID 1)
            
            -- Bài viết VNPT (ID 3): Main ID 3, Sub ID 2
            (3, 2), -- Liên kết với 'Machine Learning' (ID 2)
            
            -- Bài viết AI Cyber Security (ID 4): Main ID 3, Sub ID 4 (MỚI)
            (4, 4), -- Liên kết với 'Ethics & Policy' (ID 4)
            
            -- Bài viết VCS APT/AI (ID 5): Main ID 1, Sub ID 3 (MỚI)
            (5, 3); -- Liên kết với 'AI Application' (ID 3)`
        );
        console.log('✅ Sub-topics linked for real articles.');

        // 5. Insert comments (Gán 4 comments mẫu vào 5 bài viết thực tế - Không thay đổi số lượng)
        await db.query(
            `INSERT INTO comments (article_id, user_id, content, status) VALUES
            (1, 2, 'Bài viết về AI Chủ quyền của FPT rất đáng quan tâm!', 'approved'),
            (2, 1, 'Cơ hội chứng chỉ NVIDIA cho sinh viên PTIT thật tuyệt vời.', 'approved'),
            (3, 2, 'Ứng dụng AI trong Reverse Engineering là xu hướng tất yếu của bảo mật.', 'pending'),
            (4, 1, 'Báo cáo của Viettel Threat Intelligence rất kịp thời, thách thức AI là có thật.', 'approved'), -- Comment cho Bài 4
            (5, 2, 'Rất mong chờ phần trình bày về LLM to AI Agent của VCS.', 'approved'); -- Comment cho Bài 5`
        );
        console.log('✅ 5 comments created (Updated count).');

        // 6. Insert subscriptions
        await db.query(
            `INSERT INTO subscriptions (email) VALUES
            ('ai_lover1@example.com'),
            ('ai_enthusiast2@example.com');`
        );
        console.log('✅ 2 subscriptions created.');

        console.log('🎉 Hoàn thành tạo dữ liệu thực tế AI (5 bài viết) với cấu trúc category mới.');
    } catch (err) {
        console.error('❌ Lỗi khi tạo dữ liệu mẫu:', err);
    }
};

seedDatabase();