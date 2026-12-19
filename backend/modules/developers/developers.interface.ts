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

export interface IDeveloper {
  id: string;
  name: ILocalizedString;
  city: ILocalizedString;
  logo: ILocalizedMedia;
  order: number;
}

export interface IDevelopersSection {
  badge: ILocalizedString;
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  description: ILocalizedString;
  searchPlaceholder: ILocalizedString;
  emptyMessage: ILocalizedString;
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

export interface IDevelopersPage {
  _id: string;
  section: IDevelopersSection;
  developers: IDeveloper[];
}
