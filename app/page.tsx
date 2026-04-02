"use client";
import { useState, useCallback } from "react";
import type {
  AppState,
  AnalysisResult,
  FilterType,
  OAAuthor,
  YearFilter,
} from "@/types";
import { getWorksForAuthor } from "@/lib/openalex";
import { analyzeResearcher } from "@/lib/classify";
import { downloadCsv } from "@/lib/export";
import { SearchCard } from "@/components/SearchCard";
import { ResultsSummary } from "@/components/ResultsSummary";
import { WorksList } from "@/components/WorksList";
import { TypeLegend } from "@/components/TypeLegend";
import { LoadingState } from "@/components/LoadingState";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [appState, setAppState] = useState<AppState>("idle");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<FilterType>("all");
  const [loadingStep, setLoadingStep] = useState("");
  const [loadingCurrent, setLoadingCurrent] = useState(0);
  const [loadingTotal, setLoadingTotal] = useState(0);

  const handleSearch = useCallback(
    async (author: OAAuthor, yearFilter: YearFilter) => {
      setAppState("loading");
      setError(null);
      setResult(null);
      setFilterType("all");

      try {
        setLoadingStep("Obteniendo obras publicadas…");
        setLoadingCurrent(0);
        setLoadingTotal(1);

        const works = await getWorksForAuthor(author.id, yearFilter, (loaded, total) => {
          setLoadingStep(`Cargando obras: ${loaded} de ${total}…`);
          setLoadingCurrent(loaded);
          setLoadingTotal(total);
        });

        if (works.length === 0) {
          setError(
            "No se encontraron obras publicadas para este investigador en OpenAlex" +
              (yearFilter.from || yearFilter.to
                ? " con el filtro temporal aplicado"
                : "") +
              ". Verifica el perfil o amplía el rango de años."
          );
          setAppState("error");
          return;
        }

        setLoadingStep("Calculando coautores…");
        setLoadingCurrent(0);
        setLoadingTotal(works.length);

        const analysisResult = await analyzeResearcher(
          author,
          works,
          yearFilter,
          (step, current, total) => {
            setLoadingStep(step);
            setLoadingCurrent(current);
            setLoadingTotal(total);
          }
        );

        setResult(analysisResult);
        setAppState("results");
      } catch (e: unknown) {
        const msg = e instanceof Error ? e.message : String(e);
        setError(
          msg.includes("429")
            ? "OpenAlex ha limitado las peticiones. Espera unos segundos e intenta de nuevo."
            : msg.includes("404")
            ? "No se encontró el autor o la obra en OpenAlex."
            : `Error al consultar OpenAlex: ${msg}`
        );
        setAppState("error");
      }
    },
    []
  );

  function handleReset() {
    setAppState("idle");
    setResult(null);
    setError(null);
    setFilterType("all");
  }

  return (
    <div className="min-h-screen bg-[#f4efe6]">
      {/* Sticky Header */}
      <header
        className="sticky top-0 z-50 border-b-[3px]"
        style={{ background: "#0d1117", borderColor: "#c8401a" }}
      >
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-lg font-serif font-bold text-white leading-none">
              SNII·Citas
            </span>
            <span className="hidden sm:block text-xs text-[#7a7265] font-mono border-l border-[#3d3028] pl-3">
              Clasificador de Citas Académicas
            </span>
          </div>
          <div className="flex items-center gap-3">
            {appState === "results" && result && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadCsv(result)}
                  className="border-[#3d3028] text-[#f4efe6] hover:bg-[#1e2730] hover:border-[#c8401a]"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                    <path
                      d="M7 1v8M4 6l3 3 3-3M2 10v1a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Descargar CSV
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="text-[#7a7265] hover:text-white hover:bg-[#1e2730]"
                >
                  Nueva búsqueda
                </Button>
              </>
            )}
            {appState === "error" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleReset}
                className="text-[#7a7265] hover:text-white hover:bg-[#1e2730]"
              >
                Nueva búsqueda
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero / Search area */}
      {(appState === "idle" || appState === "loading" || appState === "error") && (
        <section style={{ background: "#0d1117" }} className="pb-0">
          <div className="max-w-6xl mx-auto px-4 pt-10 pb-0">
            {appState === "idle" && (
              <div className="text-center mb-8">
                <h1 className="text-3xl md:text-4xl font-serif font-bold text-white leading-tight">
                  Clasificador de Citas Académicas
                </h1>
                <p className="mt-3 text-[#7a7265] text-base max-w-xl mx-auto leading-relaxed">
                  Analiza las citas de un investigador según los criterios del{" "}
                  <span className="text-[#b5892a]">SNII (Secihiti)</span>: Tipo A, B y C.
                  Datos de OpenAlex.
                </p>
              </div>
            )}
            <div className="max-w-2xl mx-auto">
              <SearchCard onSearch={handleSearch} loading={appState === "loading"} />
            </div>
          </div>
        </section>
      )}

      {/* Main content */}
      <main className="max-w-6xl mx-auto px-4 py-8">
        {/* IDLE state */}
        {appState === "idle" && (
          <div className="grid md:grid-cols-[1fr_320px] gap-8 mt-2">
            <div className="space-y-6">
              {/* Disclaimer */}
              <div className="rounded-2xl border border-[#d8d0c4] bg-[#faf6f0] p-5">
                <div className="flex items-start gap-3">
                  <span className="text-[#b5892a] text-xl flex-shrink-0 mt-0.5">⚠</span>
                  <div>
                    <p className="text-sm font-semibold text-[#0d1117] mb-1">
                      Herramienta no oficial
                    </p>
                    <p className="text-xs text-[#7a7265] leading-relaxed">
                      Esta herramienta{" "}
                      <strong>no está afiliada al SNII ni a la Secihiti</strong>. Los datos
                      provienen de <strong>OpenAlex</strong> y pueden diferir de Scopus, Web of
                      Science u otras bases usadas en evaluaciones oficiales. Úsala como punto
                      de partida y verifica con las fuentes oficiales.
                    </p>
                  </div>
                </div>
              </div>

              {/* How it works */}
              <div className="rounded-2xl border border-[#d8d0c4] bg-[#faf6f0] p-5">
                <h2 className="text-sm font-semibold text-[#7a7265] uppercase tracking-wider mb-4">
                  Cómo usar
                </h2>
                <ol className="space-y-3">
                  {[
                    {
                      n: "1",
                      title: "Elige un modo de búsqueda",
                      desc: "Por ORCID (más preciso), por nombre o por DOI de sus obras.",
                    },
                    {
                      n: "2",
                      title: "Filtra por periodo (opcional)",
                      desc: "Usa los presets o ingresa un rango de años personalizado.",
                    },
                    {
                      n: "3",
                      title: "Espera el análisis",
                      desc: "Se consultan las citas obra por obra. Puede tomar unos minutos.",
                    },
                    {
                      n: "4",
                      title: "Revisa los resultados",
                      desc: "Explora las tarjetas A/B/C y la lista detallada de obras.",
                    },
                    {
                      n: "5",
                      title: "Descarga el CSV",
                      desc: "Compatible con Excel (UTF-8 BOM) para análisis adicional.",
                    },
                  ].map((step) => (
                    <li key={step.n} className="flex items-start gap-3">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#c8401a] text-white text-xs font-bold flex items-center justify-center font-mono">
                        {step.n}
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-[#0d1117]">{step.title}</p>
                        <p className="text-xs text-[#7a7265] mt-0.5">{step.desc}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            <TypeLegend />
          </div>
        )}

        {/* LOADING state */}
        {appState === "loading" && (
          <LoadingState
            step={loadingStep}
            current={loadingCurrent}
            total={loadingTotal}
          />
        )}

        {/* ERROR state */}
        {appState === "error" && error && (
          <div className="max-w-2xl mx-auto mt-4">
            <div className="rounded-2xl border border-[#8b2252]/30 bg-[#faedf4] p-6 text-center">
              <span className="text-3xl">✗</span>
              <h2 className="mt-3 text-lg font-semibold text-[#8b2252]">Error en el análisis</h2>
              <p className="mt-2 text-sm text-[#8b2252]/80 leading-relaxed">{error}</p>
              <Button variant="primary" size="md" onClick={handleReset} className="mt-5">
                Intentar de nuevo
              </Button>
            </div>
          </div>
        )}

        {/* RESULTS state */}
        {appState === "results" && result && (
          <div className="space-y-6">
            <ResultsSummary
              result={result}
              activeFilter={filterType}
              onFilterChange={setFilterType}
            />

            {/* Quick type filter bar */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#7a7265] uppercase tracking-wider">
                Filtrar obras:
              </span>
              {(["all", "a", "b", "c"] as FilterType[]).map((f) => {
                const labels: Record<FilterType, string> = {
                  all: "Todas las obras",
                  a: "Con Tipo A",
                  b: "Con Tipo B",
                  c: "Con Tipo C",
                };
                return (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilterType(f)}
                    className={`text-xs px-3 py-1.5 rounded-full border transition-colors font-medium ${
                      filterType === f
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
                    {labels[f]}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => downloadCsv(result)}
                className="ml-auto text-xs px-3 py-1.5 rounded-full border border-[#d8d0c4] text-[#7a7265] hover:border-[#c8401a] hover:text-[#c8401a] transition-colors flex items-center gap-1.5"
              >
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                  <path
                    d="M6 1v7M3.5 5.5 6 8l2.5-2.5M1.5 9v.5A1 1 0 0 0 2.5 10.5h7a1 1 0 0 0 1-1V9"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                Descargar CSV
              </button>
            </div>

            <WorksList works={result.works} filterType={filterType} />

            {/* Methodology note */}
            <div className="rounded-2xl border border-[#d8d0c4] bg-[#faf6f0] p-5 space-y-3">
              <h3 className="text-sm font-semibold text-[#0d1117]">Nota metodológica</h3>
              <p className="text-xs text-[#7a7265] leading-relaxed">
                Se analizaron <strong>{result.works.length} obras</strong> de{" "}
                <strong>{result.researcher.display_name}</strong> y sus citas registradas en{" "}
                <a
                  href="https://openalex.org"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#c8401a] hover:underline"
                >
                  OpenAlex
                </a>
                . Total de citas procesadas:{" "}
                <span className="font-mono font-bold">{result.total}</span>.
              </p>
              <ul className="text-xs text-[#7a7265] space-y-1 list-disc list-inside leading-relaxed">
                <li>
                  <strong>Tipo A ({result.totalA}):</strong> ningún autor del citante es coautor
                  del citado.
                </li>
                <li>
                  <strong>Tipo B ({result.totalB}):</strong> el investigador no es autor del
                  citante (incluye Tipo A).
                </li>
                <li>
                  <strong>Tipo C ({result.totalC}):</strong> el investigador es autor del citante
                  (autocita).
                </li>
              </ul>
              <p className="text-xs text-[#7a7265] leading-relaxed">
                Relación:{" "}
                <span className="font-mono">
                  Total ({result.total}) ≥ Tipo B ({result.totalB}) ≥ Tipo A ({result.totalA})
                </span>
                .
              </p>
              <p className="text-xs text-[#7a7265]">
                Herramienta no oficial. No afiliada al SNII/Secihiti. Datos de OpenAlex.
                Verifica con fuentes oficiales antes de usar en evaluaciones formales.
              </p>
            </div>

            <TypeLegend />

            <div className="text-center pb-4">
              <Button variant="outline" size="lg" onClick={handleReset}>
                Nueva búsqueda
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#d8d0c4] bg-[#faf6f0] mt-8">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#7a7265]">
          <div className="space-y-1">
            <p className="font-semibold text-[#0d1117]">SNII·Citas</p>
            <p>Herramienta no oficial, no afiliada al SNII ni a la Secihiti.</p>
            <p>
              Datos:{" "}
              <a
                href="https://openalex.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#c8401a] hover:underline"
              >
                OpenAlex
              </a>{" "}
              (CC0).
            </p>
          </div>
          <div className="text-right space-y-1">
            <p>
              Inspirado en{" "}
              <a
                href="https://snii-citas.onrender.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#c8401a] hover:underline"
              >
                snii-citas.onrender.com
              </a>
            </p>
            <p>
              Herramienta original por Ricardo Aguilar Garay
              <br />
              <a
                href="https://orcid.org/0000-0002-3566-1330"
                target="_blank"
                rel="noopener noreferrer"
                className="font-mono text-[#b5892a] hover:underline"
              >
                0000-0002-3566-1330
              </a>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
