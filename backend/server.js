// server.js

const http = require('http');
const url = require('url');
const db = require('./utils/db'); 
const handlePublicRoutes = require("./routes/public");
const handleAdminRoutes = require("./routes/admin");
const { notFoundHandler } = require('./middlewares/errorHandler');
require('dotenv').config()
const PORT = process.env.PORT || 3000;

const server = http.createServer(async (req, res) => {
    // 🔹 Thêm header CORS
    res.setHeader("Access-Control-Allow-Origin", "*"); // Cho phép mọi domain
    res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

    // Nếu là preflight request (OPTIONS) thì trả về ngay
    if (req.method === "OPTIONS") {
        res.writeHead(204);
        res.end();
        return;
    }

    // Xử lý body request
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });

    req.on('end', async () => {
        try {
            req.body = body ? JSON.parse(body) : {};
        } catch (err) {
            console.error('Lỗi khi parse JSON:', err);
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Dữ liệu JSON không hợp lệ.' }));
            return;
        }

        const parsedUrl = url.parse(req.url, true);
        const path = parsedUrl.pathname;

        let handled = false;

        if (path.startsWith('/api/v1/admin')) {
            handled = handleAdminRoutes(req, res);
        }
        
        if (!handled) {
            handled = handlePublicRoutes(req, res);
        }

        if (!handled) {
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Không tìm thấy tài nguyên.' }));
        }
    });
});

server.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
    try {
        await db.init();
    } catch (err) {
        console.error('❌ Database connection error:', err);
        process.exit(1);
    }
});
