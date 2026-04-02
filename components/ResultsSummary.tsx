"use client";
import type { AnalysisResult, FilterType } from "@/types";

interface ResultsSummaryProps {
  result: AnalysisResult;
  activeFilter: FilterType;
  onFilterChange: (f: FilterType) => void;
}

interface SummaryCard {
  type: FilterType;
  label: string;
  count: number;
  gradient: string;
  accent: string;
  desc: string;
}

export function ResultsSummary({ result, activeFilter, onFilterChange }: ResultsSummaryProps) {
  const cards: SummaryCard[] = [
    {
      type: "all",
      label: "Total citas",
      count: result.total,
      gradient: "linear-gradient(135deg, #3d3028, #0d1117)",
      accent: "#f4efe6",
      desc: "todas las citas recibidas",
    },
    {
      type: "a",
      label: "Tipo A",
      count: result.totalA,
      gradient: "linear-gradient(135deg, #1a6b3c, #0f4525)",
      accent: "#a8f0c8",
      desc: "completamente independientes",
    },
    {
      type: "b",
      label: "Tipo B",
      count: result.totalB,
      gradient: "linear-gradient(135deg, #1a508a, #0d2e60)",
      accent: "#a8c8f0",
      desc: "sin autocita directa (≥ Tipo A)",
    },
    {
      type: "c",
      label: "Tipo C",
      count: result.totalC,
      gradient: "linear-gradient(135deg, #8b2252, #5a1035)",
      accent: "#f0a8c8",
      desc: "autocitas",
    },
  ];

  return (
    <div>
      {/* Researcher header */}
      <div className="mb-6 rounded-2xl border border-[#d8d0c4] bg-[#faf6f0] p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-serif font-bold text-[#0d1117]">
              {result.researcher.display_name}
            </h2>
            <div className="flex flex-wrap gap-3 mt-2">
              {result.researcher.orcid && (
                <a
                  href={result.researcher.orcid}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-mono text-[#b5892a] hover:underline"
                >
                  ORCID: {result.researcher.orcid.replace("https://orcid.org/", "")}
                </a>
              )}
              {result.researcher.last_known_institutions?.[0] && (
                <span className="text-xs text-[#7a7265]">
                  {result.researcher.last_known_institutions[0].display_name}
                </span>
              )}
              {result.researcher.works_count !== undefined && (
                <span className="text-xs text-[#7a7265]">
                  {result.researcher.works_count} obras en OpenAlex
                </span>
              )}
              {result.researcher.summary_stats?.h_index !== undefined && (
                <span className="text-xs font-mono text-[#7a7265]">
                  h-index: {result.researcher.summary_stats.h_index}
                </span>
              )}
            </div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#7a7265]">Obras analizadas</p>
            <p className="text-2xl font-mono font-bold text-[#0d1117]">{result.works.length}</p>
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        {cards.map((card) => (
          <button
            key={card.type}
            type="button"
            onClick={() => onFilterChange(card.type)}
            className={`rounded-2xl p-5 text-left transition-all duration-200 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50 ${
              activeFilter === card.type
                ? "ring-2 ring-white scale-105 shadow-xl"
                : "hover:scale-102 hover:shadow-lg opacity-90 hover:opacity-100"
            }`}
            style={{ background: card.gradient }}
          >
            <p
              className="text-xs font-semibold uppercase tracking-wider mb-1"
              style={{ color: card.accent, opacity: 0.8 }}
            >
              {card.label}
            </p>
            <p
              className="text-4xl font-mono font-bold leading-none"
              style={{ color: "#ffffff" }}
            >
              {card.count.toLocaleString("es-MX")}
            </p>
            <p className="text-xs mt-2" style={{ color: card.accent, opacity: 0.7 }}>
              {card.desc}
            </p>
            {activeFilter === card.type && (
              <p className="text-[10px] mt-2 font-semibold" style={{ color: card.accent }}>
                ▶ Mostrando este filtro
              </p>
            )}
          </button>
        ))}
      </div>

      {/* Relation note */}
      <div className="rounded-xl bg-[#f4efe6] border border-[#d8d0c4] px-4 py-3 text-xs text-[#7a7265] flex flex-wrap gap-4">
        <span>
          Total: <span className="font-mono font-bold text-[#0d1117]">{result.total}</span>
        </span>
        <span>≥</span>
        <span>
          Tipo B: <span className="font-mono font-bold text-[#1a508a]">{result.totalB}</span>
        </span>
        <span>≥</span>
        <span>
          Tipo A: <span className="font-mono font-bold text-[#1a6b3c]">{result.totalA}</span>
        </span>
        <span className="ml-auto">
          Tipo C: <span className="font-mono font-bold text-[#8b2252]">{result.totalC}</span>
        </span>
      </div>
    </div>
  );
}
