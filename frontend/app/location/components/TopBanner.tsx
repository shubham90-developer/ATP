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
            <span className="font-light text-white">We Take Care of </span>{" "}
            <span className="font-semibold text-[#fadf32]">your estate</span>
          </h1>

          <p className="mt-6 text-base text-white/90 lg:text-lg max-w-xl">
            The capital of the UAE, Abu Dhabi is a city with heart. A place that
            has drawn people from all over the world with its natural beauty,
            vibrant cultural scene, inspiring heritage and dynamic business
            landscape. A place that people love to call home.
          </p>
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
