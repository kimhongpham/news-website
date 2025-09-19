// server.js
const http = require('http');
const url = require('url');
const db = require('./utils/db'); // Correctly import the single instance
const handlePublicRoutes = require('./api/v1/routes/public');
const handleAdminRoutes = require('./api/v1/routes/admin');
const { notFoundHandler } = require('./middlewares/errorHandler');

const PORT = process.env.PORT || 3000;

// Create server
const server = http.createServer(async (req, res) => {
    // Để xử lý dữ liệu POST/PUT, chúng ta cần đọc body của request
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });

    req.on('end', async () => {
        try {
            // Gán body đã parse vào req.body
            req.body = body ? JSON.parse(body) : {};
        } catch (err) {
            console.error('Lỗi khi parse JSON:', err);
            res.writeHead(400, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Dữ liệu JSON không hợp lệ.' }));
            return;
        }

        // Điều hướng request dựa trên URL và method
        const parsedUrl = url.parse(req.url, true);
        const path = parsedUrl.pathname;

        let handled = false;

        // Ưu tiên các route admin để kiểm tra xác thực trước
        if (path.startsWith('/api/v1/admin')) {
            handled = handleAdminRoutes(req, res);
        }
        
        // Nếu không phải là route admin hoặc xử lý thất bại, thử các route public
        if (!handled) {
            handled = handlePublicRoutes(req, res);
        }

        // Nếu không có route nào khớp, trả về 404
        if (!handled) {
            // Bạn có thể tùy chỉnh hàm notFoundHandler để trả về phản hồi chuẩn
            res.writeHead(404, { 'Content-Type': 'application/json' });
            res.end(JSON.stringify({ error: 'Không tìm thấy tài nguyên.' }));
        }
    });
});

// Listen on the port
server.listen(PORT, async () => {
    console.log(`Server is running on port ${PORT}`);
    // Initialize the database connection when the server starts
    try {
        await db.init();
    } catch (err) {
        console.error('❌ Database connection error:', err);
        process.exit(1);
    }
});