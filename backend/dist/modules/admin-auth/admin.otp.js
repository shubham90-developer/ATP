"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPassword = exports.forgotPassword = exports.resendSigninOtp = exports.verifySigninOtp = exports.issueOtp = exports.OTP_RESEND_COOLDOWN_SECONDS = exports.OTP_VALID_MINUTES = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const node_crypto_1 = __importDefault(require("node:crypto"));
const admin_model_1 = require("./admin.model");
const admin_validation_1 = require("./admin.validation");
const token_1 = require("../../utils/token");
const mailer_1 = require("../../utils/mailer");
exports.OTP_VALID_MINUTES = 5;
exports.OTP_RESEND_COOLDOWN_SECONDS = 30;
const OTP_MAX_ATTEMPTS = 5;
const BCRYPT_ROUNDS = 12;
const PURPOSES = {
    signin: {
        heading: "Admin sign-in verification",
        action: "sign in to your admin account",
    },
    reset: {
        heading: "Reset your admin password",
        action: "reset your admin password",
    },
};
const fields = (kind) => ({
    hash: `${kind}OtpHash`,
    expiresAt: `${kind}OtpExpiresAt`,
    sentAt: `${kind}OtpSentAt`,
    attempts: `${kind}OtpAttempts`,
});
// fields to load when working with a pending OTP of this kind
const selectFor = (kind) => {
    const f = fields(kind);
    return `+${f.hash} +${f.expiresAt} +${f.sentAt} +${f.attempts}`;
};
const zodMessage = (issues) => issues.map((i) => i.message).join("; ");
// HMAC (keyed with JWT_SECRET, bound to the admin id + purpose) so a code for one flow can't be used in another
const hashOtp = (adminId, kind, otp) => node_crypto_1.default
    .createHmac("sha256", process.env.JWT_SECRET ?? "")
    .update(`${adminId}:${kind}:${otp}`)
    .digest("hex");
const safeEqualHex = (a, b) => {
    const ba = Buffer.from(a, "hex");
    const bb = Buffer.from(b, "hex");
    return ba.length === bb.length && node_crypto_1.default.timingSafeEqual(ba, bb);
};
const clearOtp = (admin, kind) => {
    const f = fields(kind);
    admin[f.hash] = undefined;
    admin[f.expiresAt] = undefined;
    admin[f.sentAt] = undefined;
    admin[f.attempts] = 0;
};
/**
 * Creates an OTP, stores its hash on the admin and emails it.
 * Returns "cooldown" when one was sent less than OTP_RESEND_COOLDOWN_SECONDS ago
 * (that earlier OTP is still valid, so nothing new is sent).
 * The admin must be loaded with `+<kind>OtpSentAt` selected.
 */
const issueOtp = async (admin, kind) => {
    const f = fields(kind);
    const sentAt = admin[f.sentAt];
    if (sentAt &&
        Date.now() - sentAt.getTime() < exports.OTP_RESEND_COOLDOWN_SECONDS * 1000) {
        return "cooldown";
    }
    const otp = String(node_crypto_1.default.randomInt(100000, 1000000));
    admin[f.hash] = hashOtp(String(admin._id), kind, otp);
    admin[f.expiresAt] = new Date(Date.now() + exports.OTP_VALID_MINUTES * 60_000);
    admin[f.sentAt] = new Date();
    admin[f.attempts] = 0;
    await admin.save();
    try {
        await (0, mailer_1.sendOtpMail)(admin.email, otp, exports.OTP_VALID_MINUTES, PURPOSES[kind]);
    }
    catch (err) {
        console.error(`${kind} OTP mail failed:`, err);
        clearOtp(admin, kind);
        await admin.save();
        return "failed";
    }
    return "sent";
};
exports.issueOtp = issueOtp;
/**
 * Checks a submitted OTP against the stored one.
 * Returns an error response to send, or null when the OTP is valid
 * (the caller then applies its action and clears the OTP).
 */
const checkOtp = async (admin, kind, otp) => {
    const f = fields(kind);
    const hash = admin[f.hash];
    const expiresAt = admin[f.expiresAt];
    if (!hash || !expiresAt || expiresAt.getTime() < Date.now()) {
        if (hash) {
            clearOtp(admin, kind);
            await admin.save();
        }
        return {
            status: 400,
            message: "OTP expired or not requested. Please request a new OTP.",
        };
    }
    if ((admin[f.attempts] ?? 0) >= OTP_MAX_ATTEMPTS) {
        clearOtp(admin, kind);
        await admin.save();
        return {
            status: 429,
            message: "Too many wrong attempts. Please request a new OTP.",
        };
    }
    if (!safeEqualHex(hash, hashOtp(String(admin._id), kind, otp))) {
        admin[f.attempts] = (admin[f.attempts] ?? 0) + 1;
        const left = OTP_MAX_ATTEMPTS - admin[f.attempts];
        if (left <= 0)
            clearOtp(admin, kind);
        await admin.save();
        return {
            status: 400,
            message: left > 0
                ? `Invalid OTP. ${left} attempt${left === 1 ? "" : "s"} left.`
                : "Too many wrong attempts. Please request a new OTP.",
        };
    }
    return null;
};
/**
 * SIGN-IN STEP 2 — POST /admin-auth/signin/verify-otp   body: { email, otp }
 * The token is issued only if the OTP is valid.
 */
