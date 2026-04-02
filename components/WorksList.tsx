"use client";
import { useState } from "react";
import type { ClassifiedWork, FilterType } from "@/types";
import { Collapsible } from "@/components/ui/collapsible";
import { Badge } from "@/components/ui/badge";
import { CiteCard } from "@/components/CiteCard";

interface WorksListProps {
  works: ClassifiedWork[];
  filterType: FilterType;
}

function WorksListItem({ cw }: { cw: ClassifiedWork }) {
  const [citeFilter, setCiteFilter] = useState<FilterType>("all");

  const filteredCites = cw.cites.filter((c) => {
    if (citeFilter === "all") return true;
    if (citeFilter === "a") return c.type === "a";
    if (citeFilter === "b") return c.type === "a" || c.type === "b";
    if (citeFilter === "c") return c.type === "c";
    return true;
  });

  const doi = cw.work.doi?.replace(/https?:\/\/doi\.org\//i, "");
  const workUrl = doi
    ? `https://doi.org/${doi}`
    : cw.work.primary_location?.landing_page_url ??
      `https://openalex.org/${cw.work.id.split("/").filter(Boolean).pop()}`;

  const trigger = (
    <div className="px-5 py-4 flex items-start gap-4 hover:bg-[#f4efe6] transition-colors">
      {/* Chevron */}
      <span className="mt-1 flex-shrink-0 text-[#7a7265]" aria-hidden="true">
        ▶
      </span>

      {/* Work info */}
      <div className="flex-1 min-w-0 text-left">
        <p className="text-sm font-semibold text-[#0d1117] leading-snug line-clamp-2">
          {cw.work.display_name}
        </p>
        <div className="flex flex-wrap items-center gap-2 mt-1.5">
          {cw.work.publication_year && (
            <span className="text-xs font-mono text-[#7a7265]">{cw.work.publication_year}</span>
          )}
          {cw.work.primary_location?.source?.display_name && (
            <span className="text-xs italic text-[#7a7265] truncate max-w-[200px]">
              {cw.work.primary_location.source.display_name}
            </span>
          )}
          {doi && (
            <a
              href={workUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="text-xs font-mono text-[#b5892a] hover:underline truncate max-w-[180px]"
            >
              {doi}
            </a>
          )}
        </div>
      </div>

      {/* Badges */}
      <div className="flex flex-shrink-0 gap-1.5 flex-wrap justify-end">
        <span className="inline-flex items-center gap-1 text-xs font-mono rounded-full px-2.5 py-1 bg-[#e8e2d8] text-[#0d1117]">
          {cw.total}
        </span>
        {cw.countA > 0 && (
          <Badge variant="type-a">A: {cw.countA}</Badge>
        )}
        {cw.countB > 0 && (
          <Badge variant="type-b">B: {cw.countB}</Badge>
        )}
        {cw.countC > 0 && (
          <Badge variant="type-c">C: {cw.countC}</Badge>
        )}
      </div>
    </div>
  );

  return (
    <Collapsible
      trigger={trigger}
      triggerClassName="w-full"
      className="border-b border-[#d8d0c4] last:border-b-0"
    >
      <div className="px-5 pb-5">
        {/* Citation type filter tabs */}
        {cw.cites.length > 0 && (
          <div className="flex gap-1 mb-4 pt-2">
            {(["all", "a", "b", "c"] as FilterType[]).map((f) => {
              const counts: Record<FilterType, number | string> = {
                all: cw.total,
                a: cw.countA,
                b: cw.countB,
                c: cw.countC,
              };
              const labels: Record<FilterType, string> = {
                all: "Todas",
                a: "Tipo A",
                b: "Tipo B",
                c: "Tipo C",
              };
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setCiteFilter(f)}
                  className={`text-xs px-3 py-1 rounded-full border transition-colors ${
                    citeFilter === f
                      ? f === "a"
                        ? "bg-[#1a6b3c] text-white border-[#1a6b3c]"
                        : f === "b"
                        ? "bg-[#1a508a] text-white border-[#1a508a]"
                        : f === "c"
                        ? "bg-[#8b2252] text-white border-[#8b2252]"
                        : "bg-[#0d1117] text-white border-[#0d1117]"
                      : "border-[#d8d0c4] text-[#7a7265] hover:border-[#0d1117] hover:text-[#0d1117]"
                  }`}
                >
                  {labels[f]} ({counts[f]})
                </button>
              );
            })}
          </div>
        )}

        {filteredCites.length > 0 ? (
          <div className="grid gap-3 md:grid-cols-2">
            {filteredCites.map((cite) => (
              <CiteCard key={cite.work.id} cite={cite} />
            ))}
          </div>
        ) : (
          <p className="text-sm text-[#7a7265] italic py-4 text-center">
            {cw.cites.length === 0
              ? "Esta obra no tiene citas registradas en OpenAlex."
              : "No hay citas de este tipo para esta obra."}
          </p>
        )}
      </div>
    </Collapsible>
  );
}

export function WorksList({ works, filterType }: WorksListProps) {
  // Filter works based on type
  const filteredWorks = works.filter((cw) => {
    if (filterType === "all") return true;
    if (filterType === "a") return cw.countA > 0;
    if (filterType === "b") return cw.countB > 0;
    if (filterType === "c") return cw.countC > 0;
    return true;
  });

  if (filteredWorks.length === 0) {
    return (
      <div className="rounded-2xl border border-[#d8d0c4] bg-[#faf6f0] p-8 text-center">
        <p className="text-[#7a7265]">No hay obras con citas de Tipo {filterType.toUpperCase()} en este análisis.</p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-[#d8d0c4] bg-[#faf6f0] overflow-hidden">
      <div className="px-5 py-3 border-b border-[#d8d0c4] bg-[#f4efe6] flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[#0d1117]">
          Obras analizadas
          <span className="ml-2 text-xs font-mono text-[#7a7265]">({filteredWorks.length})</span>
        </h3>
        <p className="text-xs text-[#7a7265]">Haz clic en una obra para ver sus citas</p>
      </div>
      <ul>
        {filteredWorks.map((cw) => (
          <WorksListItem key={cw.work.id} cw={cw} />
        ))}
      </ul>
    </div>
  );
}
