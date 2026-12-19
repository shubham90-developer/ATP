import type { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import {
  ContactContent,
  DEFAULT_CONTACT_CONTENT,
  Enquiry,
} from "./enquiry.model";
import {
  CONTACT_CONTENT_ID,
  type EnquirySource,
  type EnquiryStatus,
} from "./enquiry.interface";
import {
  contactContentSchema,
  createEnquirySchema,
  enquirySourceSchema,
  enquiryStatusSchema,
  updateEnquirySchema,
} from "./enquiry.validation";

// Lean reads of pre-existing enquiries do not contain newly added fields.
const withEnquiryDefaults = <
  T extends {
    source?: EnquirySource;
    phone?: string;
    preferredContact?: string;
  },
>(
  item: T,
) => ({
  ...item,
  source: item.source ?? "general",
  phone: item.phone ?? "",
  preferredContact: item.preferredContact ?? "unspecified",
});

export const createEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = createEnquirySchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry",
        errors: parsed.error.flatten(),
      });
    const value = parsed.data;
    // Preserve all previous fields and store contact form submissions in the
    // same collection, without guessing the caller's country code.
    const enquiry = await Enquiry.create(
      "message" in value
        ? {
            name: value.name,
            email: value.email,
            companyName: value.companyName,
            countryCode: "",
            mobile: "",
            phone: value.phone,
            service:
              value.source === "quote" ? "Get a quote" : "General enquiry",
            requirements: value.message,
            source: value.source,
            preferredContact: value.preferredContact,
            language: value.language,
          }
        : value,
    );
    return res.status(201).json({
      success: true,
      message: "Enquiry submitted successfully",
      data: { _id: enquiry._id },
    });
  } catch (error) {
    next(error);
  }
};

export const getEnquiries = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const page = Math.min(
      100000,
      Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1),
    );
    const limit = Math.min(
      100,
      Math.max(1, Number.parseInt(String(req.query.limit || "20"), 10) || 20),
    );
    const filter: {
      status?: EnquiryStatus;
      source?: EnquirySource;
      $or?: Array<{ source: EnquirySource | { $exists: boolean } }>;
    } = {};
    if (req.query.status !== undefined && req.query.status !== "") {
      const status = enquiryStatusSchema.safeParse(req.query.status);
      if (!status.success)
        return res
          .status(400)
          .json({ success: false, message: "Invalid status filter" });
      filter.status = status.data;
    }
    if (req.query.source !== undefined && req.query.source !== "") {
      const source = enquirySourceSchema.safeParse(req.query.source);
      if (!source.success)
        return res
          .status(400)
          .json({ success: false, message: "Invalid source filter" });
      if (source.data === "general") {
        // Old documents without a source are classified as general.
        filter.$or = [{ source: "general" }, { source: { $exists: false } }];
      } else filter.source = source.data;
    }
    const [items, total] = await Promise.all([
      Enquiry.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Enquiry.countDocuments(filter),
    ]);
    return res.json({
      success: true,
      data: items.map(withEnquiryDefaults),
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const getEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!isValidObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid enquiry ID" });
    const item = await Enquiry.findById(req.params.id).lean();
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Enquiry not found" });
    return res.json({ success: true, data: withEnquiryDefaults(item) });
  } catch (error) {
    next(error);
  }
};

export const updateEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!isValidObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid enquiry ID" });
    const parsed = updateEnquirySchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({
        success: false,
        message: "Invalid update",
        errors: parsed.error.flatten(),
      });
    const item = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { $set: parsed.data },
      { returnDocument: "after", runValidators: true },
    );
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Enquiry not found" });
    return res.json({
      success: true,
      message: "Enquiry updated",
      data: withEnquiryDefaults(item),
    });
  } catch (error) {
    next(error);
  }
};

export const deleteEnquiry = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    if (!isValidObjectId(req.params.id))
      return res
        .status(400)
        .json({ success: false, message: "Invalid enquiry ID" });
    const item = await Enquiry.findByIdAndDelete(req.params.id);
    if (!item)
      return res
        .status(404)
        .json({ success: false, message: "Enquiry not found" });
    return res.json({ success: true, message: "Enquiry deleted" });
  } catch (error) {
    next(error);
  }
};

// Public contact content; initialized only if the document does not exist.
export const getContactContent = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const page = await ContactContent.findOneAndUpdate(
      { _id: CONTACT_CONTENT_ID },
      { $setOnInsert: { content: DEFAULT_CONTACT_CONTENT } },
      { upsert: true, returnDocument: "after", runValidators: true },
    ).lean();
    if (!page) throw new Error("Unable to initialize contact content");
    return res.json({ success: true, data: page.content });
  } catch (error) {
    next(error);
  }
};

// Admin sends the entire bilingual content object.
export const updateContactContent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const parsed = contactContentSchema.safeParse(req.body);
    if (!parsed.success)
      return res.status(400).json({
        success: false,
        message: "Invalid contact content",
        errors: parsed.error.issues,
      });
    const page = await ContactContent.findOneAndUpdate(
      { _id: CONTACT_CONTENT_ID },
      { $set: { content: parsed.data } },
      { upsert: true, returnDocument: "after", runValidators: true },
    ).lean();
    if (!page) throw new Error("Unable to save contact content");
    return res.json({
      success: true,
      message: "Contact content updated",
      data: page.content,
    });
  } catch (error) {
    next(error);
  }
};
