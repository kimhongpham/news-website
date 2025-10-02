const http = require("http");
const url = require("url");
const fs = require("fs");
const path = require("path");
const db = require("./utils/db");
const handlePublicRoutes = require("./routes/public");
const handleAdminRoutes = require("./routes/admin");
require("dotenv").config();

const PORT = process.env.PORT || 3000;
const FRONTEND_DIR = path.join(__dirname, "../frontend");
const INDEX_FILE = path.join(FRONTEND_DIR, "index.html");

const mimeTypes = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".ico": "image/x-icon",
  ".svg": "image/svg+xml",
};

// Hàm Helper: Gửi response 500 nếu headers chưa được gửi
const sendServerError = (res, err) => {
  // Kiểm tra chính: Chỉ gửi response nếu chưa có headers nào được gửi
  if (res.headersSent) {
    console.error(
      "Lỗi: Đã cố gắng gửi lỗi server sau khi headers đã được gửi."
    );
    return;
  }
  console.error("Lỗi xử lý request:", err);
  res.writeHead(500, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ error: "Lỗi server" }));
};

// Serve file tĩnh + fallback SPA (Đã thêm kiểm tra res.headersSent)
const serveStaticFile = (req, res, pathname) => {
  if (res.headersSent) return; // Bảo vệ: Không làm gì nếu response đã được gửi

  const filePath = path.join(
    FRONTEND_DIR,
    pathname === "/" ? "index.html" : pathname
  );

  fs.stat(filePath, (err, stats) => {
    // Kiểm tra xem có cần dừng không vì một lỗi khác đã xảy ra và gửi response
    if (res.headersSent) return; // Bắt lỗi trong tầng 1 (file tĩnh)

    if (err || !stats || !stats.isFile()) {
      // Thử fallback SPA
      fs.stat(INDEX_FILE, (err2, stats2) => {
        if (res.headersSent) return; // Bảo vệ lần 2

        if (!err2 && stats2 && stats2.isFile()) {
          res.writeHead(200, { "Content-Type": "text/html" });
          fs.createReadStream(INDEX_FILE).pipe(res);
        } else {
          console.error(
            "Không tìm thấy index.html trong frontend! (Hoặc lỗi:",
            err2,
            ")"
          ); // Nếu index.html không tồn tại, trả về 404 cho frontend
          res.writeHead(404, { "Content-Type": "text/plain" });
          res.end("File Not Found");
        }
      });
    } else {
      // Phục vụ file tĩnh thành công
      const ext = path.extname(filePath);
      res.writeHead(200, { "Content-Type": mimeTypes[ext] || "text/plain" });
      fs.createReadStream(filePath).pipe(res);
    }
  });
};

const server = http.createServer(async (req, res) => {
  // CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader(
    "Access-Control-Allow-Methods",
    "GET, POST, PUT, DELETE, OPTIONS"
  );
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  } // Xử lý body

  let body = "";
  req.on("data", (chunk) => (body += chunk.toString()));

  req.on("end", async () => {
    // Bắt lỗi JSON Parsing
    try {
      req.body = body ? JSON.parse(body) : {};
    } catch (err) {
      res.writeHead(400, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Dữ liệu JSON không hợp lệ." }));
      return; // Cần thiết để thoát khỏi req.on('end')
    }

    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    try {
      // === Admin routes ===
      if (pathname.startsWith("/admin")) {
        const handled = await handleAdminRoutes(req, res);
        if (handled) return;
      } // === Public routes ===

      const handledPublic = await handlePublicRoutes(req, res);
      if (handledPublic) return; // === Nếu API không tìm thấy ===

      if (pathname.startsWith("/api") || pathname.startsWith("/admin")) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Không tìm thấy tài nguyên." }));
        return;
      } // === Serve frontend static + fallback SPA ===

      serveStaticFile(req, res, pathname);
    } catch (err) {
      // Xử lý lỗi trong quá trình xử lý route
      sendServerError(res, err);
    }
  });
});

// Listen
server.listen(PORT, async () => {
  console.log(`Server đang chạy tại http://localhost:${PORT}`);
  try {
    await db.init();
    console.log("Database kết nối thành công");
  } catch (err) {
    console.error("Lỗi kết nối database:", err);
    process.exit(1);
  }
});

server.on("error", (err) => {
  if (err.code === "EADDRINUSE") {
    console.error(`Cổng ${PORT} đang được sử dụng. Hãy đổi cổng khác.`);
  } else {
    console.error("Server error:", err);
  }
  process.exit(1);
});
