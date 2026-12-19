export type Language = "en" | "ar";
export type ILocalized<T = string> = Record<Language, T>;
export type ILocalizedString = ILocalized<string>;

export interface IMedia {
  url: string;
  publicId: string;
}

export type ILocalizedMedia = ILocalized<IMedia>;

export interface IBlogArticle {
  slug: string;
  title: ILocalizedString;
  category: ILocalizedString;
  author: ILocalizedString;
  date: string; // YYYY-MM-DD
  readTime: ILocalizedString;
  description: ILocalizedString;
  subtitle: ILocalizedString;
  content: ILocalized<string[]>;
  image: ILocalizedMedia;
  featured: boolean;
  showOnHome: boolean;
  status: "draft" | "published";
  order: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IBlogHeading {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  description: ILocalizedString;
}

export interface IBlogSection {
  home: IBlogHeading & { buttonLabel: ILocalizedString };
  listing: IBlogHeading & { readMoreLabel: ILocalizedString };
  labels: {
    home: ILocalizedString;
    insights: ILocalizedString;
    by: ILocalizedString;
  };
  seo: {
    title: ILocalizedString;
    description: ILocalizedString;
    keywords: ILocalized<string[]>;
    openGraph: {
      title: ILocalizedString;
      description: ILocalizedString;
    };
  };
}

export interface IBlogSectionDocument {
  _id: string;
  section: IBlogSection;
  defaultsSeeded: boolean;
}
