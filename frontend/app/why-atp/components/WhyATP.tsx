import React from "react";
import Image from "next/image";
import { FiAward, FiUsers, FiTarget, FiBriefcase } from "react-icons/fi";
import { Fraunces, Manrope } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const POINTS = [
  {
    icon: FiAward,
    title: "We've Earned a Reputation for Excellence",
    desc: "We have built a strong reputation by consistently delivering high-quality services, maintaining professional standards, and exceeding client expectations through trust, transparency, and dedication.",
  },
  {
    icon: FiUsers,
    title: "We Build Partnerships",
    desc: "We believe in building long-term partnerships based on trust, collaboration, and mutual respect. Our client-focused approach helps create lasting relationships and shared success.",
  },
  {
    icon: FiTarget,
    title: "Guided by Commitment",
    desc: "Our commitment to excellence drives everything we do. We focus on understanding client needs, providing reliable solutions, and delivering results with integrity and professionalism.",
  },
  {
    icon: FiBriefcase,
    title: "A Team of Professionals",
    desc: "Our experienced team brings together knowledge, expertise, and dedication to deliver effective solutions. We work collaboratively to ensure quality service and complete client satisfaction.",
  },
];

const WhyATP = () => {
  return (
    <section
      className={`${manrope.className} mx-auto w-full max-w-screen-2xl px-4 sm:px-6 lg:px-10`}
    >
      <div className="bg-white px-5 py-10 sm:px-10 lg:px-20 lg:py-16">
        {/* soft background glows */}
        <div className="pointer-events-none absolute -left-24 top-10 h-72 w-72 rounded-full bg-[#1e1b6e]/10 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-[#f5b740]/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-7xl items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] ">
          {/* ---------- Left ---------- */}
          <div className="lg:sticky lg:top-24">
            <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#290c69]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
              Why Choose Us
            </p>

            <h2
              className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] `}
            >
              Real Estate General{" "}
              <span className="font-semibold text-[#290c69]"> Maintenance</span>
            </h2>

            <div className="relative mt-8">
              <div className="absolute -inset-2 rounded-4xl bg-linear-to-br from-[#f5b740]/60 to-[#1e1b6e]/30 blur-xl" />
              <div className="relative overflow-hidden rounded-3xl border-4 border-white shadow-2xl">
                <Image
                  src="/img/why/1.webp"
                  alt="We take care of your estate"
                  width={600}
                  height={600}
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* ---------- Right ---------- */}
          <div className="grid gap-5 sm:grid-cols-2">
            {POINTS.map(({ icon: Icon, title, desc }, i) => (
              <div
                key={title}
                className={`group relative overflow-hidden rounded-3xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-[#1e1b6e]/30 hover:shadow-xl ${
                  i % 2 === 1 ? "sm:mt-8" : ""
                }`}
              >
                {/* big faded number */}
                <span className="absolute right-4 top-2 text-6xl font-extrabold text-slate-100 transition group-hover:text-[#f5b740]/30">
                  0{i + 1}
                </span>

                <span className="relative flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-[#1e1b6e] to-[#5b4de0] text-white shadow-lg shadow-[#1e1b6e]/30 transition group-hover:scale-110">
                  <Icon size={22} />
                </span>

                <h3 className="relative mt-5 text-lg font-semibold text-slate-900">
                  {title}
                </h3>
                <p className="relative mt-2 text-sm leading-relaxed text-slate-600">
                  {desc}
                </p>

                {/* bottom accent line */}
                <span className="absolute bottom-0 left-0 h-1 w-0 bg-linear-to-r from-[#f5b740] to-[#1e1b6e] transition-all duration-500 group-hover:w-full" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default WhyATP;
