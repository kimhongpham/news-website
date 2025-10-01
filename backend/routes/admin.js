const articleController = require("../controllers/adminArticleController");
const categoryController = require("../controllers/adminCategoryController");
const userController = require("../controllers/adminUserController");
const commentController = require("../controllers/adminCommentController");
const { sendResponse } = require("../utils/response");
const { verifyToken, isAdmin } = require('../middlewares/authMiddleware');

const handleAdminRoutes = async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const path = parsedUrl.pathname;
  const method = req.method;
  
  // A. Kiểm tra Token hợp lệ và còn hạn (isAuthenticated)
  const isAuthenticated = await verifyToken(req, res); 
  if (!isAuthenticated) {
    // verifyToken đã tự gửi response lỗi (401)
    return true; 
  }
  
  // B. Kiểm tra vai trò Admin (Authorization)
  const isAuthorized = await isAdmin(req, res);
  if (!isAuthorized) {
    // isAdmin đã tự gửi response lỗi (403)
    return true;
  }
  
  // *********** ADMIN ***********

  try {
    
    // ===== USER ADMIN ROUTES (QUẢN LÝ NGƯỜI DÙNG) =====
    
    // [GET] Lấy tất cả người dùng
    if (method === "GET" && path === "/admin/users") {
        return await userController.getAll(req, res);
    }

    // [PUT] Cập nhật vai trò người dùng (role)
    // Regex: /^\/admin\/users\/(\d+)\/role$/
    else if (method === "PUT" && path.match(/^\/admin\/users\/(\d+)\/role$/)) {
        const id = path.match(/^\/admin\/users\/(\d+)\/role$/)[1];
        req.params = { id };
        return await userController.updateRole(req, res);
    }

    // [DELETE] Xóa người dùng
    // Regex: /^\/admin\/users\/(\d+)$/
    else if (method === "DELETE" && path.match(/^\/admin\/users\/(\d+)$/)) {
        const id = path.match(/^\/admin\/users\/(\d+)$/)[1];
        req.params = { id };
        return await userController.delete(req, res);
    }
    
    // ===== CATEGORY ADMIN ROUTES (QUẢN LÝ DANH MỤC) =====
    
    // [GET] Lấy tất cả danh mục (để Admin gán cho bài viết)
    else if (method === "GET" && path === "/admin/categories") {
        return await categoryController.getAll(req, res);
    }

    // ===== ARTICLE ADMIN ROUTES (QUẢN LÝ BÀI VIẾT) =====
    
    // Route: Tạo bài viết mới
    else if (method === "POST" && path === "/admin/articles") {
      return await articleController.create(req, res);
    } 
    
    // Route: Cập nhật bài viết 
    else if (method === "PUT" && path.match(/^\/admin\/articles\/(\d+)$/)) {
      const id = path.match(/^\/admin\/articles\/(\d+)$/)[1];
      req.params = { id };
      sendResponse(res, 501, {
        error: "Chức năng cập nhật bài viết chưa được triển khai.",
      });
    } 
    
    // Route: Xóa bài viết 
    else if (method === "DELETE" && path.match(/^\/admin\/articles\/(\d+)$/)) {
      const id = path.match(/^\/admin\/articles\/(\d+)$/)[1];
      req.params = { id };
      sendResponse(res, 501, { error: "Chức năng xóa bài viết chưa được triển khai." });
    } 
    
    // Route: Duyệt bình luận 
    else if (
      method === "PUT" &&
      path.match(/^\/admin\/comments\/(\d+)\/approve$/)
    ) {
      const commentId = path.match(/^\/admin\/comments\/(\d+)\/approve$/)[1];
      req.params = { id: commentId };
      return await commentController.approve(req, res);
    } 
    
    // Nếu không khớp với route nào
    else {
      return false;
    }
  } catch (err) {
    console.error("Lỗi định tuyến admin:", err);
    sendResponse(res, 500, { error: "Internal Server Error" });
    return true;
  }
};

module.exports = handleAdminRoutes;
