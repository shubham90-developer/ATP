"use client";

/* eslint-disable @next/next/no-img-element */
import { useRef, useState } from "react";
import { Fraunces } from "next/font/google";
import { FiPause, FiPlay, FiVolume2, FiVolumeX } from "react-icons/fi";
import { useGetLocationQuery } from "@/store/locationApi";
import { useLanguage } from "@/app/components/LanguageToggle";

const fraunces = Fraunces({ subsets: ["latin"] });

const controlClass =
  "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30 active:scale-95";

export default function TopBanner() {
  const language = useLanguage();
  const { data, isLoading, isFetching, isError, refetch } = useGetLocationQuery(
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

  const ui = (en: string, ar: string) => (language === "ar" ? ar : en);

  if (!data) {
    return (
      <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
        <div className="flex min-h-60 flex-col items-center justify-center gap-4 rounded-t-[28px] bg-[#f3f4f6] p-8 text-center text-gray-600">
          {isLoading || isFetching ? (
            <p role="status">
              {ui("Loading location...", "جارٍ تحميل الموقع...")}
            </p>
          ) : (
            <>
              <p role="alert">
                {isError
                  ? ui(
                      "Unable to load location content.",
                      "تعذر تحميل محتوى الموقع.",
                    )
                  : ui(
                      "Location content is unavailable.",
                      "محتوى الموقع غير متاح.",
                    )}
              </p>
              <button
                type="button"
                onClick={() => {
                  void refetch();
                }}
                className="rounded-full bg-[#290c69] px-6 py-2 text-white"
              >
                {ui("Try again", "حاول مرة أخرى")}
              </button>
            </>
          )}
        </div>
      </section>
    );
  }

  // Both translations and media URLs are supplied by the API.
  const { banner, controls } = data;
  const videoUrl = banner.video[language].url;
  const posterUrl = banner.poster[language].url;
  const hasVideo = Boolean(videoUrl) && failedVideo !== videoUrl;
  const playing = hasVideo && playingUrl === videoUrl;

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      void video.play().catch(() => setPlayingUrl(""));
    } else {
      video.pause();
    }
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
      <div className="relative isolate flex min-h-140 items-end overflow-hidden rounded-t-[28px] rounded-b-none bg-[#34495f] shadow-[0_20px_50px_rgba(15,23,42,0.12)] lg:min-h-146.75 lg:rounded-t-[48px]">
        {/* Cloudinary or original local media URL returned by API */}
        {hasVideo ? (
          <video
            key={videoUrl}
            ref={videoRef}
            src={videoUrl}
            poster={posterUrl || undefined}
            autoPlay
            muted={muted}
            loop
            playsInline
            onPlaying={() => setPlayingUrl(videoUrl)}
            onPause={() => setPlayingUrl("")}
            onEnded={() => setPlayingUrl("")}
            onError={() => {
              setFailedVideo(videoUrl);
              setPlayingUrl("");
            }}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
        ) : posterUrl ? (
          <img
            src={posterUrl}
            alt=""
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
        ) : null}

        <div className="absolute inset-0 -z-10 bg-linear-to-tr from-[#34495f]/90 via-[#1f2937]/45 to-[#111827]/20" />

        <div className="w-full px-6 pb-24 pt-12 text-white sm:px-10 lg:px-16 lg:py-24">
          <h1
            className={`${fraunces.className} mt-5 text-5xl leading-none tracking-tight lg:text-[70px]`}
          >
            <span className="font-light text-white">
              {banner.title[language]}
            </span>{" "}
            <span className="font-semibold text-[#fadf32]">
              {banner.highlightedTitle[language]}
            </span>
          </h1>
          <p className="mt-6 max-w-xl text-base text-white/90 lg:text-lg">
            {banner.description[language]}
          </p>
        </div>

        {hasVideo && (
          <div className="absolute bottom-6 right-6 flex gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={
                (playing ? controls.pauseVideo : controls.playVideo)[language]
              }
              className={controlClass}
            >
              {playing ? <FiPause /> : <FiPlay />}
            </button>
            <button
              type="button"
              onClick={toggleSound}
              aria-label={
                (muted ? controls.soundOn : controls.soundOff)[language]
              }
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
