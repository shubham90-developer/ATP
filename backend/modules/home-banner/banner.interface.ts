export type Lang = "en" | "ar";

export interface ILocalized<T> {
  en: T;
  ar: T;
}

export type ILocalizedString = ILocalized<string>;

export interface IMedia {
  url: string;
  publicId: string;
}

export type ILocalizedMedia = ILocalized<IMedia[]>;

export interface ICtaButton {
  label: ILocalizedString;
  href: ILocalizedString;
  variant: "primary" | "secondary";
}

export interface IBannerControls {
  play: ILocalizedString;
  pause: ILocalizedString;
  soundOn: ILocalizedString;
  soundOff: ILocalizedString;
}

export interface BannerTextData {
  establishmentYear: ILocalizedString;
  titleRest: ILocalizedString;
  titleHighlight: ILocalizedString;
  intro: ILocalizedString;
  primaryCta: ICtaButton;
  controls: IBannerControls;
}

export interface IBanner extends BannerTextData {
  site: "atp";
  bgImages: ILocalizedMedia;
  bgVideos: ILocalizedMedia;
  posterImage: ILocalizedMedia;
  createdAt?: Date;
  updatedAt?: Date;
}
