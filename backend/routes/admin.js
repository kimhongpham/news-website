const articleController = require("../controllers/articleController");
const categoryController = require("../controllers/categoryController");
const userController = require("../controllers/adminUserController");
// const { verifyToken, getRequestBody } = require('../../utils/helpers');
const commentController = require("../controllers/adminCommentController");
const { sendResponse } = require("../utils/response");

const handleAdminRoutes = async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const path = parsedUrl.pathname;
  const method = req.method; // Middleware xác thực token (Giả sử verifyToken và req.user được cung cấp) // const isAuthenticated = await verifyToken(req, res, () => {}); // if (!isAuthenticated) return true;
  // **LƯU Ý:** Vì verifyToken và getRequestBody bị chú thích,
  // bạn cần đảm bảo chúng được import hoặc xử lý trong server chính.
  // Tạm thời tôi sẽ bỏ qua chúng.

  // ⛔ Giả lập Middleware xác thực/phân quyền để code chạy được (Bạn cần kích hoạt lại)
  /*
    const isAuthenticated = await verifyToken(req, res, () => {});
    if (!isAuthenticated) return true;

    if (req.user.role !== 'admin') {
        sendResponse(res, 403, { error: 'Access denied. Admin role required.' });
        return true;
    }
    */

  try {
    // Route: Tạo bài viết mới
    if (method === "POST" && path === "/admin/articles") {
      // Bỏ body = await getRequestBody(req); do xử lý ở server.js
      return await articleController.create(req, res);
    } // Route: Cập nhật bài viết // Regex mới: /^\/admin\/articles\/(\d+)$/
    else if (method === "PUT" && path.match(/^\/admin\/articles\/(\d+)$/)) {
      // Lấy ID bằng regex (Ví dụ: /admin/articles/123 -> ID là 123)
      const id = path.match(/^\/admin\/articles\/(\d+)$/)[1];
      req.params = { id }; // Bỏ body = await getRequestBody(req); // return await articleController.update(req, res);
      sendResponse(res, 501, {
        error: "Chức năng cập nhật chưa được triển khai.",
      });
    } // Route: Xóa bài viết // Regex mới: /^\/admin\/articles\/(\d+)$/
    else if (method === "DELETE" && path.match(/^\/admin\/articles\/(\d+)$/)) {
      const id = path.match(/^\/admin\/articles\/(\d+)$/)[1];
      req.params = { id }; // return await articleController.delete(req, res);
      sendResponse(res, 501, { error: "Chức năng xóa chưa được triển khai." });
    } // Route: Duyệt bình luận // Regex mới: /^\/admin\/comments\/(\d+)\/approve$/
    else if (
      method === "PUT" &&
      path.match(/^\/admin\/comments\/(\d+)\/approve$/)
    ) {
      const commentId = path.match(/^\/admin\/comments\/(\d+)\/approve$/)[1];
      req.params = { id: commentId };

      // Bây giờ, biến commentController đã được định nghĩa
      return await commentController.approve(req, res);
    } // Nếu không khớp với route nào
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
