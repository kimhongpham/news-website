# 📰 News Website Backend

Backend API cho hệ thống quản lý tin tức, xây dựng bằng Node.js + MySQL.  
Cung cấp các API public để thao tác với categories, articles, comments.

## 📦 Yêu cầu hệ thống

- **Node.js** >= 20
- **MySQL** >= 8
- **Postman** (khuyến nghị để test API)

## 🚀 Hướng dẫn cài đặt & chạy dự án

### 1️⃣ Clone repository
```bash
git clone -b backend https://github.com/News-Website-Development-Team-UEH/news-website.git
cd news-website/backend
```

### 2️⃣ Cấu hình môi trường
Copy file `.env.example` thành `.env` trong thư mục `backend/`.  
Điền thông tin database của bạn:

```env
# MySQL Database Config
DB_HOST=localhost
DB_USER=root
DB_PASS=your_password
DB_NAME=news_website
```

⚠️ Không commit file `.env` lên GitHub.

### 3️⃣ Tạo database
Trong MySQL client chạy lệnh:

```sql
CREATE DATABASE news_website;
```

### 4️⃣ Cài đặt dependencies
```bash
npm install
```

### 5️⃣ Khởi động server
```bash
node server.js
```

Server mặc định chạy tại:  
👉 http://localhost:3000

### 6️⃣ Seed dữ liệu mẫu
Để thêm dữ liệu ảo (categories, articles, users, comments):

```bash
node seed.js
```

## 🧪 Test API với Postman (đã rút gọn URL)

- **Get all categories**  
  `GET http://localhost:3000/categories`

- **Get all articles**  
  `GET http://localhost:3000/articles`

- **Get articles by category**  
  `GET http://localhost:3000/articles/category/1`  
  (thay 1 bằng category_id thực tế)

- **Get article by ID**  
  `GET http://localhost:3000/articles/2`  
  (thay 2 bằng article_id thực tế)

- **Get approved comments for an article**  
  `GET http://localhost:3000/articles/2/comments`  
  (thay 2 bằng article_id thực tế)

- **Search articles**  
  `GET http://localhost:3000/articles/search?keyword=node`

- **Submit a new comment**  
  `POST http://localhost:3000/comments`  

  Body (raw JSON):  
  ```json
  {
    "articleId": 2,
    "userId": 2,
    "content": "This is a new test comment."
  }
  ```

## 📌 Ghi chú

- Một số API có thể yêu cầu chỉnh sửa dữ liệu trong DB thủ công (ví dụ: set status = 'approved' cho comment).
- Đây là giai đoạn Public APIs (No Authentication), chưa cần login để test.
- Trong bước tiếp theo có thể bổ sung thêm Admin APIs để CRUD categories, articles và quản lý users/comments.
```