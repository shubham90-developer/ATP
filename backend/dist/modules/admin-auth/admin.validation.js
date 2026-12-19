"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resetPasswordSchema = exports.forgotPasswordSchema = exports.resendSigninOtpSchema = exports.verifySigninOtpSchema = exports.verifyOtpSchema = exports.changeCredentialsSchema = exports.signinSchema = void 0;
const zod_1 = require("zod");
exports.signinSchema = zod_1.z.object({
    email: zod_1.z.string().trim().toLowerCase().email("Valid email is required"),
    password: zod_1.z.string().min(1, "Password is required"),
});
// Step 1: request an OTP (same payload the old change-credentials endpoint took)
exports.changeCredentialsSchema = zod_1.z
    .object({
    currentPassword: zod_1.z.string().min(1, "Current password is required"),
    newEmail: zod_1.z.string().trim().toLowerCase().email().optional(),
    newPassword: zod_1.z
        .string()
        .min(8, "New password must be at least 8 characters")
        .max(72, "New password must be at most 72 characters") // bcrypt limit
        .optional(),
})
    .refine((v) => v.newEmail || v.newPassword, {
    message: "Provide a new email or a new password",
});
// Step 2: verify the OTP and apply the pending change
exports.verifyOtpSchema = zod_1.z.object({
    otp: zod_1.z
        .string()
        .trim()
        .regex(/^\d{6}$/, "OTP must be a 6-digit code"),
});
// ---- 2-step sign-in + forgot password ----
const emailField = zod_1.z
    .string()
    .trim()
    .toLowerCase()
    .email("Valid email is required");
const otpField = zod_1.z
    .string()
    .trim()
    .regex(/^\d{6}$/, "OTP must be a 6-digit code");
// Sign-in step 2: verify the OTP emailed after a correct password
exports.verifySigninOtpSchema = zod_1.z.object({
    email: emailField,
    otp: otpField,
});
exports.resendSigninOtpSchema = zod_1.z.object({ email: emailField });
exports.forgotPasswordSchema = zod_1.z.object({ email: emailField });
exports.resetPasswordSchema = zod_1.z.object({
    email: emailField,
    otp: otpField,
    newPassword: zod_1.z
        .string()
        .min(8, "New password must be at least 8 characters")
        .max(72, "New password must be at most 72 characters"), // bcrypt limit
});
