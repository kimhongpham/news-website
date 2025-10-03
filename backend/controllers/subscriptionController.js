const Subscription = require('../models/Subscription');
const { sendResponse } = require('../utils/response');
const ControllerBase = require('./ControllerBase');

class SubscriptionController extends ControllerBase {
    async subscribe(req, res) {
        try {
            const { email } = req.body;
            if (!email) return this.sendResponse(res, 400, { error: "Email required." });

            const subscription = new Subscription({ email });
            await subscription.save();

            this.sendResponse(res, 201, { message: "Subscribed successfully." });
        } catch (err) {
            if (err.message.includes("Email này đã được đăng ký")) return this.sendResponse(res, 409, { error: err.message });
            this.handleError(res, err);
        }
    }
}

module.exports = new SubscriptionController();