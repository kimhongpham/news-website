const { adminArticleController, userController } = require("../controllers");
const { sendResponse } = require("../utils/response");
const { verifyToken, isAuthor } = require("../middlewares/authMiddleware");
const articleController = require("../controllers/articleController");

const handleAuthorRoutes = async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const path = parsedUrl.pathname;
  const method = req.method;

  try {
    // ✅ 1️⃣ PUBLIC ROUTE: lấy bài viết theo authorId (không cần token)
    const authorArticlesMatch = path.match(/^\/author\/(\d+)\/articles$/);
    if (authorArticlesMatch && method === "GET") {
      req.params = { authorId: authorArticlesMatch[1] };
      return await articleController.getByAuthor(req, res); // public nên KHÔNG gọi verifyToken
    }

    // ✅ 2️⃣ PRIVATE ROUTES: cần token + quyền author
    const tokenOk = await verifyToken(req, res);
    if (!tokenOk) return true;

    const isOk = await isAuthor(req, res);
    if (!isOk) return true;

    // --- CREATE ---
    if (method === "POST" && path === "/author/articles") {
      req.body.author_id = req.user.id;
      await adminArticleController.create(req, res);
      return true;
    }

    // --- UPDATE ---
    const articleIdMatch = path.match(/^\/author\/articles\/(\d+)$/);
    if (articleIdMatch && method === "PUT") {
      req.params = { id: articleIdMatch[1] };
      await adminArticleController.update(req, res);
      return true;
    }

    // --- DELETE ---
    if (articleIdMatch && method === "DELETE") {
      req.params = { id: articleIdMatch[1] };
      await adminArticleController.delete(req, res);
      return true;
    }

    // --- GET MY ARTICLES ---
    if (method === "GET" && path === "/me/articles") {
      req.params.authorId = req.user.id;
      await adminArticleController.getByAuthor(req, res);
      return true;
    }

    // --- FOLLOW SYSTEM ---
    if (method === "GET" && path === "/author/followed-categories") {
      await userController.getFollowedCategories(req, res);
      return true;
    }

    if (method === "POST" && path === "/author/follow-category") {
      await userController.followCategory(req, res);
      return true;
    }

    if (method === "POST" && path === "/author/unfollow-category") {
      await userController.unfollowCategory(req, res);
      return true;
    }

    return false;
  } catch (err) {
    console.error("Lỗi định tuyến author:", err);
    sendResponse(res, 500, { error: "Internal Server Error" });
    return true;
  }
};

module.exports = handleAuthorRoutes;
