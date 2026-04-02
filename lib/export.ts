import type { AnalysisResult, ClassifiedCite, CiteType } from "@/types";

function esc(s: string | null | undefined): string {
  if (!s) return "";
  // Escape double-quotes and wrap in quotes if needed
  const str = String(s).replace(/"/g, '""');
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str}"`;
  }
  return str;
}

function typeLabel(t: CiteType): string {
  return t === "a" ? "Tipo A" : t === "b" ? "Tipo B" : "Tipo C";
}

function formatAuthors(cite: ClassifiedCite["work"]): string {
  if (!Array.isArray(cite.authorships)) return "";
  return cite.authorships
    .slice(0, 20)
    .map((a) => a?.author?.display_name ?? "")
    .filter(Boolean)
    .join("; ");
}

function workUrl(work: ClassifiedCite["work"]): string {
  if (work.doi) return `https://doi.org/${work.doi.replace(/https?:\/\/doi\.org\//i, "")}`;
  if (work.primary_location?.landing_page_url) return work.primary_location.landing_page_url;
  return `https://openalex.org/${work.id.split("/").filter(Boolean).pop()}`;
}

export function generateCsv(result: AnalysisResult): string {
  const BOM = "\uFEFF";
  const header = [
    "Obra citada",
    "Año obra",
    "DOI obra",
    "Título citante",
    "Autores citante",
    "Año citante",
    "Revista citante",
    "DOI citante",
    "Tipo",
    "URL citante",
  ].join(",");

  const rows: string[] = [];

  for (const cw of result.works) {
    const worktitle = cw.work.display_name;
    const workYear = cw.work.publication_year ?? "";
    const workDoi = cw.work.doi
      ? cw.work.doi.replace(/https?:\/\/doi\.org\//i, "")
      : "";

    for (const cite of cw.cites) {
      const journal = cite.work.primary_location?.source?.display_name ?? "";
      const citeDoi = cite.work.doi
        ? cite.work.doi.replace(/https?:\/\/doi\.org\//i, "")
        : "";

      const row = [
        esc(worktitle),
        workYear,
        esc(workDoi),
        esc(cite.work.display_name),
        esc(formatAuthors(cite.work)),
        cite.work.publication_year ?? "",
        esc(journal),
        esc(citeDoi),
        typeLabel(cite.type),
        esc(workUrl(cite.work)),
      ].join(",");

      rows.push(row);
    }
  }

  return BOM + [header, ...rows].join("\n");
}

export function downloadCsv(result: AnalysisResult): void {
  const csv = generateCsv(result);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  const name = result.researcher.display_name
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .replace(/\s+/g, "_")
    .slice(0, 40);
  a.href = url;
  a.download = `SNII_citas_${name}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
