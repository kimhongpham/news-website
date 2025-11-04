CREATE DATABASE IF NOT EXISTS news_website;
USE news_website;

-- Bảng users
CREATE TABLE IF NOT EXISTS users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255),
  full_name VARCHAR(100),
  role ENUM('reader','author','admin') DEFAULT 'reader',
  provider ENUM('local','google') DEFAULT 'local',
  followed_categories JSON DEFAULT (JSON_ARRAY()),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bảng categories
CREATE TABLE IF NOT EXISTS categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  description VARCHAR(500)
);

-- Bảng articles
CREATE TABLE IF NOT EXISTS articles (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(200) NOT NULL,
  description VARCHAR(500) NOT NULL,
  image_url VARCHAR(255),
  content TEXT NOT NULL,
  main_category_id INT,
  author_id INT,
  status ENUM('draft','pending','published') DEFAULT 'draft',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (main_category_id) REFERENCES categories(id) ON DELETE SET NULL,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Bảng article_categories (bảng liên kết nhiều-nhiều giữa articles và categories)
CREATE TABLE IF NOT EXISTS article_categories (
  article_id INT NOT NULL,
  category_id INT NOT NULL,
  PRIMARY KEY (article_id, category_id),
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE CASCADE
);

-- Bảng comments
CREATE TABLE IF NOT EXISTS comments (
  id INT PRIMARY KEY AUTO_INCREMENT,
  article_id INT NOT NULL,
  user_id INT,
  content TEXT NOT NULL,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (article_id) REFERENCES articles(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Bảng author_requests
CREATE TABLE IF NOT EXISTS author_requests (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  reason TEXT NOT NULL,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- QUERIES FOR TABLE: articles

-- 1. Thêm bài viết mới
INSERT INTO articles 
  (title, description, image_url, content, main_category_id, author_id, status, created_at, updated_at)
VALUES 
  (?, ?, ?, ?, ?, ?, ?, NOW(), NOW());

-- Nếu có danh mục phụ (sub_categories)
INSERT INTO article_categories (article_id, category_id)
VALUES (?, ?);
-- (Thực tế chạy dạng batch INSERT VALUES ? trong code JS)

-- 2. Cập nhật bài viết
UPDATE articles
SET 
  title = ?,
  description = ?,
  image_url = ?,
  content = ?,
  main_category_id = ?,
  author_id = ?,
  status = ?,
  updated_at = NOW()
WHERE id = ?;

-- 3. Lấy bài viết mới nhất (published)
SELECT 
  a.id, a.title, a.description, a.image_url, a.created_at,
  c.name AS category_name,
  u.full_name AS author_name
FROM articles AS a
JOIN categories AS c ON a.main_category_id = c.id
JOIN users AS u ON a.author_id = u.id
WHERE a.status = 'published'
ORDER BY a.created_at DESC, a.id DESC
LIMIT 1;

-- 4. Lấy bài viết có nhiều bình luận nhất
SELECT 
  a.id, a.title, a.description, a.image_url, a.created_at,
  c.name AS category_name,
  u.full_name AS author_name,
  COUNT(cm.id) AS comment_count
FROM articles AS a
JOIN categories AS c ON a.main_category_id = c.id
JOIN users AS u ON a.author_id = u.id
LEFT JOIN comments AS cm 
  ON cm.article_id = a.id AND cm.status = 'approved'
WHERE a.status = 'published'
GROUP BY a.id
ORDER BY comment_count DESC
LIMIT {limit};

-- 5. Lấy bài viết ngẫu nhiên
SELECT 
  a.id, a.title, a.description, a.image_url, a.created_at,
  c.name AS category_name,
  u.full_name AS author_name
FROM articles AS a
JOIN categories AS c ON a.main_category_id = c.id
JOIN users AS u ON a.author_id = u.id
WHERE a.status = 'published'
ORDER BY RAND()
LIMIT {limit};

-- 6. Lấy bài viết liên quan
SELECT id, title, image_url, created_at
FROM articles
WHERE main_category_id = ? 
  AND id != ? 
  AND status = 'published'
ORDER BY created_at DESC
LIMIT 5;

-- 7. Lấy bài viết theo danh mục
SELECT 
  a.id, a.title, a.description, a.image_url, a.created_at,
  c.name AS category_name,
  u.full_name AS author_name
FROM articles AS a
JOIN categories AS c ON a.main_category_id = c.id
JOIN users AS u ON a.author_id = u.id
WHERE a.main_category_id = ?
  AND a.status = 'published'
ORDER BY a.created_at DESC;

-- 8. Tìm kiếm bài viết
SELECT 
  a.id, a.title, a.description, a.image_url, a.created_at,
  c.name AS category_name,
  u.full_name AS author_name
FROM articles AS a
JOIN categories AS c ON a.main_category_id = c.id
JOIN users AS u ON a.author_id = u.id
WHERE (a.title LIKE ? OR a.content LIKE ? OR a.description LIKE ?)
  AND a.status = 'published'
ORDER BY a.created_at DESC;

-- 9. Lấy tất cả bài viết (cho người dùng)
SELECT 
  a.id, a.title, a.description, a.image_url, a.created_at, a.updated_at,
  c.name AS category_name,
  u.full_name AS author_name
FROM articles AS a
JOIN categories AS c ON a.main_category_id = c.id
JOIN users AS u ON a.author_id = u.id
WHERE a.status = 'published'
ORDER BY a.created_at DESC;

-- 10. Lấy tất cả bài viết (cho admin)
SELECT 
  a.id, a.title, a.status, a.created_at, a.updated_at,
  u.full_name AS author_name
FROM articles AS a
JOIN users AS u ON a.author_id = u.id
ORDER BY a.created_at DESC;

-- 11. Lấy tất cả bài viết của một tác giả
SELECT 
  a.id, a.title, a.description, a.image_url, a.status, a.created_at,
  c.name AS category_name
FROM articles AS a
JOIN categories AS c ON a.main_category_id = c.id
WHERE a.author_id = ?
  [AND a.status = 'published']
ORDER BY a.created_at DESC
LIMIT {limit} OFFSET {offset};

-- 12. Lấy bài viết theo ID (chi tiết + danh mục phụ)
SELECT 
  a.*, 
  u.full_name AS author_name,
  c_main.name AS main_category_name
FROM articles AS a
LEFT JOIN users AS u ON a.author_id = u.id
LEFT JOIN categories AS c_main ON a.main_category_id = c_main.id
WHERE a.id = ? 
  AND a.status = 'published';

-- Lấy danh mục phụ của bài viết
SELECT c.id, c.name
FROM article_categories AS ac
JOIN categories AS c ON ac.category_id = c.id
WHERE ac.article_id = ?;

-- 📄 QUERIES FOR TABLE: categories

-- 1. Thêm chuyên mục mới
INSERT INTO categories (name, description)
VALUES (?, ?);

-- 2. Cập nhật chuyên mục
UPDATE categories
SET 
    name = ?,
    description = ?
WHERE id = ?;

-- 3. Lấy danh sách tất cả chuyên mục
SELECT 
    id, name, description
FROM categories
ORDER BY id ASC;

-- 4. Lấy thông tin chuyên mục theo ID
SELECT 
    id, name, description
FROM categories
WHERE id = ?;

-- 5. (Tùy chọn)
-- Xóa chuyên mục
DELETE FROM categories
WHERE id = ?;

-- QUERIES FOR TABLE: users

-- 1. Thêm người dùng mới (Đăng ký)
INSERT INTO users 
  (username, email, password, full_name, role, created_at, followed_categories)
VALUES 
  (?, ?, ?, ?, ?, NOW(), ?);

-- 2. Cập nhật thông tin người dùng
UPDATE users
SET 
  username = ?, 
  email = ?, 
  password = ?, 
  full_name = ?, 
  role = ?, 
  followed_categories = ?
WHERE id = ?;

-- 3. Lấy thông tin người dùng theo ID
SELECT *
FROM users
WHERE id = ?;

-- 4. Lấy thông tin người dùng theo username
SELECT *
FROM users
WHERE username = ?;

-- 5. Lấy thông tin người dùng theo email
SELECT *
FROM users
WHERE email = ?;

-- 6. Xác thực mật khẩu
-- (Phần này thực hiện ở tầng logic Node.js, dùng bcrypt.compare())

-- 7. Lấy danh sách toàn bộ người dùng
SELECT 
  id, username, email, full_name, role, created_at
FROM users
ORDER BY created_at DESC;

-- 8. Xóa tài khoản người dùng
DELETE FROM users
WHERE id = ?;

-- =====================================================
-- 📄 QUERIES FOR TABLE: comments
-- =====================================================

-- 1. Thêm bình luận mới (tự động kiểm duyệt)
INSERT INTO comments 
  (article_id, user_id, content, status, created_at)
VALUES 
  (?, ?, ?, ?, NOW());

-- 2. Cập nhật bình luận (Admin chỉnh sửa)
UPDATE comments
SET 
  content = ?, 
  status = ?
WHERE id = ?;

-- 3. Lấy danh sách bình luận đã duyệt theo bài viết
SELECT 
  c.id,
  c.article_id,
  c.user_id,
  u.username,
  u.full_name,
  c.content,
  c.status,
  c.created_at
FROM comments AS c
LEFT JOIN users AS u ON c.user_id = u.id
WHERE c.article_id = ?
  AND c.status = 'approved'
ORDER BY c.created_at DESC;

-- 4. Lấy danh sách bình luận đang chờ duyệt (Admin)
SELECT *
FROM comments
WHERE status = 'pending'
ORDER BY created_at ASC;

-- 5. (Tùy chọn)
-- Lấy danh sách tất cả bình luận (phục vụ dashboard hoặc thống kê)
SELECT 
  c.id,
  c.article_id,
  a.title AS article_title,
  u.username,
  c.content,
  c.status,
  c.created_at,
  c.updated_at
FROM comments AS c
LEFT JOIN articles AS a ON c.article_id = a.id
LEFT JOIN users AS u ON c.user_id = u.id
ORDER BY c.created_at DESC;

-- 6. (Tùy chọn)
-- Xóa bình luận
DELETE FROM comments
WHERE id = ?;

-- 📄 QUERIES FOR TABLE: author_requests

-- 1. Tạo yêu cầu trở thành tác giả mới
INSERT INTO author_requests 
  (user_id, reason, status, created_at)
VALUES 
  (?, ?, 'pending', NOW());

-- 2. Lấy yêu cầu đang chờ duyệt của một người dùng
SELECT *
FROM author_requests
WHERE user_id = ?
  AND status = 'pending';

-- 3. Lấy tất cả yêu cầu kèm thông tin người dùng (phục vụ Admin Dashboard)
SELECT 
  ar.id,
  ar.user_id,
  ar.reason,
  ar.status,
  ar.created_at,
  ar.updated_at,
  u.username,
  u.email,
  u.role
FROM author_requests AS ar
JOIN users AS u ON u.id = ar.user_id
ORDER BY ar.created_at DESC;

-- 4. Cập nhật trạng thái yêu cầu (phê duyệt / từ chối)
UPDATE author_requests
SET 
  status = ?,
  updated_at = NOW()
WHERE id = ?;

-- 5. Tìm yêu cầu theo ID
SELECT *
FROM author_requests
WHERE id = ?;

-- 6. Lấy danh sách yêu cầu đang chờ duyệt
SELECT 
  ar.id,
  u.username,
  u.email,
  ar.reason,
  ar.created_at
FROM author_requests AS ar
JOIN users AS u ON u.id = ar.user_id
WHERE ar.status = 'pending'
ORDER BY ar.created_at ASC;

-- 7. (Tùy chọn)
-- Xóa yêu cầu (chỉ dành cho admin hoặc cleanup)
DELETE FROM author_requests
WHERE id = ?;


