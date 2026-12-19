"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.changeCredentials = exports.requestChangeOtp = exports.me = exports.signin = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const node_crypto_1 = __importDefault(require("node:crypto"));
const admin_model_1 = require("./admin.model");
const admin_validation_1 = require("./admin.validation");
const token_1 = require("../../utils/token");
const mailer_1 = require("../../utils/mailer");
const admin_otp_1 = require("./admin.otp");
const BCRYPT_ROUNDS = 12;
// Compared against when the email doesn't exist, so response time doesn't reveal valid emails.
const DUMMY_HASH = bcryptjs_1.default.hashSync("not-a-real-password", BCRYPT_ROUNDS);
const OTP_VALID_MINUTES = 5;
const OTP_RESEND_COOLDOWN_SECONDS = 30;
const OTP_MAX_ATTEMPTS = 5;
// fields to load when working with a pending OTP
const PENDING_FIELDS = "+password +pendingOtpHash +pendingOtpExpiresAt +pendingOtpSentAt +pendingOtpAttempts +pendingNewEmail +pendingNewPasswordHash";
const zodMessage = (issues) => issues.map((i) => i.message).join("; ");
// HMAC (keyed with JWT_SECRET, bound to the admin id) so a leaked DB row can't be brute-forced offline easily
const hashOtp = (adminId, otp) => node_crypto_1.default
    .createHmac("sha256", process.env.JWT_SECRET ?? "")
    .update(`${adminId}:${otp}`)
    .digest("hex");
const safeEqualHex = (a, b) => {
    const ba = Buffer.from(a, "hex");
    const bb = Buffer.from(b, "hex");
    return ba.length === bb.length && node_crypto_1.default.timingSafeEqual(ba, bb);
};
const clearPending = (admin) => {
    admin.pendingOtpHash = undefined;
    admin.pendingOtpExpiresAt = undefined;
    admin.pendingOtpSentAt = undefined;
    admin.pendingOtpAttempts = 0;
    admin.pendingNewEmail = undefined;
    admin.pendingNewPasswordHash = undefined;
};
const signin = async (req, res) => {
    const parsed = admin_validation_1.signinSchema.safeParse(req.body);
    if (!parsed.success) {
        res
            .status(400)
            .json({ success: false, message: zodMessage(parsed.error.issues) });
        return;
    }
    const { email, password } = parsed.data;
    const admin = await admin_model_1.Admin.findOne({ email }).select("+password +signinOtpSentAt");
    const ok = await bcryptjs_1.default.compare(password, admin?.password ?? DUMMY_HASH);
    if (!admin || !ok || admin.status !== "active") {
        // one generic message for wrong email / wrong password / disabled account
        res
            .status(401)
            .json({ success: false, message: "Invalid email or password" });
        return;
    }
    // STEP 1 of 2-step sign-in: password is correct, so email an OTP.
    // The token is issued only after POST /admin-auth/signin/verify-otp succeeds.
    const otpResult = await (0, admin_otp_1.issueOtp)(admin, "signin");
    if (otpResult === "failed") {
        res.status(500).json({
            success: false,
            message: "Could not send OTP email. Please try again later.",
        });
        return;
    }
    res.json({
        success: true,
        statusCode: 200,
        message: `OTP sent to ${maskEmail(admin.email)}`,
        requiresOtp: true,
        maskedEmail: maskEmail(admin.email),
        expiresInSeconds: admin_otp_1.OTP_VALID_MINUTES * 60,
        resendAfterSeconds: admin_otp_1.OTP_RESEND_COOLDOWN_SECONDS,
    });
};
exports.signin = signin;
const me = async (req, res) => {
    // req.admin is attached by requireAdmin
    res.json({ success: true, data: (0, admin_model_1.toPublicAdmin)(req.admin) });
};
exports.me = me;
/**
 * STEP 1 — POST /admin-auth/change-credentials/request-otp
 * Verifies the current password, stores the pending change and emails a 6-digit OTP
 * to the admin's CURRENT email address.
 */
