class ControllerBase {
    // Gửi phản hồi
    sendResponse(res, status, payload) {
        // Gửi headers và body
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(payload));
        // Trả về true để báo hiệu cho hàm gọi rằng phản hồi đã được gửi
        return true; 
    }

    // Xử lý lỗi
    handleError(res, err) {
        console.error("Lỗi Controller:", err);
        // Đảm bảo dùng return khi gọi sendResponse
        return this.sendResponse(res, 500, { error: err.message || "Internal Server Error" }); 
    }

    // Kiểm tra entity có tồn tại
    async checkExists(entity, res, name = "Item") {
        if (!entity) {
            // Đảm bảo dùng return khi gọi sendResponse
            this.sendResponse(res, 404, { error: `${name} not found.` });
            return false;
        }
        return true;
    }

    // Các phương thức polymorphic để override ở controller con
    // Đảm bảo dùng return khi gọi sendResponse
    async getAll(req, res) { return this.sendResponse(res, 501, { error: "Not implemented" }); }
    async create(req, res) { return this.sendResponse(res, 501, { error: "Not implemented" }); }
    async update(req, res) { return this.sendResponse(res, 501, { error: "Not implemented" }); }
    async delete(req, res) { return this.sendResponse(res, 501, { error: "Not implemented" }); }
}

module.exports = ControllerBase;