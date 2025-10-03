class ControllerBase {
    // Gửi phản hồi
    sendResponse(res, status, payload) {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(payload));
    }

    // Xử lý lỗi
    handleError(res, err) {
        console.error(err);
        this.sendResponse(res, 500, { error: "Internal Server Error" });
    }

    // Kiểm tra entity có tồn tại
    async checkExists(entity, res, name = "Item") {
        if (!entity) {
            this.sendResponse(res, 404, { error: `${name} not found.` });
            return false;
        }
        return true;
    }

    // Các phương thức polymorphic để override ở controller con
    async getAll(req, res) { this.sendResponse(res, 501, { error: "Not implemented" }); }
    async create(req, res) { this.sendResponse(res, 501, { error: "Not implemented" }); }
    async update(req, res) { this.sendResponse(res, 501, { error: "Not implemented" }); }
    async delete(req, res) { this.sendResponse(res, 501, { error: "Not implemented" }); }
}

module.exports = ControllerBase;