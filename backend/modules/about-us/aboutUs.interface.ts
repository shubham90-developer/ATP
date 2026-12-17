export interface ILocalizedString {
  en: string;
  ar: string;
}
export interface IMedia {
  url: string;
  publicId: string;
}
export interface ILocalizedMedia {
  en: IMedia[];
  ar: IMedia[];
}

export interface IHeading {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  titleSuffix: ILocalizedString;
}
export interface ICard {
  number: string;
  title: ILocalizedString;
  text: ILocalizedString;
  icon: string;
}
export interface IStat {
  value: ILocalizedString;
  label: ILocalizedString;
  icon?: string;
}
export interface IImageItem {
  id: string;
  image: ILocalizedMedia;
}
export interface IMethodologyStep extends IImageItem {
  number: string;
  title: ILocalizedString;
  text: ILocalizedString;
  imageSide: "left" | "right";
}
export interface IMember extends IImageItem {
  name: ILocalizedString;
  role: ILocalizedString;
}
export interface ITeamMember extends IMember {
  moveUp: number;
  zoom: number;
}
export interface IAward extends IImageItem {
  year: number;
  by: ILocalizedString;
  title: ILocalizedString;
}
export interface IAboutContent {
  watermark: ILocalizedMedia;
  hero: IHeading & {
    subtitle: ILocalizedString;
    description: ILocalizedString;
    heroImage: ILocalizedMedia;
  };
  globalFootprint: IHeading & {
    locations: { city: ILocalizedString; country: ILocalizedString }[];
  };
  counter: IHeading & { counters: IStat[] };
  methodology: IHeading & { steps: IMethodologyStep[] };
  market: IHeading & {
    quote: ILocalizedString;
    quoteAuthor: ILocalizedString;
    description: ILocalizedString;
    image: ILocalizedMedia;
  };
  whoWeServe: IHeading & { cards: ICard[] };
  quote: { text: ILocalizedString; author: ILocalizedString };
  founder: IHeading & {
    paragraphs: ILocalizedString[];
    name: ILocalizedString;
    role: ILocalizedString;
    imageAlt: ILocalizedString;
    image: ILocalizedMedia;
  };
  leadershipManagement: IHeading & { cards: ICard[] };
  awards: IHeading & {
    totalLabel: ILocalizedString;
    swipeLabel: ILocalizedString;
    items: IAward[];
  };
  leadership: IHeading & { members: IMember[] };
  team: IHeading & {
    buttonLabel: ILocalizedString;
    buttonHref: string;
    members: ITeamMember[];
  };
  successStory: IHeading & { cards: ICard[] };
  faq: IHeading & {
    items: { question: ILocalizedString; answer: ILocalizedString }[];
  };
  homeAbout: IHeading & {
    description: ILocalizedString;
    images: IImageItem[];
    stats: IStat[];
    buttonLabel: ILocalizedString;
    buttonHref: string;
  };
  seo: {
    title: ILocalizedString;
    description: ILocalizedString;
    keywords: { en: string[]; ar: string[] };
    openGraph: {
      title: ILocalizedString;
      description: ILocalizedString;
      type: "website";
    };
  };
}
export interface IAboutUs extends IAboutContent {
  _id: string;
  createdAt?: Date;
  updatedAt?: Date;
}
export const MAX_ITEMS = 30;
export const IMAGE_TARGETS = [
  "watermark",
  "hero.heroImage",
  "market.image",
  "founder.image",
  "methodology.steps",
  "awards.items",
  "leadership.members",
  "team.members",
  "homeAbout.images",
] as const;
export type ImageTarget = (typeof IMAGE_TARGETS)[number];
