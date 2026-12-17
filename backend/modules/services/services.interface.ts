export interface ILocalizedString {
  en: string;
  ar: string;
}
export interface IMedia {
  url: string;
  publicId: string;
}
export interface ILocalizedMedia {
  en: IMedia;
  ar: IMedia;
}
export interface IHeading {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
}
export interface ITextItem {
  title: ILocalizedString;
  text: ILocalizedString;
}
export interface IFaqItem {
  question: ILocalizedString;
  answer: ILocalizedString;
}
export interface ISeo {
  title: ILocalizedString;
  description: ILocalizedString;
  keywords: { en: string[]; ar: string[] };
  openGraph: {
    title: ILocalizedString;
    description: ILocalizedString;
    type: "website";
  };
}

export interface IService {
  slug: string;
  title: ILocalizedString;
  text: ILocalizedString;
  tags: ILocalizedString;
  cardImage: ILocalizedMedia;
  homeImage: ILocalizedMedia;
  showOnHome: boolean;
  homeOrder: number;
  order: number;
  banner: IHeading & { description: ILocalizedString };
  coverage: IHeading & {
    items: ITextItem[];
    image: ILocalizedMedia;
    imageAlt: ILocalizedString;
  };
  whatHelps: IHeading & { items: ITextItem[] };
  howItWorks: IHeading & { steps: ITextItem[] };
  faq: IHeading & { items: IFaqItem[] };
  enquiry: {
    badge: ILocalizedString;
    disciplines: ILocalizedString[];
    needs: ILocalizedString[];
  };
  seo: ISeo;
}

export interface IServicesSection {
  watermark: ILocalizedMedia;
  menu: {
    heading: ILocalizedString;
    viewAll: ILocalizedString;
    label: ILocalizedString;
    title: ILocalizedString;
    cta: ILocalizedString;
    image: ILocalizedMedia;
  };
  banner: IHeading & { description: ILocalizedString };
  listing: IHeading & {
    description: ILocalizedString;
    exploreLabel: ILocalizedString;
    viewAllLabel: ILocalizedString;
  };
  howWeWork: IHeading & { steps: ITextItem[] };
  areas: IHeading & { locations: ILocalizedString[] };
  enquiryForm: IHeading & {
    description: ILocalizedString;
    quoteTitle: ILocalizedString;
    quoteSubtitle: ILocalizedString;
    projectTypes: ILocalizedString[];
    projectStages: ILocalizedString[];
    drawings: ILocalizedString[];
    contactMethods: ILocalizedString[];
    clientImages: ILocalizedMedia[];
    trustedTitle: ILocalizedString;
    trustedText: ILocalizedString;
    labels: Record<string, ILocalizedString>;
  };
  seo: ISeo;
}
export interface IServicesPage {
  _id: string;
  section: IServicesSection;
  services: IService[];
}
