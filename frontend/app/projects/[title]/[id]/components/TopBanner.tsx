"use client";

import React, { useRef, useState } from "react";
import { Fraunces } from "next/font/google";
import { FiPause, FiPlay, FiVolume2, FiVolumeX } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });

const controlClass =
  "flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-white backdrop-blur-md transition hover:bg-white/30 active:scale-95";

const TopBanner = () => {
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
        <video
          ref={videoRef}
          src="/img/home-banner/1.mp4"
          poster="/img/banner/1.jpg"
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

        {/* Overlay */}
        <div className="absolute inset-0 -z-10 bg-linear-to-tr from-[#34495f]/90 via-[#1f2937]/45 to-[#111827]/20" />

        {/* Content */}
        <div className="w-full px-6 pb-24 pt-12 text-white sm:px-10 lg:px-16 lg:py-24">
          <h1
            className={`${fraunces.className} mt-5 text-5xl leading-none tracking-tight lg:text-[70px]`}
          >
            <span className="font-light text-white">AL </span>{" "}
            <span className="font-semibold text-[#fadf32]">Shamkha </span>
          </h1>

          <p className="mt-6 text-base mb-5 text-white/90 lg:text-lg max-w-xl">
            Family-friendly homes in Al Shamkha with easy access to Abu Dhabi.
          </p>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1.5 text-xs font-semibold text-blue-700">
              Premium
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1.5 text-xs font-semibold text-green-700">
              Active
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-yellow-100 px-3 py-1.5 text-xs font-semibold text-yellow-700">
              Featured
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-3 py-1.5 text-xs font-semibold text-purple-700">
              Verified
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1.5 text-xs font-semibold text-red-700">
              Popular
            </span>

            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-100 px-3 py-1.5 text-xs font-semibold text-gray-700">
              Pending
            </span>
          </div>
        </div>

        {/* Video controls */}
        <div className="absolute bottom-6 right-6 flex gap-3">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={playing ? "Pause video" : "Play video"}
            className={controlClass}
          >
            {playing ? <FiPause /> : <FiPlay />}
          </button>

          <button
            type="button"
            onClick={() => setMuted(!muted)}
            aria-label={muted ? "Turn sound on" : "Turn sound off"}
            className={controlClass}
          >
            {muted ? <FiVolumeX /> : <FiVolume2 />}
          </button>
        </div>
      </div>
    </section>
  );
};

export default TopBanner;
