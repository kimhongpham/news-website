// api/v1/routes/public.js

const url = require("url");
const articleController = require("../controllers/articleController");
const categoryController = require("../controllers/categoryController");
const commentController = require("../controllers/commentController");
const subscriptionController = require("../controllers/subscriptionController");
const authController = require("../controllers/authController");

const handlePublicRoutes = (req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const path = parsedUrl.pathname;
  const method = req.method; // Route: Đăng ký và Đăng nhập

  if (method === "POST" && path === "/api/v1/register") {
    authController.register(req, res);
  } else if (method === "POST" && path === "/api/v1/login") {
    authController.login(req, res);
  } // Route: Bài viết (FR1, FR2)
  else if (method === "GET" && path === "/api/v1/articles") {
    articleController.getAll(req, res);
  } else if (
    method === "GET" &&
    path.startsWith("/api/v1/articles/category/")
  ) {
    req.params = { categoryId: path.split("/").pop() };
    articleController.getByCategory(req, res);
  } else if (method === "GET" && path.startsWith("/api/v1/articles/search")) {
    req.query = parsedUrl.query;
    articleController.search(req, res);
  }

  // Route mới: Lấy bình luận đã duyệt của một bài viết
  else if (
    method === "GET" &&
    path.startsWith("/api/v1/articles/") &&
    path.endsWith("/comments")
  ) {
    const articleId = path.split("/")[4];
    req.params = { articleId };
    return commentController.getApprovedByArticle(req, res);
  }
  // Route: Lấy chi tiết bài viết (Định tuyến này phải nằm SAU route lấy comments)
  else if (method === "GET" && path.startsWith("/api/v1/articles/")) {
    const parts = path.split("/");
    const id = parts[4];
    if (id) {
      req.params = { id };
      return articleController.getById(req, res);
    }
  } // Route: Chuyên mục (FR1)
  else if (method === "GET" && path === "/api/v1/categories") {
    categoryController.getAll(req, res);
  } // Route: Bình luận (FR4)
  else if (method === "POST" && path === "/api/v1/comments") {
    commentController.create(req, res);
  }
  // Route mới: Lấy bình luận đã duyệt của một bài viết
  else if (
    method === "GET" &&
    path.startsWith("/api/v1/articles/") &&
    path.endsWith("/comments")
  ) {
    const articleId = path.split("/")[4];
    req.params = { articleId };
    return commentController.getApprovedByArticle(req, res);
  } // Route: Đăng ký nhận tin (FR3)
  else if (method === "POST" && path === "/api/v1/subscriptions") {
    subscriptionController.subscribe(req, res);
  } // Xử lý các route không tồn tại
  else {
    return false;
  }
  return true;
};

module.exports = handlePublicRoutes;
