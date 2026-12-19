"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendOtpMail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
let transporter = null;
// Keep existing SMTP configuration and connection reuse unchanged.
const getTransporter = () => {
    if (transporter)
        return transporter;
    const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
    if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
        throw new Error("SMTP_HOST, SMTP_USER and SMTP_PASS must be set in .env");
    }
    const port = Number(SMTP_PORT ?? 587);
    transporter = nodemailer_1.default.createTransport({
        host: SMTP_HOST,
        port,
        secure: port === 465, // 465 = SSL, 587 = STARTTLS
        auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
    return transporter;
};
const DEFAULT_PURPOSE = {
    heading: "Verify your admin account change",
    action: "confirm your email/password change",
};
const BRAND_NAME = "Al Tharwaneya";
const ADMIN_NAME = "ATP Admin";
const BRAND_COLOR = "#290c69";
const ACCENT_COLOR = "#d4af37";
const escapeHtml = (value) => value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
// Optional: set MAIL_LOGO_URL to a publicly accessible HTTPS URL for the
// ATP logo (e.g. its uploaded Cloudinary URL). Text branding remains visible
// even when email clients block images or this variable is not configured.
const getMailLogo = () => {
    const value = process.env.MAIL_LOGO_URL?.trim();
    if (!value)
        return undefined;
    try {
        const url = new URL(value);
        if (url.protocol === "https:" && !url.username && !url.password) {
            return url.href;
        }
    }
    catch {
        // Invalid optional image URL must not stop OTP delivery.
    }
    return undefined;
};
const sendOtpMail = async (to, otp, validMinutes, purpose = DEFAULT_PURPOSE) => {
    const logo = getMailLogo();
    const safeHeading = escapeHtml(purpose.heading);
    const safeAction = escapeHtml(purpose.action);
    const safeOtp = escapeHtml(otp);
    const validity = `${validMinutes} ${validMinutes === 1 ? "minute" : "minutes"}`;
    const safeValidity = escapeHtml(validity);
    const year = new Date().getFullYear();
    await getTransporter().sendMail({
        // Keep the authenticated/verified SMTP sender. Change MAIL_FROM in .env
        // if the previous audit branding is still present in the display name.
        from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
        to,
        subject: `${ADMIN_NAME} | ${purpose.heading}`,
        // Plain-text alternative for email clients that do not render HTML.
        text: [
            BRAND_NAME.toUpperCase(),
            ADMIN_NAME,
            "",
            purpose.heading,
            `Use the following one-time password to ${purpose.action}:`,
            "",
            otp,
            "",
            `This code expires in ${validity}.`,
            "Do not share this code with anyone.",
            "If you did not request this code, do not use it. Review your account security.",
            "",
            "Regards,",
            "ATP Admin Security Team",
            "",
            `© ${year} ${BRAND_NAME}. All rights reserved.`,
            "This is an automated security email. Please do not reply.",
        ].join("\n"),
        // Use table-based layout and inline styling for email client
        // compatibility (Gmail, Outlook and mobile mail apps).
        html: `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${ADMIN_NAME} verification code</title>
</head>
<body style="margin:0;padding:0;background:#f3f2f7;font-family:Arial,Helvetica,sans-serif;color:#20202a;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">
    Verify your ATP admin account securely with your one-time code.
  </div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f3f2f7;">
    <tr>
      <td align="center" style="padding:32px 16px;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
          style="max-width:520px;background:#ffffff;border:1px solid #e7e4ef;border-radius:16px;overflow:hidden;">
          <tr>
            <td align="center" bgcolor="${BRAND_COLOR}"
              style="background:${BRAND_COLOR};padding:26px 24px;border-bottom:4px solid ${ACCENT_COLOR};">
              ${logo ? `<img src="${escapeHtml(logo)}" alt="Al Tharwaneya" width="138" style="display:block;width:138px;max-width:100%;height:auto;margin:0 auto 12px;border:0;">` : ""}
              <div style="color:#ffffff;font-size:22px;font-weight:bold;letter-spacing:1px;line-height:1.4;">AL THARWANEYA</div>
              <div style="color:#e7cf87;font-size:12px;line-height:1.6;letter-spacing:1px;">PROPERTY &amp; GENERAL MAINTENANCE</div>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 28px;">
              <p style="margin:0 0 8px;color:${BRAND_COLOR};font-size:12px;font-weight:bold;letter-spacing:1px;">ATP ADMIN SECURITY</p>
              <h1 style="margin:0 0 16px;font-size:24px;line-height:1.3;color:${BRAND_COLOR};">${safeHeading}</h1>
              <p style="margin:0 0 8px;font-size:15px;line-height:1.6;">Hello Admin,</p>
              <p style="margin:0 0 22px;font-size:15px;line-height:1.6;color:#4b4658;">
                Use the one-time password below to ${safeAction}.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
                style="background:#f5f2fc;border:1px solid #ded4f3;border-radius:10px;">
                <tr>
                  <td align="center" style="padding:20px 12px;">
                    <p style="margin:0 0 10px;color:#665b7c;font-size:12px;">YOUR VERIFICATION CODE</p>
                    <p style="margin:0;color:${BRAND_COLOR};font-size:34px;font-weight:bold;letter-spacing:7px;line-height:1.4;">${safeOtp}</p>
                  </td>
                </tr>
              </table>

              <p style="margin:16px 0 20px;font-size:14px;line-height:1.6;color:#4b4658;">
                This code expires in <strong>${safeValidity}</strong>.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"
                style="background:#fff9ed;border-left:4px solid ${ACCENT_COLOR};">
                <tr>
                  <td style="padding:14px 16px;font-size:13px;line-height:1.6;color:#594820;">
                    <strong>Security reminder</strong><br>
                    Do not share this code with anyone. If you did not request it,
                    do not use it and review your account security.
                  </td>
                </tr>
              </table>

              <p style="margin:24px 0 0;font-size:14px;line-height:1.6;color:#4b4658;">
                Regards,<br>
                <strong>ATP Admin Security Team</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td align="center" style="padding:20px 24px;background:#f8f7fb;border-top:1px solid #e7e4ef;font-size:12px;line-height:1.7;color:#726b80;">
              &copy; ${year} Al Tharwaneya. All rights reserved.<br>
              This is an automated security email. Please do not reply.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`,
    });
};
exports.sendOtpMail = sendOtpMail;
