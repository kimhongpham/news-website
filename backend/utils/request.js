// utils/request.js

/**
 * Lấy và parse dữ liệu JSON từ body của request.
 * @param {object} req Đối tượng yêu cầu của Node.js.
 * @returns {Promise<object>} Một Promise chứa dữ liệu JSON đã được parse.
 */
function getRequestBody(req) {
  return new Promise((resolve, reject) => {
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        resolve(JSON.parse(body));
      } catch (error) {
        reject(error);
      }
    });
    req.on("error", (err) => {
      reject(err);
    });
  });
}

module.exports = { getRequestBody };