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

export interface ILocationBanner {
  title: ILocalizedString;
  highlightedTitle: ILocalizedString;
  description: ILocalizedString;
  video: ILocalizedMedia;
  poster: ILocalizedMedia;
}

export interface ILocationControls {
  playVideo: ILocalizedString;
  pauseVideo: ILocalizedString;
  soundOn: ILocalizedString;
  soundOff: ILocalizedString;
}

export interface ILocationSeo {
  title: ILocalizedString;
  description: ILocalizedString;
  keywords: { en: string[]; ar: string[] };
  openGraph: {
    title: ILocalizedString;
    description: ILocalizedString;
    type: "website";
  };
}

export interface ILocationContent {
  banner: ILocationBanner;
  controls: ILocationControls;
  seo: ILocationSeo;
}

export interface ILocationPage {
  _id: string;
  section: ILocationContent;
  createdAt?: Date;
  updatedAt?: Date;
}

export type LocationMediaTarget = "video" | "poster";
