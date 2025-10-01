const db = require("../utils/db");

const BANNED_KEYWORDS = ["spam", "lừa đảo", "rác", "liên kết", "quảng cáo"];
const MAX_URL_COUNT = 2;

class Comment {
  /**
   * Khởi tạo một đối tượng Comment.
   */
  constructor({
    id,
    article_id,
    user_id,
    content,
    status,
    created_at,
    updated_at,
  }) {
    this.id = id;
    this.article_id = article_id;
    this.user_id = user_id;
    this.content = content;
    this.status = status || "pending"; // Mặc định là chờ duyệt
    this.created_at = created_at;
    this.updated_at = updated_at;
  }
  /**
   * Thực hiện kiểm tra tự động (Auto Moderation). (MỚI)
   * @returns {string} Trạng thái mới ('approved' hoặc 'pending').
   */

  performAutoModeration() {
    const lowerContent = this.content.toLowerCase(); // 1. Kiểm tra từ khóa cấm

    for (const keyword of BANNED_KEYWORDS) {
      if (lowerContent.includes(keyword)) {
        console.log(`[Moderation] Bị gắn cờ: Chứa từ khóa cấm "${keyword}"`);
        return "pending"; // Cần duyệt thủ công
      }
    } // 2. Kiểm tra số lượng liên kết (URL)

    const urlMatches = lowerContent.match(/https?:\/\/[^\s]+/g);
    const urlCount = urlMatches ? urlMatches.length : 0;

    if (urlCount > MAX_URL_COUNT) {
      console.log(
        `[Moderation] Bị gắn cờ: Chứa ${urlCount} URL (Max: ${MAX_URL_COUNT})`
      );
      return "pending"; // Cần duyệt thủ công
    } // Nếu vượt qua tất cả các bộ lọc tự động

    console.log("[Moderation] Tự động duyệt thành công.");
    return "approved";
  }
  /**
   * Lưu (Tạo mới hoặc Cập nhật) bình luận vào cơ sở dữ liệu.
   */

  async save() {
    // (Giả định bạn đã có hàm validate() ở đâu đó)
    if (this.id) {
      // Cập nhật (Dùng cho Admin thay đổi content/status)
      const sql = `
UPDATE comments
SET content=?, status=?
WHERE id=?`;
      await db.query(sql, [this.content, this.status, this.id]);
    } else {
      // Tạo mới (Chạy Hybrid Moderation)
      this.status = this.performAutoModeration();

      const safeUserId = parseInt(this.user_id, 10);
      const userIdToInsert = isNaN(safeUserId) ? null : safeUserId;

      const sql = `
INSERT INTO comments 
(article_id, user_id, content, status, created_at)
VALUES (?, ?, ?, ?, NOW())`;
      const [result] = await db.query(sql, [
        this.article_id,
        userIdToInsert,
        this.content,
        this.status,
      ]);
      this.id = result.insertId;
    }
    return this;
  }
  /**
   * Lấy tất cả bình luận ĐÃ DUYỆT cho một bài viết (dùng cho Public view).
   */

  static async findApprovedByArticle(articleId) {
    const [rows] = await db.query(
      `SELECT * FROM comments WHERE article_id = ? AND status = 'approved' ORDER BY created_at DESC`,
      [articleId]
    ); // LƯU Ý: JOIN với bảng users để lấy tên người dùng/avatar
    return rows;
  }
  /**
   * Lấy tất cả bình luận CHỜ DUYỆT (dùng cho Admin Controller)
   */

  static async getPendingComments() {
    const [rows] = await db.query(
      `SELECT * FROM comments WHERE status = 'pending' ORDER BY created_at ASC`
    );
    return rows;
  }
  /**
   * Lấy bình luận bằng ID.
   */

  static async findById(id) {
    const [rows] = await db.query(`SELECT * FROM comments WHERE id = ?`, [id]);
    if (rows.length === 0) return null;
    return new Comment(rows[0]);
  }
}

module.exports = Comment;
