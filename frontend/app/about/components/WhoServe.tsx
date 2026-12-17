import React from "react";
import { Fraunces } from "next/font/google";
import { LuCompass, LuDiamond, LuHandshake, LuShield } from "react-icons/lu";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const audiences = [
  {
    number: "01",
    title: "High-Net-Worth Individuals",
    text: "Private clients who value discretion, structure, and relationships measured in decades rather than transactions.",
    icon: LuDiamond,
  },
  {
    number: "02",
    title: "Regional & International Investors",
    text: "Investors seeking exposure to the UAE market through data-driven yield analysis, capital appreciation planning, and clearly defined exit strategies.",
    icon: LuCompass,
  },
  {
    number: "03",
    title: "Business Owners & Entrepreneurs",
    text: "Business owners structuring commercial acquisitions, relocations, and compliant transactions through regulated partners.",
    icon: LuHandshake,
  },
  {
    number: "04",
    title: "Corporate Clients & Executives",
    text: "Organizations and executives requiring coordinated, end-to-end real estate and relocation support.",
    icon: LuShield,
  },
  {
    number: "05",
    title: "Strategic Development Partners",
    text: "Developers and institutions partnering on curated distribution strategies and long-term development projects.",
    icon: LuHandshake,
  },
];

const WhoServe = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className=" overflow-hidden bg-white px-10 py-10  lg:gap-10 lg:px-20 lg:py-20">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
          Who We Serve
        </p>

        <h2
          className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] max-w-170`}
        >
          Built for Discerning {""}
          <span className="font-semibold text-[#290c69]"> Abu Dhabi</span>
          {""} Owners.
        </h2>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:mt-10 lg:grid-cols-4">
          {audiences.map((item) => {
            const Icon = item.icon;

            return (
              <article
                key={item.number}
                className="rounded-[28px] bg-[#f2f3f5] p-5 lg:p-5.5"
              >
                <p className="text-[9px] font-semibold tracking-[0.3em] text-[#8a8d94]">
                  {item.number}
                </p>

                <span className="mt-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#e1e4e8] text-[17px] text-[#3b4a63]">
                  <Icon />
                </span>

                <h3 className="mt-4 text-[20px] font-semibold leading-[1.15] tracking-[-0.01em] text-[#1b1d1f] lg:text-[22px]">
                  {item.title}
                </h3>

                <p className="mt-3.5 text-[12px] leading-[1.55] text-[#5f626a]">
                  {item.text}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhoServe;
