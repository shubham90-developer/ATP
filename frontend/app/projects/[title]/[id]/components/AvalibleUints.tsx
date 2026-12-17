"use client";

import React, { useState } from "react";
import { Fraunces } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const columns = [
  { key: "community", label: "Community" },
  { key: "property", label: "Property Name" },
  { key: "code", label: "End Unit Code" },
  { key: "status", label: "Status" },
  { key: "type", label: "Unit Type" },
  { key: "bedroom", label: "Bedroom" },
  { key: "view", label: "Unit View" },
] as const;

type Key = (typeof columns)[number]["key"];

// Replace with your real data
const units: Record<Key, string>[] = [
  ["094", "6BHK"],
  ["054", "5BHK"],
  ["173", "6BHK"],
  ["187", "4BHK"],
  ["138", "6BHK"],
].map(([no, bedroom]) => ({
  community: "AlReeman2",
  property: "Fay Alreeman",
  code: `AlReeman2-N5A-V-${no}`,
  status: "Available",
  type: "Villa",
  bedroom,
  view: "Standard B2B",
}));

const AvalibleUints = () => {
  const [search, setSearch] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState<{ key: Key; asc: boolean } | null>(null);

  const rows = units.filter((unit) =>
    Object.values(unit).join(" ").toLowerCase().includes(search.toLowerCase()),
  );
  if (sort) {
    rows.sort(
      (a, b) => a[sort.key].localeCompare(b[sort.key]) * (sort.asc ? 1 : -1),
    );
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const start = (page - 1) * perPage;
  const visible = rows.slice(start, start + perPage);

  const pageButton =
    "rounded-xl border border-gray-200 px-3 py-2 disabled:opacity-40";

  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="overflow-hidden bg-white px-4 py-8 sm:px-6 lg:px-10">
        {/* Top header */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            AL Shamkha
          </p>

          <h2
            className={`${fraunces.className} mt-4 max-w-xl text-3xl font-semibold leading-tight text-[#3f4249] sm:text-[40px]`}
          >
            Available <span className="text-[#290c69]"> Units.</span>
          </h2>
        </div>

        {/* Table */}
        <div className="mt-6 rounded-3xl border border-[#4169e1]/40 bg-white p-4 text-sm text-[#290c69] shadow-xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2">
              Show
              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-xl border border-gray-300 bg-white px-3 py-2"
              >
                {[10, 25, 50].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              entries
            </label>

            <input
              type="search"
              aria-label="Search units"
              placeholder="Search..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-gray-300 px-4 py-2.5 outline-none focus:border-[#4169e1] sm:w-72"
            />
          </div>

          <div className="mt-5 overflow-x-auto rounded-2xl border border-gray-200">
            <table className="w-full whitespace-nowrap text-start">
              <thead className="bg-[#290c69] text-white">
                <tr>
                  {columns.map((col) => (
                    <th
                      key={col.key}
                      aria-sort={
                        sort?.key === col.key
                          ? sort.asc
                            ? "ascending"
                            : "descending"
                          : "none"
                      }
                      className="px-4 py-4 text-start text-xs font-bold tracking-wider"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setSort({
                            key: col.key,
                            asc: sort?.key === col.key ? !sort.asc : true,
                          })
                        }
                      >
                        {col.label} ↕
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visible.map((unit) => (
                  <tr
                    key={unit.code}
                    className="border-t border-gray-200 even:bg-gray-50"
                  >
                    {columns.map((col) => (
                      <td key={col.key} className="px-4 py-4">
                        {col.key === "status" ? (
                          <span className="rounded-full bg-[#290c69] px-3 py-1 text-xs text-white">
                            ● {unit.status}
                          </span>
                        ) : col.key === "bedroom" ? (
                          <span className="rounded-lg border border-[#290c69] bg-[#4169e1]/10 px-2.5 py-1 text-xs font-bold">
                            {unit.bedroom}
                          </span>
                        ) : col.key === "code" ? (
                          <span className="font-mono text-xs font-bold">
                            {unit.code}
                          </span>
                        ) : (
                          unit[col.key]
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
                {visible.length === 0 && (
                  <tr>
                    <td colSpan={columns.length} className="p-6 text-center">
                      No units found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p>
              Showing {rows.length ? start + 1 : 0} to {start + visible.length}{" "}
              of {rows.length} entries
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className={pageButton}
              >
                Previous
              </button>
              <span className="rounded-xl bg-[#290c69] px-4 py-2 font-bold text-white">
                {page}
              </span>
              <button
                type="button"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
                className={pageButton}
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AvalibleUints;
