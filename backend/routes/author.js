const { adminArticleController, userController } = require("../controllers");
const { sendResponse } = require("../utils/response");
const { verifyToken, isAuthor } = require("../middlewares/authMiddleware");

const handleAuthorRoutes = async (req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const path = parsedUrl.pathname;
  const method = req.method;

  try {
    // Xác thực token
    if (!await verifyToken(req, res)) return true;

    // Kiểm tra quyền author
    if (!await isAuthor(req, res)) return true;

    // ARTICLES
    if (method === "POST" && path === "/author/articles") {
      req.body.author_id = req.user.id;
      return await adminArticleController.create(req, res);
    }

    // Cập nhật bài viết
    const articleIdMatch = path.match(/^\/author\/articles\/(\d+)$/);
    if (articleIdMatch && method === "PUT") {
      req.params = { id: articleIdMatch[1] };
      return await adminArticleController.update(req, res);
    }

    // Xoá bài viết
    if (articleIdMatch && method === "DELETE") {
      req.params = { id: articleIdMatch[1] };
      return await adminArticleController.delete(req, res);
    }

    // Lấy bài viết của chính author
    if (method === "GET" && path === "/me/articles") {
      req.params.authorId = req.user.id;
      return await adminArticleController.getByAuthor(req, res);
    }

    // FOLLOW CATEGORIES
    if (method === "GET" && path === "/author/followed-categories")
      return await userController.getFollowedCategories(req, res);

    if (method === "POST" && path === "/author/follow-category")
      return await userController.followCategory(req, res);

    if (method === "POST" && path === "/author/unfollow-category")
      return await userController.unfollowCategory(req, res);

    return false;
  } catch (err) {
    console.error("Lỗi định tuyến author:", err);
    sendResponse(res, 500, { error: "Internal Server Error" });
    return true;
  }
};

module.exports = handleAuthorRoutes;
