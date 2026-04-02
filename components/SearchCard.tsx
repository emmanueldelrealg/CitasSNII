"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import type { SearchMode, YearFilter, OAAuthor, OAWork } from "@/types";
import {
  getAuthorByOrcid,
  getAuthorById,
  searchAuthors,
  getWorkByDoi,
} from "@/lib/openalex";

interface SearchCardProps {
  onSearch: (author: OAAuthor, yearFilter: YearFilter) => void;
  loading: boolean;
}

const currentYear = new Date().getFullYear();

export function SearchCard({ onSearch, loading }: SearchCardProps) {
  const [mode, setMode] = useState<SearchMode>("orcid");
  const [orcidInput, setOrcidInput] = useState("");
  const [nameInput, setNameInput] = useState("");
  const [doiInput, setDoiInput] = useState("");
  const [yearFrom, setYearFrom] = useState<string>("");
  const [yearTo, setYearTo] = useState<string>("");
  const [searchResults, setSearchResults] = useState<OAAuthor[]>([]);
  const [doiAuthors, setDoiAuthors] = useState<OAAuthor[]>([]);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function getYearFilter(): YearFilter {
    return {
      from: yearFrom ? parseInt(yearFrom, 10) : null,
      to: yearTo ? parseInt(yearTo, 10) : null,
    };
  }

  function setPreset(years: number) {
    setYearFrom(String(currentYear - years + 1));
    setYearTo(String(currentYear));
  }

  function clearPreset() {
    setYearFrom("");
    setYearTo("");
  }

  async function handleOrcidSearch() {
    if (!orcidInput.trim()) return;
    setError(null);
    setSearching(true);
    try {
      const author = await getAuthorByOrcid(orcidInput.trim());
      onSearch(author, getYearFilter());
    } catch (e: unknown) {
      setError((e as Error).message ?? "No se encontró el autor con ese ORCID.");
    } finally {
      setSearching(false);
    }
  }

  async function handleNameSearch() {
    if (!nameInput.trim()) return;
    setError(null);
    setSearching(true);
    try {
      const results = await searchAuthors(nameInput.trim());
      setSearchResults(results);
      if (results.length === 0) setError("No se encontraron autores con ese nombre.");
    } catch (e: unknown) {
      setError((e as Error).message ?? "Error al buscar autores.");
    } finally {
      setSearching(false);
    }
  }

  async function handleDoiSearch() {
    if (!doiInput.trim()) return;
    setError(null);
    setSearching(true);
    try {
      const dois = doiInput
        .split(/[\n,]+/)
        .map((d) => d.trim())
        .filter(Boolean);

      const works: OAWork[] = [];
      for (const doi of dois.slice(0, 5)) {
        try {
          const w = await getWorkByDoi(doi);
          works.push(w);
        } catch {
          // skip invalid DOIs
        }
      }

      // Collect unique authors from all works
      const authorMap = new Map<string, OAAuthor>();
      for (const w of works) {
        if (!Array.isArray(w.authorships)) continue;
        for (const a of w.authorships) {
          if (a?.author?.id && !authorMap.has(a.author.id)) {
            authorMap.set(a.author.id, {
              id: a.author.id,
              display_name: a.author.display_name,
            });
          }
        }
      }

      const authors = Array.from(authorMap.values());
      setDoiAuthors(authors);
      if (authors.length === 0) setError("No se encontraron autores en esos DOIs.");
    } catch (e: unknown) {
      setError((e as Error).message ?? "Error al buscar por DOI.");
    } finally {
      setSearching(false);
    }
  }

  async function selectAuthor(author: OAAuthor) {
    setError(null);
    try {
      // Try to get full author profile
      const full = await getAuthorById(author.id);
      onSearch(full, getYearFilter());
    } catch {
      onSearch(author, getYearFilter());
    }
  }

  const tabs: SearchMode[] = ["orcid", "name", "doi"];
  const tabLabels: Record<SearchMode, string> = {
    orcid: "Por ORCID",
    name: "Por nombre",
    doi: "Por DOI",
  };

  return (
    <div className="bg-[#faf6f0] rounded-[18px_18px_0_0] md:rounded-2xl border border-[#d8d0c4] shadow-lg overflow-hidden">
      {/* Tab selector */}
      <div className="flex border-b border-[#d8d0c4] bg-[#f4efe6]">
        {tabs.map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => {
              setMode(t);
              setSearchResults([]);
              setDoiAuthors([]);
              setError(null);
            }}
            className={`flex-1 py-3 text-sm font-semibold transition-colors ${
              mode === t
                ? "bg-[#faf6f0] text-[#c8401a] border-b-2 border-[#c8401a]"
                : "text-[#7a7265] hover:text-[#0d1117]"
            }`}
          >
            {tabLabels[t]}
          </button>
        ))}
      </div>

      <div className="p-6 space-y-5">
        {/* ORCID mode */}
        {mode === "orcid" && (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-[#0d1117]">
              ORCID del investigador
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={orcidInput}
                onChange={(e) => setOrcidInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleOrcidSearch()}
                placeholder="0000-0000-0000-0000"
                className="flex-1 rounded-lg border border-[#d8d0c4] bg-white px-4 py-2.5 text-sm text-[#0d1117] placeholder:text-[#7a7265] font-mono focus:outline-none focus:ring-2 focus:ring-[#c8401a]/40 focus:border-[#c8401a]"
                disabled={loading || searching}
              />
              <Button
                onClick={handleOrcidSearch}
                disabled={loading || searching || !orcidInput.trim()}
                size="md"
              >
                {searching ? "Buscando…" : "Analizar"}
              </Button>
            </div>
            <p className="text-xs text-[#7a7265]">
              Ejemplo: <span className="font-mono">0000-0002-3566-1330</span>
            </p>
          </div>
        )}

        {/* Name mode */}
        {mode === "name" && (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-[#0d1117]">
              Nombre del investigador
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleNameSearch()}
                placeholder="Ej. García López, María"
                className="flex-1 rounded-lg border border-[#d8d0c4] bg-white px-4 py-2.5 text-sm text-[#0d1117] placeholder:text-[#7a7265] focus:outline-none focus:ring-2 focus:ring-[#c8401a]/40 focus:border-[#c8401a]"
                disabled={loading || searching}
              />
              <Button
                onClick={handleNameSearch}
                disabled={loading || searching || !nameInput.trim()}
                size="md"
              >
                {searching ? "Buscando…" : "Buscar"}
              </Button>
            </div>

            {searchResults.length > 0 && (
              <div className="rounded-xl border border-[#d8d0c4] overflow-hidden">
                <p className="px-4 py-2 text-xs font-semibold text-[#7a7265] bg-[#f4efe6] border-b border-[#d8d0c4]">
                  Selecciona el perfil correcto
                </p>
                <ul className="divide-y divide-[#d8d0c4] max-h-72 overflow-y-auto scrollbar-thin">
                  {searchResults.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => selectAuthor(a)}
                        disabled={loading}
                        className="w-full text-left px-4 py-3 hover:bg-[#f4efe6] transition-colors disabled:opacity-50"
                      >
                        <p className="text-sm font-semibold text-[#0d1117]">{a.display_name}</p>
                        <div className="flex flex-wrap gap-3 mt-1">
                          {a.last_known_institutions?.[0] && (
                            <span className="text-xs text-[#7a7265]">
                              {a.last_known_institutions[0].display_name}
                            </span>
                          )}
                          {a.works_count !== undefined && (
                            <span className="text-xs text-[#7a7265]">
                              {a.works_count} obras
                            </span>
                          )}
                          {a.orcid && (
                            <span className="text-xs font-mono text-[#b5892a]">
                              {a.orcid.replace("https://orcid.org/", "")}
                            </span>
                          )}
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* DOI mode */}
        {mode === "doi" && (
          <div className="space-y-3">
            <label className="block text-sm font-medium text-[#0d1117]">
              DOI(s) de obras del investigador
            </label>
            <textarea
              value={doiInput}
              onChange={(e) => setDoiInput(e.target.value)}
              placeholder={"10.1000/xyz123\n10.1001/abc456"}
              rows={4}
              className="w-full rounded-lg border border-[#d8d0c4] bg-white px-4 py-2.5 text-sm text-[#0d1117] placeholder:text-[#7a7265] font-mono focus:outline-none focus:ring-2 focus:ring-[#c8401a]/40 focus:border-[#c8401a] resize-none"
              disabled={loading || searching}
            />
            <Button
              onClick={handleDoiSearch}
              disabled={loading || searching || !doiInput.trim()}
              size="md"
            >
              {searching ? "Buscando…" : "Identificar autores"}
            </Button>
            <p className="text-xs text-[#7a7265]">
              Pega uno o varios DOIs (separados por coma o salto de línea). Máximo 5.
            </p>

            {doiAuthors.length > 0 && (
              <div className="rounded-xl border border-[#d8d0c4] overflow-hidden">
                <p className="px-4 py-2 text-xs font-semibold text-[#7a7265] bg-[#f4efe6] border-b border-[#d8d0c4]">
                  Selecciona el investigador a analizar
                </p>
                <ul className="divide-y divide-[#d8d0c4] max-h-72 overflow-y-auto scrollbar-thin">
                  {doiAuthors.map((a) => (
                    <li key={a.id}>
                      <button
                        type="button"
                        onClick={() => selectAuthor(a)}
                        disabled={loading}
                        className="w-full text-left px-4 py-3 hover:bg-[#f4efe6] transition-colors disabled:opacity-50"
                      >
                        <p className="text-sm font-semibold text-[#0d1117]">{a.display_name}</p>
                        <p className="text-xs font-mono text-[#7a7265] mt-0.5">{a.id}</p>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Year filter */}
        <div className="border-t border-[#d8d0c4] pt-5">
          <p className="text-sm font-medium text-[#0d1117] mb-3">Filtro temporal (opcional)</p>
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <button
              type="button"
              onClick={() => setPreset(3)}
              className="text-xs px-3 py-1.5 rounded-full border border-[#d8d0c4] text-[#7a7265] hover:border-[#c8401a] hover:text-[#c8401a] transition-colors"
            >
              Últimos 3 años
            </button>
            <button
              type="button"
              onClick={() => setPreset(5)}
              className="text-xs px-3 py-1.5 rounded-full border border-[#d8d0c4] text-[#7a7265] hover:border-[#c8401a] hover:text-[#c8401a] transition-colors"
            >
              Últimos 5 años
            </button>
            {(yearFrom || yearTo) && (
              <button
                type="button"
                onClick={clearPreset}
                className="text-xs px-3 py-1.5 rounded-full bg-[#f4efe6] text-[#c8401a] hover:bg-[#e8e2d8] transition-colors"
              >
                Limpiar
              </button>
            )}
          </div>
          <div className="flex gap-3 items-center">
            <div className="flex-1">
              <label className="text-xs text-[#7a7265] mb-1 block">Desde año</label>
              <input
                type="number"
                value={yearFrom}
                onChange={(e) => setYearFrom(e.target.value)}
                placeholder="1990"
                min={1900}
                max={currentYear}
                className="w-full rounded-lg border border-[#d8d0c4] bg-white px-3 py-2 text-sm font-mono text-[#0d1117] focus:outline-none focus:ring-2 focus:ring-[#c8401a]/40 focus:border-[#c8401a]"
              />
            </div>
            <span className="text-[#7a7265] mt-5">—</span>
            <div className="flex-1">
              <label className="text-xs text-[#7a7265] mb-1 block">Hasta año</label>
              <input
                type="number"
                value={yearTo}
                onChange={(e) => setYearTo(e.target.value)}
                placeholder={String(currentYear)}
                min={1900}
                max={currentYear}
                className="w-full rounded-lg border border-[#d8d0c4] bg-white px-3 py-2 text-sm font-mono text-[#0d1117] focus:outline-none focus:ring-2 focus:ring-[#c8401a]/40 focus:border-[#c8401a]"
              />
            </div>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div className="rounded-xl bg-[#faedf4] border border-[#8b2252]/20 px-4 py-3 text-sm text-[#8b2252]">
            {error}
          </div>
        )}
      </div>
    </div>
  );
}
