"use client";

import React from "react";
import {
  useAboutContent,
  withAboutContent,
} from "@/app/about/lib/useAboutContent";
import { Fraunces } from "next/font/google";
import { FiMinus, FiPlus } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });

const Faq = () => {
  const { content, t } = useAboutContent();
  const section = content.faq;
  const faqs = section.items;
  const half = Math.ceil(faqs.length / 2);
  const columns = [faqs.slice(0, half), faqs.slice(half)];
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className=" overflow-hidden bg-white px-10 py-10  lg:gap-10 lg:px-20 lg:py-20">
        {/* Heading */}
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(section.badge)}
          </p>

          <h2
            className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] `}
          >
            {t(section.title)}{" "}
            <span className="font-semibold text-[#290c69]">
              {t(section.highlightedTitle)}
            </span>
            {t(section.titleSuffix) && <> {t(section.titleSuffix)}</>}
          </h2>
        </div>

        {/* Questions */}
        <div className="mt-12 grid gap-x-12 lg:mt-16 lg:grid-cols-2">
          {columns.map((column, index) => (
            <ul key={index} className="divide-y divide-[#dcdcdf]">
              {column.map((item, rowIndex) => (
                <li key={rowIndex}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[16px] font-medium text-[#1b1d1f] marker:content-none [&::-webkit-details-marker]:hidden">
                      {t(item.question)}
                      <FiPlus className="shrink-0 text-xl group-open:hidden" />
                      <FiMinus className="hidden shrink-0 text-xl group-open:block" />
                    </summary>
                    <p className="pb-6 pr-10 text-[15px] leading-[1.65] text-[#5f626a]">
                      {t(item.answer)}
                    </p>
                  </details>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </section>
  );
};

export default withAboutContent(Faq);
