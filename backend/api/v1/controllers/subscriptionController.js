// api/v1/controllers/subscriptionController.js

const Subscription = require('../../../models/Subscription');
const { sendResponse } = require('../../../utils/response');

const subscriptionController = {
    async subscribe(req, res) {
        try {
            const { email } = req.body;
            if (!email) {
                return sendResponse(res, 400, { error: 'Vui lòng nhập địa chỉ email.' });
            }

            const subscription = new Subscription({ email });
            await subscription.save();

            sendResponse(res, 201, { message: 'Bạn đã đăng ký nhận tin thành công.' });
        } catch (err) {
            // Xử lý lỗi khi email đã tồn tại
            if (err.message.includes('Email này đã được đăng ký')) {
                return sendResponse(res, 409, { error: err.message });
            }
            sendResponse(res, 500, { error: err.message });
        }
    }
};

module.exports = subscriptionController;