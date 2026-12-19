"use client";

import React, { useState } from "react";
import { useProjectContent } from "@/app/projects/lib/useProjectsContent";
import { Fraunces } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"], style: ["normal", "italic"] });

const columns = [
  { key: "community" },
  { key: "property" },
  { key: "code" },
  { key: "status" },
  { key: "type" },
  { key: "bedroom" },
  { key: "view" },
] as const;

type Key = (typeof columns)[number]["key"];

const AvalibleUints = () => {
  const { project, section, t } = useProjectContent();
  const content = project.availableUnits;
  const table = section.unitTable;
  const [search, setSearch] = useState("");
  const [pageSize, setPerPage] = useState<number | null>(null);
  const perPage =
    pageSize !== null && table.pageSizes.includes(pageSize)
      ? pageSize
      : table.pageSizes[0] || 10;
  const [requestedPage, setPage] = useState(1);
  const [sort, setSort] = useState<{ key: Key; asc: boolean } | null>(null);

  const rows = content.items
    .map((unit) => ({
      code: unit.code,
      community: t(unit.community),
      property: t(unit.property),
      status: t(unit.status),
      type: t(unit.type),
      bedroom: t(unit.bedroom),
      view: t(unit.view),
    }))
    .filter((unit) =>
      Object.values(unit)
        .join(" ")
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  if (sort) {
    rows.sort(
      (a, b) => a[sort.key].localeCompare(b[sort.key]) * (sort.asc ? 1 : -1),
    );
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / perPage));
  const page = Math.min(requestedPage, totalPages);
  const start = (page - 1) * perPage;
  const visible = rows.slice(start, start + perPage);

  const pageButton =
    "rounded-xl border border-gray-200 px-3 py-2 disabled:opacity-40";

  if (!content.enabled) return null;

  return (
    <section className="mx-auto w-full max-w-screen-2xl px-4 py-0 sm:px-6 lg:px-10">
      <div className="overflow-hidden bg-white px-4 py-8 sm:px-6 lg:px-10">
        {/* Top header */}
        <div>
          <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-[#290c69]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#290c69]" />
            {t(content.badge)}
          </p>

          <h2
            className={`${fraunces.className} mt-4 max-w-xl text-3xl font-semibold leading-tight text-[#3f4249] sm:text-[40px]`}
          >
            {t(content.title)}{" "}
            <span className="text-[#290c69]">
              {t(content.highlightedTitle)}
            </span>
          </h2>
        </div>

        {/* Table */}
        <div className="mt-6 rounded-3xl border border-[#4169e1]/40 bg-white p-4 text-sm text-[#290c69] shadow-xl sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2">
              {t(table.show)}
              <select
                value={perPage}
                onChange={(e) => {
                  setPerPage(Number(e.target.value));
                  setPage(1);
                }}
                className="rounded-xl border border-gray-300 bg-white px-3 py-2"
              >
                {table.pageSizes.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
              {t(table.entries)}
            </label>

            <input
              type="search"
              aria-label={t(table.searchPlaceholder)}
              placeholder={t(table.searchPlaceholder)}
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
                        {t(table.columns[col.key])} ↕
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
                      {t(table.emptyMessage)}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p>
              {t(table.showing)} {rows.length ? start + 1 : 0} {t(table.to)}{" "}
              {start + visible.length} {t(table.of)} {rows.length}{" "}
              {t(table.entries)}
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
                className={pageButton}
              >
                {t(table.previous)}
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
                {t(table.next)}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AvalibleUints;
