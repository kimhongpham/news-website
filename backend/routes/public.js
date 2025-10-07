const {
  articleController,
  authController,
  categoryController,
  commentController,
  subscriptionController,
} = require("../controllers");
const { sendResponse } = require("../utils/response");
const passport = require("passport");
const { verifyToken } = require("../middlewares/authMiddleware");

// Đảm bảo cấu hình Google OAuth2 được load
require("../config/passport");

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

// ===== Public Routes =====
const handlePublicRoutes = async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const path = parsedUrl.pathname;
  const method = req.method;

  req.query = Object.fromEntries(parsedUrl.searchParams.entries());

  try {
    // ---- AUTH ----
    if (method === "POST" && path === "/auth/register")
      return await handleRoute(req, res, authController, "register");

    if (method === "POST" && path === "/auth/login")
      return await handleRoute(req, res, authController, "login");

    // ---- GOOGLE AUTH ----
    if (method === "GET" && path === "/auth/google") {
      // Redirect sang Google để đăng nhập
      return new Promise((resolve) => {
        authController.googleLogin(req, res, () => resolve(true));
      });
    }

    if (method === "GET" && path === "/auth/google/callback") {
      // Google callback (sau khi user xác thực)
      return new Promise((resolve) => {
        authController.googleCallback(req, res, () => resolve(true));
      });
    }

    // ---- ARTICLES ----
    if (method === "GET" && path === "/articles")
      return await handleRoute(req, res, articleController, "getAll");

    if (method === "GET" && path.startsWith("/articles/search"))
      return await handleRoute(req, res, articleController, "search");

    if (method === "GET" && path === "/articles/latest")
      return await handleRoute(req, res, articleController, "getLatest");

    if (method === "GET" && path === "/articles/top-commented")
      return await handleRoute(req, res, articleController, "getTopCommented");

    if (method === "GET" && path === "/articles/random")
      return await handleRoute(req, res, articleController, "getRandom");

    // /articles/:id
    const articleDetailsMatch = path.match(/^\/articles\/(\d+)$/);
    if (method === "GET" && articleDetailsMatch) {
      const id = articleDetailsMatch[1];
      return await handleRoute(req, res, articleController, "getById", { id });
    }

    // /articles/category/:id
    const categoryMatch = path.match(/^\/articles\/category\/(\d+)$/);
    if (method === "GET" && categoryMatch) {
      const categoryId = categoryMatch[1];
      return await handleRoute(req, res, articleController, "getByCategory", {
        categoryId,
      });
    }

    // ---- COMMENTS ----
    const articleCommentsMatch = path.match(/^\/articles\/(\d+)\/comments$/);
    if (method === "GET" && articleCommentsMatch) {
      const articleId = articleCommentsMatch[1];
      return await handleRoute(
        req,
        res,
        commentController,
        "getApprovedByArticle",
        { articleId }
      );
    }

    if (method === "POST" && path === "/comments") {
      const isVerified = await verifyToken(req, res);
      if (!isVerified) return true; // nếu chưa đăng nhập → chặn
      return await handleRoute(req, res, commentController, "create");
    }

    // ---- CATEGORIES ----
    if (method === "GET" && path === "/categories")
      return await handleRoute(req, res, categoryController, "getAll");

    // ---- SUBSCRIPTIONS ----
    if (method === "POST" && path === "/subscribe")
      return await handleRoute(req, res, subscriptionController, "subscribe");

    // Không match route
    return false;
  } catch (err) {
    console.error("Lỗi định tuyến công khai:", err);
    sendResponse(res, 500, { error: "Internal Server Error" });
    return true;
  }
};

module.exports = handlePublicRoutes;
