import React from "react";
import { Fraunces } from "next/font/google";
import { FiMinus, FiPlus } from "react-icons/fi";

const fraunces = Fraunces({ subsets: ["latin"] });

const faqs = [
  {
    question: "How do you help me find the right property?",
    answer:
      "We start by understanding your goals, budget and lifestyle, then shortlist properties that fit and guide you through every viewing and decision.",
  },
  {
    question: "Do you assist with financing and paperwork?",
    answer:
      "Yes. We coordinate with banks and regulated partners and handle the documentation so the transaction stays clear and compliant.",
  },
  {
    question: "Do you work with international buyers?",
    answer:
      "Yes. We support buyers from around the world, including remote viewings, legal guidance and relocation support.",
  },
  {
    question: "What types of properties do you offer?",
    answer:
      "We offer residential and commercial properties, including apartments, villas and off-plan developments.",
  },
  {
    question: "Can I schedule a private viewing?",
    answer:
      "Of course. Contact us and we will arrange a private viewing at a time that suits you.",
  },
  {
    question: "What about post-purchase service?",
    answer:
      "Our support continues after closing, from property management and maintenance to resale and portfolio advice.",
  },
];

const half = Math.ceil(faqs.length / 2);
const columns = [faqs.slice(0, half), faqs.slice(half)];

const Faq = () => {
  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className=" overflow-hidden bg-white px-10 py-10  lg:gap-10 lg:px-20 lg:py-20">
        {/* Heading */}
        <div className="text-center">
          <p className="flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            FAQ
          </p>

          <h2
            className={`${fraunces.className} mt-4 text-3xl font-semibold text-[#3f4249] sm:text-[40px] `}
          >
            Frequently Asked
            <span className="font-semibold text-[#290c69]"> Questions</span>
          </h2>
        </div>

        {/* Questions */}
        <div className="mt-12 grid gap-x-12 lg:mt-16 lg:grid-cols-2">
          {columns.map((column, index) => (
            <ul key={index} className="divide-y divide-[#dcdcdf]">
              {column.map((item) => (
                <li key={item.question}>
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 text-[16px] font-medium text-[#1b1d1f] marker:content-none [&::-webkit-details-marker]:hidden">
                      {item.question}
                      <FiPlus className="shrink-0 text-xl group-open:hidden" />
                      <FiMinus className="hidden shrink-0 text-xl group-open:block" />
                    </summary>
                    <p className="pb-6 pr-10 text-[15px] leading-[1.65] text-[#5f626a]">
                      {item.answer}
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

export default Faq;
