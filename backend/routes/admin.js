// const articleController = require('../controllers/articleController');
// const categoryController = require('../controllers/categoryController');
// const userController = require('../controllers/userController');
// // const { verifyToken, getRequestBody } = require('../../utils/helpers');
// const { sendResponse } = require('../../../utils/response');
// const handleAdminRoutes = async (req, res) => {
//     const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
//     const path = parsedUrl.pathname;
//     const method = req.method;
    
//     // Middleware xác thực token
//     const isAuthenticated = await verifyToken(req, res, () => {});
//     if (!isAuthenticated) return true;

//     // Middleware phân quyền admin
//     if (req.user.role !== 'admin') {
//         sendResponse(res, 403, { error: 'Access denied. Admin role required.' });
//         return true;
//     }

//     try {
//         // Route: Tạo bài viết mới
//         if (method === 'POST' && path === '/api/v1/admin/articles') {
//             req.body = await getRequestBody(req);
//             return await articleController.create(req, res);
//         }
//         // Route: Cập nhật bài viết
//         else if (method === 'PUT' && path.match(/\/api\/v1\/admin\/articles\/\d+/)) {
//             const id = path.split('/')[5];
//             req.params = { id };
//             req.body = await getRequestBody(req);
//             // return await articleController.update(req, res);
//             sendResponse(res, 501, { error: 'Chức năng cập nhật chưa được triển khai.' });
//         }
//         // Route: Xóa bài viết
//         else if (method === 'DELETE' && path.match(/\/api\/v1\/admin\/articles\/\d+/)) {
//             const id = path.split('/')[5];
//             req.params = { id };
//             // return await articleController.delete(req, res);
//             sendResponse(res, 501, { error: 'Chức năng xóa chưa được triển khai.' });
//         }
//         // Route: Duyệt bình luận
//         else if (method === 'PUT' && path.match(/\/api\/v1\/admin\/comments\/\d+\/approve/)) {
//             const commentId = path.split('/')[5];
//             req.params = { id: commentId };
//             // return await commentController.approve(req, res);
//             sendResponse(res, 501, { error: 'Chức năng duyệt bình luận chưa được triển khai.' });
//         }
//         // Nếu không khớp với route nào
//         else {
//             return false;
//         }
//     } catch (err) {
//         console.error('Lỗi định tuyến admin:', err);
//         sendResponse(res, 500, { error: 'Internal Server Error' });
//         return true;
//     }
// };

// module.exports = handleAdminRoutes;
