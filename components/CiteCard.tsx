import type { ClassifiedCite } from "@/types";
import { TypeBadge } from "@/components/ui/badge";

interface CiteCardProps {
  cite: ClassifiedCite;
}

function getCiteUrl(cite: ClassifiedCite): string {
  const w = cite.work;
  if (w.doi) {
    const cleanDoi = w.doi.replace(/https?:\/\/doi\.org\//i, "");
    return `https://doi.org/${cleanDoi}`;
  }
  if (w.primary_location?.landing_page_url) return w.primary_location.landing_page_url;
  const shortId = w.id.split("/").filter(Boolean).pop();
  return `https://openalex.org/${shortId}`;
}

function formatAuthors(cite: ClassifiedCite): string {
  if (!Array.isArray(cite.work.authorships)) return "";
  const names = cite.work.authorships.map((a) => a?.author?.display_name).filter(Boolean);
  if (names.length <= 6) return names.join(", ");
  return names.slice(0, 6).join(", ") + " et al.";
}

export function CiteCard({ cite }: CiteCardProps) {
  const url = getCiteUrl(cite);
  const authors = formatAuthors(cite);
  const journal = cite.work.primary_location?.source?.display_name;
  const doi = cite.work.doi?.replace(/https?:\/\/doi\.org\//i, "");

  const typeBg: Record<string, string> = {
    a: "#edf6f1",
    b: "#eef3fb",
    c: "#faedf4",
  };
  const typeBorder: Record<string, string> = {
    a: "#1a6b3c22",
    b: "#1a508a22",
    c: "#8b225222",
  };

  return (
    <div
      className="rounded-xl border p-4 transition-shadow hover:shadow-md"
      style={{
        background: typeBg[cite.type] ?? "#faf6f0",
        borderColor: typeBorder[cite.type] ?? "#d8d0c4",
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm font-semibold text-[#0d1117] hover:text-[#c8401a] leading-snug line-clamp-3 transition-colors"
          >
            {cite.work.display_name}
          </a>

          {authors && (
            <p className="mt-1.5 text-xs text-[#7a7265] leading-relaxed line-clamp-2">
              {authors}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 mt-2">
            {journal && (
              <span className="text-xs italic text-[#7a7265] truncate max-w-[200px]">
                {journal}
              </span>
            )}
            {cite.work.publication_year && (
              <span className="text-xs font-mono text-[#7a7265]">
                {cite.work.publication_year}
              </span>
            )}
            {doi && (
              <span className="text-xs font-mono text-[#b5892a] truncate max-w-[200px]">
                {doi}
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          <TypeBadge type={cite.type} />
          {cite.work.cited_by_count > 0 && (
            <span className="text-[10px] font-mono text-[#7a7265] whitespace-nowrap">
              {cite.work.cited_by_count.toLocaleString("es-MX")} citas
            </span>
          )}
        </div>
      </div>

      <div className="flex justify-end mt-3">
        <a
          href={url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-xs font-medium text-[#c8401a] hover:underline"
        >
          Ver fuente
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
            <path
              d="M2 10L10 2M10 2H5M10 2V7"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </a>
      </div>
    </div>
  );
}
