# news-website
Đồ án cuối kỳ môn lập trình web - trang web về tin tức
# 📰 News Website Backend

Backend API cho hệ thống quản lý tin tức, xây dựng bằng **Node.js + MySQL**.  
Cung cấp các API public để thao tác với categories, articles, users, comments.  

---

## 📦 Yêu cầu hệ thống

-   [Node.js](https://nodejs.org/) >= 20
-   [MySQL](https://www.mysql.com/) >= 8
-   [Postman](https://www.postman.com/) (khuyến nghị để test API)

---

## 🚀 Hướng dẫn cài đặt & chạy dự án

### 1️⃣ Clone repository
```bash
git clone -b backend https://github.com/News-Website-Development-Team-UEH/news-website.git
cd news-website/backend
```

### 2️⃣ Cấu hình môi trường

Copy file **`.env.example`** thành **`.env`** trong thư mục `backend/`.  
Điền thông tin database của bạn:

```env
# MySQL Database Config
DB_HOST=localhost
DB_USER=root
DB_PASS=your_password
DB_NAME=news_website
```

⚠️ **Không commit file `.env` lên GitHub.**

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
👉 **http://localhost:3000**

### 6️⃣ Seed dữ liệu mẫu

Để thêm dữ liệu ảo (categories, articles, users, comments):

```bash
node seed.js
```

-----

## 🧪 Test API với Postman

- **Get all categories**

    - Method: `GET`  
    - URL: `http://localhost:3000/api/v1/categories`  
    - Kết quả: JSON array các category đã tạo.

- **Get articles by category**

    - Method: `GET`  
    - URL: `http://localhost:3000/api/v1/articles/category/1`  
    - Note: Thay `1` bằng `category_id` thực tế.  
    - Kết quả: JSON array các article trong category.

- **Get article by ID**

    - Method: `GET`  
    - URL: `http://localhost:3000/api/v1/articles/2`  
    - Note: Thay `2` bằng `article_id` thực tế.  
    - Kết quả: JSON object chi tiết article.

- **Get approved comments for an article**

    - Method: `GET`  
    - URL: `http://localhost:3000/api/v1/articles/2/comments`  
    - Note: Thay `2` bằng `article_id` thực tế.  
    - Kết quả: JSON array các comment có `status = approved`.

- **Submit a new comment**

    - Method: `POST`  
    - URL: `http://localhost:3000/api/v1/comments`  
    - Body (raw JSON):
    ```json
    {
      "articleId": 2,
      "userId": 2,
      "content": "This is a new test comment."
    }
    ```
    - Kết quả: `201 Created` với message thành công.

-----

### 📌 Ghi chú

- Một số API có thể yêu cầu chỉnh sửa dữ liệu trong DB thủ công (ví dụ: set `status = 'approved'` cho comment).  
- Đây là giai đoạn **Public APIs (No Authentication)**, bạn chưa cần login để test.  
- Trong các bước tiếp theo có thể bổ sung thêm **Admin APIs** để CRUD categories, articles và quản lý comments.

