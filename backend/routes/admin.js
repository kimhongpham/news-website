const {
  adminArticleController,
  adminCategoryController,
  adminUserController,
  adminCommentController,
} = require("../controllers");
const { sendResponse } = require("../utils/response");
const { verifyToken, isAdmin } = require("../middlewares/authMiddleware");

// ===== Generic handler =====
const handleRoute = async (
  req,
  res,
  controller,
  methodName,
  params = {},
  query = {}
) => {
  req.params = { ...req.params, ...params };
  req.query = { ...req.query, ...query };

  if (typeof controller[methodName] === "function") {
    return await controller[methodName](req, res);
  } else {
    return sendResponse(res, 501, { error: "Chức năng chưa được triển khai." });
  }
};

const handleAdminRoutes = async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const path = parsedUrl.pathname;
  const method = req.method;

  try {
    // ---- Authentication & Authorization ----
    if (!(await verifyToken(req, res))) return true;
    if (!(await isAdmin(req, res))) return true;

    // ---- USERS ----
    if (method === "GET" && path === "/admin/users")
      return await handleRoute(req, res, adminUserController, "getAll");

    const userIdMatch = path.match(/^\/admin\/users\/(\d+)$/);
    if (method === "DELETE" && userIdMatch) {
      const id = userIdMatch[1];
      return await handleRoute(req, res, adminUserController, "delete", { id });
    }

    // ---- CATEGORIES ----
    if (method === "GET" && path === "/admin/categories")
      return await handleRoute(req, res, adminCategoryController, "getAll");

    if (method === "POST" && path === "/admin/categories")
      return await handleRoute(req, res, adminCategoryController, "create");

    const categoryIdMatch = path.match(/^\/admin\/categories\/(\d+)$/);
    if (categoryIdMatch && method === "PUT") {
      const id = categoryIdMatch[1];
      return await handleRoute(req, res, adminCategoryController, "update", {
        id,
      });
    }

    if (categoryIdMatch && method === "DELETE") {
      const id = categoryIdMatch[1];
      return await handleRoute(req, res, adminCategoryController, "delete", {
        id,
      });
    }

    // ---- ARTICLES ----
    if (method === "POST" && path === "/admin/articles") {
      // ⭐ BỔ SUNG: Lấy ID từ token và gán cho body
      if (req.user && req.user.id) {
        req.body.author_id = req.user.id;
      }
      return await handleRoute(req, res, adminArticleController, "create");
    }

    const articleIdMatch = path.match(/^\/admin\/articles\/(\d+)$/);
    if (articleIdMatch && method === "PUT") {
      const id = articleIdMatch[1];
      return await handleRoute(req, res, adminArticleController, "update", {
        id,
      });
    }

    if (articleIdMatch && method === "DELETE") {
      const id = articleIdMatch[1];
      return await handleRoute(req, res, adminArticleController, "delete", {
        id,
      });
    }

    // ---- COMMENTS ----
    const approveMatch = path.match(/^\/admin\/comments\/(\d+)\/approve$/);
    if (approveMatch && method === "PUT") {
      const id = approveMatch[1];
      return await handleRoute(req, res, adminCommentController, "approve", {
        id,
      });
    }

    const rejectMatch = path.match(/^\/admin\/comments\/(\d+)\/reject$/);
    if (rejectMatch && method === "PUT") {
      const id = rejectMatch[1];
      return await handleRoute(req, res, adminCommentController, "reject", {
        id,
      });
    }

    return false; // Không match route
  } catch (err) {
    console.error("Lỗi định tuyến admin:", err);
    sendResponse(res, 500, { error: "Internal Server Error" });
    return true;
  }
};

module.exports = handleAdminRoutes;
