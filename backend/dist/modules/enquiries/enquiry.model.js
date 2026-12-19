"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ContactContent = exports.DEFAULT_CONTACT_CONTENT = exports.Enquiry = void 0;
const mongoose_1 = require("mongoose");
const enquiry_interface_1 = require("./enquiry.interface");
const enquiry_validation_1 = require("./enquiry.validation");
const enquirySchema = new mongoose_1.Schema({
    name: { type: String, required: true, trim: true, maxlength: 150 },
    companyName: { type: String, trim: true, maxlength: 200, default: "" },
    email: {
        type: String,
        required: true,
        trim: true,
        lowercase: true,
        maxlength: 254,
    },
    // Standard enquiries use countryCode/mobile; contact enquiries use phone.
    // Zod enforces which fields are required before creating a document.
    countryCode: { type: String, trim: true, maxlength: 8, default: "+971" },
    mobile: { type: String, trim: true, maxlength: 25, default: "" },
    phone: { type: String, trim: true, maxlength: 30, default: "" },
    service: { type: String, required: true, trim: true, maxlength: 200 },
    requirements: { type: String, required: true, trim: true, maxlength: 5000 },
    source: { type: String, enum: [...enquiry_interface_1.enquirySources], default: "general" },
    preferredContact: {
        type: String,
        enum: ["unspecified", ...enquiry_interface_1.contactMethods],
        default: "unspecified",
    },
    language: { type: String, enum: ["en", "ar"], default: "en" },
    status: { type: String, enum: [...enquiry_interface_1.enquiryStatuses], default: "new" },
    adminNotes: { type: String, default: "", maxlength: 5000 },
}, { timestamps: true, collection: "enquiries" });
enquirySchema.index({ createdAt: -1 });
enquirySchema.index({ status: 1, createdAt: -1 });
enquirySchema.index({ source: 1, createdAt: -1 });
exports.Enquiry = mongoose_1.models.Enquiry ||
    (0, mongoose_1.model)("Enquiry", enquirySchema);
const t = (en, ar) => ({ en, ar });
const field = (en, ar, placeholder, arPlaceholder) => ({
    label: t(en, ar),
    placeholder: t(placeholder, arPlaceholder),
});
// Initial values come from the supplied ATP ContactUs.tsx, not the settings
// module's old auditing-company defaults. Edit through the admin API.
exports.DEFAULT_CONTACT_CONTENT = {
    banner: {
        badge: t("Contact Us", "اتصل بنا"),
        title: t("Speak with", "تحدث مع"),
        highlightedTitle: t("an advisor.", "مستشار."),
        description: t("Get in touch with ATP for expert real estate advice and professional property services. Our team is always ready to assist you with your inquiries and requirements.", "تواصل مع ATP للحصول على استشارات عقارية متخصصة وخدمات عقارية احترافية. فريقنا مستعد دائماً لمساعدتك في استفساراتك ومتطلباتك."),
    },
    form: {
        fields: {
            name: field("Name", "الاسم", "Your full name", "اسمك الكامل"),
            email: field("Email", "البريد الإلكتروني", "you@example.com", "you@example.com"),
            phone: field("Phone", "الهاتف", "+971 50 000 0000", "+971 50 000 0000"),
            message: field("Message", "الرسالة", "Tell us a little about what you're looking for.", "أخبرنا قليلاً عما تبحث عنه."),
        },
        methodLabel: t("How should we contact you?", "كيف تفضل أن نتواصل معك؟"),
        methods: {
            email: t("Email", "البريد الإلكتروني"),
            phone: t("Phone", "الهاتف"),
            whatsapp: t("WhatsApp", "واتساب"),
        },
        submitLabel: t("Submit Message", "إرسال الرسالة"),
        sendingLabel: t("Sending...", "جارٍ الإرسال..."),
        successMessage: t("Your enquiry has been submitted successfully.", "تم إرسال استفسارك بنجاح."),
        errorMessage: t("Unable to submit your enquiry. Please try again.", "تعذر إرسال استفسارك. يرجى المحاولة مرة أخرى."),
    },
    directLines: {
        title: t("Direct Lines", "وسائل التواصل المباشر"),
        labels: {
            email: t("Email", "البريد الإلكتروني"),
            phone: t("Phone", "الهاتف"),
            whatsapp: t("WhatsApp", "واتساب"),
            office: t("Office", "المكتب"),
            hours: t("Hours", "ساعات العمل"),
        },
        email: "info@atpuae.com",
        phone: "+971 54 139 2060",
        whatsapp: "+971 54 139 2060",
        address: t("F8CW+4M8 - Khalidiyah St - Al Khalidiyah - W9 - Abu Dhabi - United Arab Emirates", "F8CW+4M8 - شارع الخالدية - الخالدية - W9 - أبوظبي - الإمارات العربية المتحدة"),
        officeHours: t("Monday - Saturday : 9:00 Am - 9:00Pm", "الاثنين - السبت: 9 صباحاً - 9 مساءً"),
        googleMapsUrl: "https://www.google.com/maps/search/?api=1&query=F8CW%2B4M8%20Abu%20Dhabi",
    },
};
const contactPageSchema = new mongoose_1.Schema({
    _id: { type: String, default: enquiry_interface_1.CONTACT_CONTENT_ID },
    content: {
        type: mongoose_1.Schema.Types.Mixed,
        required: true,
        validate: (value) => enquiry_validation_1.contactContentSchema.safeParse(value).success,
    },
}, { collection: "atp_contact_content", timestamps: true });
exports.ContactContent = mongoose_1.models.ATPContactContent ||
    (0, mongoose_1.model)("ATPContactContent", contactPageSchema);
