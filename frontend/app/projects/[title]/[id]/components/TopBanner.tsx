"use client";
/* eslint-disable @next/next/no-img-element */

import { useProjectContent } from "@/app/projects/lib/useProjectsContent";
import React, { useRef, useState } from "react";
import { Fraunces } from "next/font/google";
import { FiPause, FiPlay, FiVolume2, FiVolumeX } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });

const controlClass =
  "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30 active:scale-95";

const badgeColors = {
  blue: "bg-blue-100 text-blue-700",
  green: "bg-green-100 text-green-700",
  yellow: "bg-yellow-100 text-yellow-700",
  purple: "bg-purple-100 text-purple-700",
  red: "bg-red-100 text-red-700",
  gray: "bg-gray-100 text-gray-700",
};
const TopBanner = () => {
  const { section, project, t, img } = useProjectContent();
  const content = project.banner;
  const videoUrl = img(content.video) || img(project.video);
  const poster = img(content.poster) || img(project.image);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused) video.play().catch(() => setPlaying(false));
    else video.pause();
  };

  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10">
      <div className="relative isolate flex min-h-140 items-end overflow-hidden rounded-t-[28px] rounded-b-none bg-[#34495f] shadow-[0_20px_50px_rgba(15,23,42,0.12)] lg:min-h-146.75 lg:rounded-t-[48px]">
        {/* Background video */}
        {videoUrl ? (
          <video
            key={videoUrl}
            ref={videoRef}
            src={videoUrl}
            poster={poster || undefined}
            autoPlay
            muted={muted}
            loop
            playsInline
            onPlaying={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            // Sync the icon if the video started before the page was ready
            onTimeUpdate={(e) => setPlaying(!e.currentTarget.paused)}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
        ) : poster ? (
          <img
            src={poster}
            alt={t(project.title)}
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />
        ) : null}

        {/* Overlay */}
        <div className="absolute inset-0 -z-10 bg-linear-to-tr from-[#34495f]/90 via-[#1f2937]/45 to-[#111827]/20" />

        {/* Content */}
        <div className="w-full px-6 pb-24 pt-12 text-white sm:px-10 lg:px-16 lg:py-24">
          {t(content.badge) && (
            <p className="text-xs font-bold uppercase tracking-widest">
              {t(content.badge)}
            </p>
          )}
          <h1
            className={`${fraunces.className} mt-5 text-5xl leading-none tracking-tight lg:text-[70px]`}
          >
            <span className="font-light text-white">{t(content.title)}</span>{" "}
            <span className="font-semibold text-[#fadf32]">
              {t(content.highlightedTitle)}
            </span>
          </h1>

          <p className="mt-6 text-base mb-5 text-white/90 lg:text-lg max-w-xl">
            {t(content.description)}
          </p>

          <div className="flex flex-wrap items-center gap-2">
            {content.badges.map((badge, index) => (
              <span
                key={index}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${badgeColors[badge.color]}`}
              >
                {t(badge.label)}
              </span>
            ))}
          </div>
        </div>

        {/* Video controls */}
        {videoUrl && (
          <div className="absolute bottom-6 right-6 flex gap-3">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={t(
                playing
                  ? section.controls.pauseVideo
                  : section.controls.playVideo,
              )}
              className={controlClass}
            >
              {playing ? <FiPause /> : <FiPlay />}
            </button>

            <button
              type="button"
              onClick={() => setMuted(!muted)}
              aria-label={t(
                muted ? section.controls.soundOn : section.controls.soundOff,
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
};

export default TopBanner;
