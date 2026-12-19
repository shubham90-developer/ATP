"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { Fraunces } from "next/font/google";
import { FiPause, FiPlay, FiVolume2, FiVolumeX } from "react-icons/fi";
import ThemeBtn from "../components/ThemeBtn";
import { useLanguage } from "@/app/components/LanguageToggle";
import {
  useGetBannersQuery,
  type LocalizedMedia,
  type Localized,
} from "@/store/bannerApi";

const fraunces = Fraunces({ subsets: ["latin"] });

const controlClass =
  "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30 active:scale-95";

export default function HomeBanner() {
  const language = useLanguage();
  const { data, isLoading, isFetching, isError, refetch } = useGetBannersQuery(
    undefined,
    {
      refetchOnMountOrArgChange: 30,
      refetchOnFocus: true,
      refetchOnReconnect: true,
    },
  );

  const videoRef = useRef<HTMLVideoElement>(null);
  const [playingUrl, setPlayingUrl] = useState("");
  const [muted, setMuted] = useState(true);
  const [failedVideo, setFailedVideo] = useState("");
  const banner = data?.[0];

  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);
  const t = (value: Localized | undefined) =>
    value?.[language] || value?.en || "";
  const media = (value: LocalizedMedia | undefined) =>
    value?.[language]?.find((item) => item.url)?.url ||
    value?.en?.find((item) => item.url)?.url ||
    "";

  if (!banner) {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <div className="flex min-h-140 flex-col items-center justify-center gap-4 rounded-[28px] bg-[#34495f] p-6 text-center text-white lg:rounded-[48px]">
          {isLoading || isFetching ? (
            <p role="status">
              {ui("Loading banner...", "جارٍ تحميل المحتوى...")}
            </p>
          ) : (
            <>
              <p role="alert">
                {isError
                  ? ui("Unable to load banner.", "تعذر تحميل المحتوى.")
                  : ui("Banner unavailable.", "المحتوى غير متاح.")}
              </p>
              <button
                type="button"
                className="rounded-full border border-white px-5 py-2"
                onClick={() => {
                  void refetch();
                }}
              >
                {ui("Try again", "حاول مرة أخرى")}
              </button>
            </>
          )}
        </div>
      </section>
    );
  }

  const videoUrl = media(banner.bgVideos);
  const posterUrl = media(banner.posterImage);
  const backgroundUrl = media(banner.bgImages);
  const hasVideo = Boolean(videoUrl) && failedVideo !== videoUrl;
  const playing = hasVideo && playingUrl === videoUrl;
  const imageUrl = backgroundUrl || posterUrl;
  const ctaHref = t(banner.primaryCta.href);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) void video.play().catch(() => setPlayingUrl(""));
    else video.pause();
  };

  const toggleSound = () => {
    const video = videoRef.current;
    if (!video) return;
    const nextMuted = !video.muted;
    video.muted = nextMuted;
    setMuted(nextMuted);
  };

  return (
    <section
      dir={language === "ar" ? "rtl" : "ltr"}
      className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10"
    >
      <div className="relative isolate flex min-h-140 items-end overflow-hidden rounded-[28px] bg-[#34495f] shadow-[0_20px_50px_rgba(15,23,42,0.12)] lg:min-h-146.75 lg:rounded-[48px]">
        {hasVideo ? (
          <video
            key={videoUrl}
            ref={videoRef}
            src={videoUrl}
            poster={posterUrl || backgroundUrl || undefined}
            autoPlay
            muted={muted}
            loop
            playsInline
            onPlaying={() => setPlayingUrl(videoUrl)}
            onPause={() => setPlayingUrl("")}
            onEnded={() => setPlayingUrl("")}
            onTimeUpdate={(e) =>
              setPlayingUrl(e.currentTarget.paused ? "" : videoUrl)
            }
            onError={() => {
              setFailedVideo(videoUrl);
              setPlayingUrl("");
            }}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
        ) : imageUrl ? (
          <img
            src={imageUrl}
            alt=""
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
        ) : null}

        <div className="absolute inset-0 -z-10 bg-linear-to-tr from-[#34495f]/90 via-[#1f2937]/45 to-[#111827]/20" />

        <div className="w-full px-6 pb-24 pt-12 text-white sm:px-10 lg:px-16 lg:py-24">
          <p className="inline-block rounded-full bg-[#290c69] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-white sm:text-[11px]">
            {t(banner.establishmentYear)}
          </p>
          <h1
            className={
              fraunces.className +
              " mt-5 text-5xl leading-none tracking-tight lg:text-[70px]"
            }
          >
            <span className="font-light text-white">
              {t(banner.titleRest)}{" "}
            </span>
            <span className="font-semibold text-[#fadf32]">
              {t(banner.titleHighlight)}
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-base text-white/90 lg:text-lg">
            {t(banner.intro)}
          </p>
          {ctaHref && (
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <ThemeBtn
                text={t(banner.primaryCta.label)}
                href={ctaHref}
                className={
                  banner.primaryCta.variant === "secondary"
                    ? "bg-white text-[#290c69] border border-white"
                    : "backdrop-blur-md text-white border border-white"
                }
              />
            </div>
          )}
        </div>

        {hasVideo && (
          <div className="absolute bottom-6 end-6 flex gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={t(
                playing ? banner.controls.pause : banner.controls.play,
              )}
              className={controlClass}
            >
              {playing ? <FiPause /> : <FiPlay />}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={t(
                muted ? banner.controls.soundOn : banner.controls.soundOff,
              )}
              className={controlClass}
            >
              {muted ? <FiVolumeX /> : <FiVolume2 />}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