const requestChangeOtp = async (req, res) => {
    const parsed = admin_validation_1.changeCredentialsSchema.safeParse(req.body);
    if (!parsed.success) {
        res
            .status(400)
            .json({ success: false, message: zodMessage(parsed.error.issues) });
        return;
    }
    const { currentPassword, newEmail, newPassword } = parsed.data;
    const admin = await admin_model_1.Admin.findById(req.admin._id).select(PENDING_FIELDS);
    if (!admin) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
    }
    if (!(await bcryptjs_1.default.compare(currentPassword, admin.password))) {
        res
            .status(400)
            .json({ success: false, message: "Current password is incorrect" });
        return;
    }
    // resend cooldown
    if (admin.pendingOtpSentAt) {
        const waitMs = OTP_RESEND_COOLDOWN_SECONDS * 1000 -
            (Date.now() - admin.pendingOtpSentAt.getTime());
        if (waitMs > 0) {
            res.status(429).json({
                success: false,
                message: `Please wait ${Math.ceil(waitMs / 1000)}s before requesting another OTP`,
            });
            return;
        }
    }
    const emailChanged = !!newEmail && newEmail !== admin.email;
    if (emailChanged) {
        const taken = await admin_model_1.Admin.exists({
            email: newEmail,
            _id: { $ne: admin._id },
        });
        if (taken) {
            res
                .status(409)
                .json({ success: false, message: "That email is already in use" });
            return;
        }
    }
    const otp = String(node_crypto_1.default.randomInt(100000, 1000000));
    admin.pendingOtpHash = hashOtp(String(admin._id), otp);
    admin.pendingOtpExpiresAt = new Date(Date.now() + OTP_VALID_MINUTES * 60_000);
    admin.pendingOtpSentAt = new Date();
    admin.pendingOtpAttempts = 0;
    admin.pendingNewEmail = emailChanged ? newEmail : undefined;
    // hash now so the plaintext password is never stored
    admin.pendingNewPasswordHash = newPassword
        ? await bcryptjs_1.default.hash(newPassword, BCRYPT_ROUNDS)
        : undefined;
    await admin.save();
    try {
        await (0, mailer_1.sendOtpMail)(admin.email, otp, OTP_VALID_MINUTES);
    }
    catch (err) {
        console.error("OTP mail failed:", err);
        clearPending(admin);
        await admin.save();
        res.status(500).json({
            success: false,
            message: "Could not send OTP email. Please try again later.",
        });
        return;
    }
    res.json({
        success: true,
        statusCode: 200,
        message: `OTP sent to ${maskEmail(admin.email)}`,
        expiresInSeconds: OTP_VALID_MINUTES * 60,
        resendAfterSeconds: OTP_RESEND_COOLDOWN_SECONDS,
    });
};
exports.requestChangeOtp = requestChangeOtp;
const maskEmail = (email) => {
    const [user, domain] = email.split("@");
    if (!user || !domain)
        return email;
    return `${user.slice(0, 2)}${"*".repeat(Math.max(user.length - 2, 1))}@${domain}`;
};
/**
 * STEP 2 — PUT /admin-auth/change-credentials   body: { otp }
 * Verifies the OTP and applies the change stored in step 1.
 */
const changeCredentials = async (req, res) => {
    const parsed = admin_validation_1.verifyOtpSchema.safeParse(req.body);
    if (!parsed.success) {
        res
            .status(400)
            .json({ success: false, message: zodMessage(parsed.error.issues) });
        return;
    }
    const { otp } = parsed.data;
    const admin = await admin_model_1.Admin.findById(req.admin._id).select(PENDING_FIELDS);
    if (!admin) {
        res.status(401).json({ success: false, message: "Unauthorized" });
        return;
    }
    if (!admin.pendingOtpHash ||
        !admin.pendingOtpExpiresAt ||
        admin.pendingOtpExpiresAt.getTime() < Date.now()) {
        if (admin.pendingOtpHash) {
            clearPending(admin);
            await admin.save();
        }
        res.status(400).json({
            success: false,
            message: "OTP expired or not requested. Please request a new OTP.",
        });
        return;
    }
    if ((admin.pendingOtpAttempts ?? 0) >= OTP_MAX_ATTEMPTS) {
        clearPending(admin);
        await admin.save();
        res.status(429).json({
            success: false,
            message: "Too many wrong attempts. Please request a new OTP.",
        });
        return;
    }
    if (!safeEqualHex(admin.pendingOtpHash, hashOtp(String(admin._id), otp))) {
        admin.pendingOtpAttempts = (admin.pendingOtpAttempts ?? 0) + 1;
        const left = OTP_MAX_ATTEMPTS - admin.pendingOtpAttempts;
        if (left <= 0)
            clearPending(admin);
        await admin.save();
        res.status(400).json({
            success: false,
            message: left > 0
                ? `Invalid OTP. ${left} attempt${left === 1 ? "" : "s"} left.`
                : "Too many wrong attempts. Please request a new OTP.",
        });
        return;
    }
    // ---- OTP is valid: apply the stored change ----
    if (admin.pendingNewEmail && admin.pendingNewEmail !== admin.email) {
        const taken = await admin_model_1.Admin.exists({
            email: admin.pendingNewEmail,
            _id: { $ne: admin._id },
        });
        if (taken) {
            clearPending(admin);
            await admin.save();
            res
                .status(409)
                .json({ success: false, message: "That email is already in use" });
            return;
        }
        admin.email = admin.pendingNewEmail;
    }
    if (admin.pendingNewPasswordHash) {
        admin.password = admin.pendingNewPasswordHash;
    }
    clearPending(admin);
    // invalidate every token issued before this change; the response carries a fresh one
    admin.credentialsChangedAt = new Date();
    await admin.save();
    const token = (0, token_1.signAdminToken)({ sub: String(admin._id), role: admin.role });
    res.json({
        success: true,
        statusCode: 200,
        message: "Credentials updated successfully",
        token,
        data: (0, admin_model_1.toPublicAdmin)(admin),
    });
};
exports.changeCredentials = changeCredentials;
