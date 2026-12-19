"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.adminAuthRouter = void 0;
const express_1 = require("express");
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const auth_1 = require("../../middlewares/auth");
const admin_controller_1 = require("./admin.controller");
const admin_otp_1 = require("./admin.otp");
const router = (0, express_1.Router)();
// brute-force protection: 10 attempts / 15 min / IP
const signinLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts, try again later" },
});
// OTP email requests: 5 / 10 min / IP (prevents email spamming)
const otpRequestLimiter = (0, express_rate_limit_1.default)({
    windowMs: 10 * 60 * 1000,
    limit: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        message: "Too many OTP requests, try again later",
    },
});
// OTP verification: 10 / 15 min / IP
const otpVerifyLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: "Too many attempts, try again later" },
});
// 2-step sign-in: step 1 checks the password and emails an OTP, step 2 verifies the OTP and returns the token
router.post("/signin", signinLimiter, admin_controller_1.signin);
router.post("/signin/verify-otp", otpVerifyLimiter, admin_otp_1.verifySigninOtp);
router.post("/signin/resend-otp", otpRequestLimiter, admin_otp_1.resendSigninOtp);
// forgot password (public): step 1 emails an OTP, step 2 verifies it and sets the new password
router.post("/forgot-password", otpRequestLimiter, admin_otp_1.forgotPassword);
router.post("/reset-password", otpVerifyLimiter, admin_otp_1.resetPassword);
router.get("/me", auth_1.requireAdmin, admin_controller_1.me);
// step 1: verify current password, email an OTP
router.post("/change-credentials/request-otp", auth_1.requireAdmin, otpRequestLimiter, admin_controller_1.requestChangeOtp);
// step 2: verify OTP, apply the change
router.put("/change-credentials", auth_1.requireAdmin, otpVerifyLimiter, admin_controller_1.changeCredentials);
exports.adminAuthRouter = router;
