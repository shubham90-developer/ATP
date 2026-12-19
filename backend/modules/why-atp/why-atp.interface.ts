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

export interface IWhyAtpBanner {
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  description: ILocalizedString;
  video: ILocalizedMedia;
  poster: ILocalizedMedia;
}

export interface IWhyAtpControls {
  playVideo: ILocalizedString;
  pauseVideo: ILocalizedString;
  soundOn: ILocalizedString;
  soundOff: ILocalizedString;
}

export interface IWhyAtpSeo {
  title: ILocalizedString;
  description: ILocalizedString;
  keywords: { en: string[]; ar: string[] };
  openGraph: {
    title: ILocalizedString;
    description: ILocalizedString;
    type: "website";
  };
}

export type WhyAtpIcon = "FiAward" | "FiUsers" | "FiTarget" | "FiBriefcase";

export interface IWhyAtpPoint {
  id: string;
  icon: WhyAtpIcon;
  title: ILocalizedString;
  description: ILocalizedString;
}

export interface IWhyAtpSection {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  image: ILocalizedMedia;
  imageAlt: ILocalizedString;
  points: IWhyAtpPoint[];
}

export interface IWhyAtpContent {
  banner: IWhyAtpBanner;
  controls: IWhyAtpControls;
  whyChooseUs: IWhyAtpSection;
  seo: IWhyAtpSeo;
}

export interface IWhyAtpPage {
  _id: string;
  section: IWhyAtpContent;
  createdAt?: Date;
  updatedAt?: Date;
}

export type WhyAtpMediaTarget = "video" | "poster" | "image";
