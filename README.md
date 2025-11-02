# 📰 News Website
Dự án cuối kỳ môn **Lập trình Web** — Trang web tin tức về **AI**

---

## 🚀 Demo
Link demo: [https://news-website-deploy-iykm.onrender.com/](#)

---

## ✨ Tính năng chính
* **Hệ thống phân quyền** chặt chẽ với các vai trò **Reader**, **Author**, **Admin**.
* **Người đọc (Reader)**: đọc bài viết, để lại **bình luận**, theo dõi **danh mục** mà họ quan tâm.
* **Tác giả (Author)**: **gửi bài viết mới**, **cập nhật** hoặc **xoá** bài viết của mình.
* **Quản trị viên (Admin)**: quản lý **người dùng**, **danh mục**, **bài viết**, **bình luận** và **phê duyệt yêu cầu trở thành tác giả**.
* **Tìm kiếm** bài viết theo từ khoá, xem bài viết **mới nhất**, bài viết được **bình luận nhiều nhất**, bài viết **ngẫu nhiên**.
* Hệ thống sử dụng **JWT** cho xác thực, **Google OAuth2** để đăng nhập.
* Tích hợp **AI** giúp **tóm tắt nội dung** bài viết.

---

## 🛠️ Công nghệ sử dụng
| Lĩnh vực | Công nghệ | Chi tiết |
| :--- | :--- | :--- |
| **Backend** | Node.js | Môi trường chính |
| **Database** | MySQL (mysql2) | Cơ sở dữ liệu quan hệ |
| **Xác thực & Bảo mật** | bcrypt, jsonwebtoken | Bảo mật mật khẩu, JWT |
| **Đăng nhập bên thứ 3** | Passport Google OAuth2 | Đăng nhập bằng tài khoản Google |
| **Frontend** | HTML, CSS, JavaScript | Giao diện người dùng (tệp tĩnh) |
| **Triển khai** | dotenv | Quản lý biến môi trường |
| **Trí tuệ nhân tạo** | Hugging Face API | Tóm tắt nội dung bài viết |

---

## 📂 Cấu trúc thư mục
```

├── backend/
│   ├── controllers/      \# Logic xử lý chính (business logic)
│   ├── middlewares/      \# Xử lý trung gian (xác thực, kiểm tra quyền)
│   ├── models/           \# Định nghĩa tương tác với Database
│   ├── routes/           \# Định tuyến API
│   ├── uploads/          \# Lưu trữ file upload
│   └── utils/            \# Các hàm tiện ích
├── frontend/
│   ├── css/              \# Tệp CSS
│   ├── js/               \# Tệp JavaScript (logic giao diện)
│   ├── api/              \# Định nghĩa API calls (nếu tách riêng)
│   └── \*.html            \# Các trang giao diện
├── .env.example          \# Mẫu cấu hình biến môi trường
├── package.json          \# Danh sách dependencies
└── README.md

````

---

## ⚙️ Cài đặt và chạy dự án

### 1. Clone repository
```bash
git clone https://github.com/News-Website-Development-Team-UEH/news-website.git
cd news-website
````

### 2\. Cài đặt dependencies

Chuyển vào thư mục `backend` và cài đặt các gói cần thiết:

```bash
cd backend
npm install
```

### 3\. Cấu hình biến môi trường

Tạo file **`.env`** trong thư mục `backend` dựa theo file `.env.example` và điền các thông số:

```
DB_HOST=
DB_USER=
DB_PASS=
DB_NAME=
JWT_SECRET=YOUR_JWT_SECRET
GOOGLE_CLIENT_ID=YOUR_GOOGLE_CLIENT_ID
GOOGLE_CLIENT_SECRET=YOUR_GOOGLE_CLIENT_SECRET
GOOGLE_CALLBACK_URL=http://localhost:3000/auth/google/callback
HF_API_KEY=your_huggingface_token_here
```

### 4\. Khởi tạo cơ sở dữ liệu

Chạy `seed.js` để tạo dữ liệu mẫu cho việc kiểm thử:

```bash
node backend/seed.js
```

### 5\. Chạy server

Đảm bảo bạn đang ở thư mục `backend` và khởi chạy server:

```bash
npm server.js
```

Sau khi server chạy thành công, truy cập vào **`http://localhost:3000`** để xem giao diện frontend.

-----

## 🧪 API Sample

Các endpoint chính của hệ thống (chi tiết hơn trong file `backend/request.http`):

| Phương thức | Endpoint | Mô tả |
| :--- | :--- | :--- |
| `POST` | `/auth/register` | Đăng ký người dùng mới |
| `POST` | `/auth/login` | Đăng nhập và nhận JWT |
| `GET` | `/articles` | Lấy danh sách bài viết |
| `GET` | `/articles/search?q=...` | Tìm kiếm bài viết theo từ khóa |
| `GET` | `/categories` | Lấy danh sách danh mục |
| `POST` | `/reader/comments` | Người đọc đăng bình luận (cần JWT) |
| `POST` | `/author/articles` | Tác giả tạo bài viết mới (cần JWT, vai trò Author) |
| `GET` | `/admin/users` | Admin lấy danh sách người dùng (cần JWT, vai trò Admin) |

-----

## 📄 License

Dự án được phát hành dưới giấy phép **MIT**. Xem file [LICENSE](https://www.google.com/search?q=LICENSE) để biết chi tiết.

-----

## 💬 Tác giả

Dự án được thực hiện bởi các thành viên nhóm:

| Tên thành viên | Mã số sinh viên | GitHub |
| :--- | :--- | :--- |
| Phạm Thành Đạt | 31221023072 | [Link GitHub](https://github.com/datphamPD) |
| Phạm Thị Kim Hồng | 31221025429 | [Link GitHub](https://github.com/kimhongpham) |
| Thạch Quốc Huy | 31221023050 | [Link GitHub](https://github.com/huythac) |
| Lâm Hoàng | 31221025740 | [Link GitHub](https://github.com/lamhoangz8v) |
| Vũ Trọng Tiến Phi | 31221027135 | [Link GitHub](https://github.com/TienPhi1) |