const verifySigninOtp = async (req, res) => {
    const parsed = admin_validation_1.verifySigninOtpSchema.safeParse(req.body);
    if (!parsed.success) {
        res
            .status(400)
            .json({ success: false, message: zodMessage(parsed.error.issues) });
        return;
    }
    const { email, otp } = parsed.data;
    const admin = await admin_model_1.Admin.findOne({ email }).select(selectFor("signin"));
    if (!admin || admin.status !== "active") {
        // same message as an expired OTP so valid emails aren't revealed
        res.status(400).json({
            success: false,
            message: "OTP expired or not requested. Please request a new OTP.",
        });
        return;
    }
    const problem = await checkOtp(admin, "signin", otp);
    if (problem) {
        res
            .status(problem.status)
            .json({ success: false, message: problem.message });
        return;
    }
    // OTP is valid: use it up and sign the admin in
    clearOtp(admin, "signin");
    await admin.save();
    const token = (0, token_1.signAdminToken)({ sub: String(admin._id), role: admin.role });
    res.json({
        success: true,
        statusCode: 200,
        message: "Login successful",
        token,
        data: (0, admin_model_1.toPublicAdmin)(admin),
    });
};
exports.verifySigninOtp = verifySigninOtp;
/**
 * POST /admin-auth/signin/resend-otp   body: { email }
 * Only does something while a sign-in OTP is pending (i.e. after a correct password),
 * so it can't be used to spam emails to arbitrary addresses.
 */
const resendSigninOtp = async (req, res) => {
    const parsed = admin_validation_1.resendSigninOtpSchema.safeParse(req.body);
    if (!parsed.success) {
        res
            .status(400)
            .json({ success: false, message: zodMessage(parsed.error.issues) });
        return;
    }
    const { email } = parsed.data;
    const admin = await admin_model_1.Admin.findOne({ email }).select(selectFor("signin"));
    const generic = () => res.json({
        success: true,
        statusCode: 200,
        message: "If a sign-in is pending, a new OTP has been sent.",
        resendAfterSeconds: exports.OTP_RESEND_COOLDOWN_SECONDS,
    });
    const pending = admin ? admin.signinOtpHash : undefined;
    if (!admin || admin.status !== "active" || !pending) {
        generic();
        return;
    }
    const result = await (0, exports.issueOtp)(admin, "signin");
    if (result === "failed") {
        res.status(500).json({
            success: false,
            message: "Could not send OTP email. Please try again later.",
        });
        return;
    }
    generic();
};
exports.resendSigninOtp = resendSigninOtp;
/**
 * FORGOT PASSWORD STEP 1 — POST /admin-auth/forgot-password   body: { email }
 * Same response whether or not the account exists (no email enumeration).
 */
const forgotPassword = async (req, res) => {
    const parsed = admin_validation_1.forgotPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
        res
            .status(400)
            .json({ success: false, message: zodMessage(parsed.error.issues) });
        return;
    }
    const { email } = parsed.data;
    const generic = () => res.json({
        success: true,
        statusCode: 200,
        message: "If an account with this email exists, an OTP has been sent.",
        resendAfterSeconds: exports.OTP_RESEND_COOLDOWN_SECONDS,
    });
    const admin = await admin_model_1.Admin.findOne({ email }).select(selectFor("reset"));
    if (!admin || admin.status !== "active") {
        generic();
        return;
    }
    const result = await (0, exports.issueOtp)(admin, "reset");
    if (result === "failed") {
        res.status(500).json({
            success: false,
            message: "Could not send OTP email. Please try again later.",
        });
        return;
    }
    generic();
};
exports.forgotPassword = forgotPassword;
/**
 * FORGOT PASSWORD STEP 2 — POST /admin-auth/reset-password   body: { email, otp, newPassword }
 */
const resetPassword = async (req, res) => {
    const parsed = admin_validation_1.resetPasswordSchema.safeParse(req.body);
    if (!parsed.success) {
        res
            .status(400)
            .json({ success: false, message: zodMessage(parsed.error.issues) });
        return;
    }
    const { email, otp, newPassword } = parsed.data;
    const admin = await admin_model_1.Admin.findOne({ email }).select(`+password ${selectFor("reset")} ${selectFor("signin")}`);
    if (!admin || admin.status !== "active") {
        res.status(400).json({
            success: false,
            message: "OTP expired or not requested. Please request a new OTP.",
        });
        return;
    }
    const problem = await checkOtp(admin, "reset", otp);
    if (problem) {
        res
            .status(problem.status)
            .json({ success: false, message: problem.message });
        return;
    }
    if (await bcryptjs_1.default.compare(newPassword, admin.password)) {
        res.status(400).json({
            success: false,
            message: "New password must be different from the current one",
        });
        return;
    }
    admin.password = await bcryptjs_1.default.hash(newPassword, BCRYPT_ROUNDS);
    // invalidate every token issued before the reset
    admin.credentialsChangedAt = new Date();
    clearOtp(admin, "reset");
    clearOtp(admin, "signin");
    await admin.save();
    res.json({
        success: true,
        statusCode: 200,
        message: "Password reset successfully. Please sign in.",
    });
};
exports.resetPassword = resetPassword;
