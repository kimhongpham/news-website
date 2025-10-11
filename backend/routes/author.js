const { adminArticleController } = require("../controllers");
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

    // ---- ARTICLES ----
    if (method === "POST" && path === "/author/articles") {
      // Gán author_id từ token vào body
      req.body.author_id = req.user.id; 
      return await adminArticleController.create(req, res);
    }

    const articleIdMatch = path.match(/^\/author\/articles\/(\d+)$/);
    
    if (articleIdMatch && method === "PUT") {
      req.params = { id: articleIdMatch[1] };
      return await adminArticleController.update(req, res);
    }

    if (articleIdMatch && method === "DELETE") {
      req.params = { id: articleIdMatch[1] };
      return await adminArticleController.delete(req, res);
    }

    return false;
  } catch (err) {
    console.error("Lỗi định tuyến author:", err);
    sendResponse(res, 500, { error: "Internal Server Error" });
    return true;
  }
};

module.exports = handleAuthorRoutes;
