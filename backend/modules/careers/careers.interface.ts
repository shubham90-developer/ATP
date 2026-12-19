export type Language = "en" | "ar";
export type ILocalizedString = Record<Language, string>;

export interface IHeading {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
}
export interface ITextItem {
  title: ILocalizedString;
  description: ILocalizedString;
}
export interface ICareersSection {
  banner: IHeading & {
    description: ILocalizedString;
    counters: { value: ILocalizedString; label: ILocalizedString }[];
  };
  hiring: IHeading & {
    steps: ITextItem[];
  };
  listing: { badge: ILocalizedString; title: ILocalizedString };
  details: {
    responsibilitiesTitle: ILocalizedString;
    requirementsTitle: ILocalizedString;
    applyTitle: ILocalizedString;
    applyDescription: ILocalizedString;
    submitLabel: ILocalizedString;
    fields: Record<
      "name" | "email" | "phone" | "linkedin" | "note",
      {
        label: ILocalizedString;
        placeholder: ILocalizedString;
      }
    >;
  };
}
export interface ICareerRole {
  id: string;
  slug: string;
  department: ILocalizedString;
  title: ILocalizedString;
  description: ILocalizedString;
  location: ILocalizedString;
  type: ILocalizedString;
  summary: ILocalizedString;
  responsibilities: ITextItem[];
  requirements: ILocalizedString[];
  status: "draft" | "open" | "closed";
  order: number;
}
export interface ICareersPage {
  _id: string;
  section: ICareersSection;
  roles: ICareerRole[];
}
export type ApplicationStatus =
  | "new"
  | "reviewing"
  | "shortlisted"
  | "rejected"
  | "hired";
export interface ICareerApplication {
  roleId: string;
  roleSlug: string;
  roleTitle: ILocalizedString;
  name: string;
  email: string;
  phone: string;
  linkedin: string;
  note: string;
  language: Language;
  status: ApplicationStatus;
  adminNotes: string;
  createdAt?: Date;
  updatedAt?: Date;
}
