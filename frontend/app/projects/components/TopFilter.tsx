import React from "react";
import { Manrope } from "next/font/google";

const manrope = Manrope({ subsets: ["latin"] });

type TopFilterProps = {
  items: { key: string; label: string }[];
  label: string;
  active: string;
  onChange: (item: string) => void;
};

const TopFilter = ({ items, label, active, onChange }: TopFilterProps) => {
  return (
    <section className="py-10">
      <div className={manrope.className}>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
          {label}
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5 border-b border-gray-200 pb-5">
          {items.map((item) => {
            const isActive = item.key === active;

            return (
              <button
                key={item.key}
                type="button"
                aria-pressed={isActive}
                onClick={() => onChange(item.key)}
                className={`h-7.5 cursor-pointer rounded-full border px-4 text-[11px] font-bold uppercase tracking-[0.06em] transition ${
                  isActive
                    ? "border-[#2f4560] bg-[#2f4560] text-white shadow-[0_8px_20px_rgba(47,69,96,0.25)]"
                    : "border-[#cfd0d8] bg-white text-[#1b1d1f] hover:border-[#2f4560]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default TopFilter;
