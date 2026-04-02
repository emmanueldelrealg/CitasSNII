import type { OAAuthor, OAWork, YearFilter } from "@/types";

const BASE = "https://api.openalex.org";
const MAILTO = "mailto=snii-citas@app.mx";
const MAX_RESULTS = 500;
const PER_PAGE = 200;

function qs(params: Record<string, string | number | boolean>) {
  return Object.entries(params)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join("&");
}

async function fetchOA<T>(url: string): Promise<T> {
  const sep = url.includes("?") ? "&" : "?";
  const res = await fetch(`${url}${sep}${MAILTO}`);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`OpenAlex ${res.status}: ${text.slice(0, 200)}`);
  }
  return res.json() as Promise<T>;
}

// ── Author lookups ────────────────────────────────────────────────────────────

export async function getAuthorByOrcid(orcid: string): Promise<OAAuthor> {
  const clean = orcid.replace(/https?:\/\/orcid\.org\//i, "").trim();
  return fetchOA<OAAuthor>(`${BASE}/authors/https://orcid.org/${clean}`);
}

export async function getAuthorById(id: string): Promise<OAAuthor> {
  // id can be full URL or short id like A2741809807
  const short = id.startsWith("http") ? id.split("/").filter(Boolean).pop()! : id;
  return fetchOA<OAAuthor>(`${BASE}/authors/${short}`);
}

export async function searchAuthors(name: string): Promise<OAAuthor[]> {
  const data = await fetchOA<{ results: OAAuthor[] }>(
    `${BASE}/authors?${qs({ search: name, per_page: 10, select: "id,display_name,orcid,works_count,cited_by_count,last_known_institutions,summary_stats" })}`
  );
  return Array.isArray(data?.results) ? data.results : [];
}

// ── Work by DOI ───────────────────────────────────────────────────────────────

export async function getWorkByDoi(doi: string): Promise<OAWork> {
  const clean = doi.replace(/https?:\/\/doi\.org\//i, "").trim();
  return fetchOA<OAWork>(
    `${BASE}/works/https://doi.org/${clean}?select=id,display_name,authorships,doi,publication_year,cited_by_count,primary_location`
  );
}

// ── Works of an author ────────────────────────────────────────────────────────

export async function getWorksForAuthor(
  authorId: string,
  yearFilter: YearFilter,
  onProgress?: (loaded: number, total: number) => void
): Promise<OAWork[]> {
  const short = authorId.startsWith("http") ? authorId.split("/").filter(Boolean).pop()! : authorId;

  let filter = `author.id:${short},is_paratext:false`;
  if (yearFilter.from || yearFilter.to) {
    const from = yearFilter.from ?? 1900;
    const to = yearFilter.to ?? new Date().getFullYear();
    filter += `,publication_year:${from}-${to}`;
  }

  const select =
    "id,doi,display_name,publication_year,cited_by_count,authorships,primary_location";

  const firstPage = await fetchOA<{ results: OAWork[]; meta: { count: number } }>(
    `${BASE}/works?${qs({ filter, per_page: PER_PAGE, page: 1, sort: "cited_by_count:desc", select })}`
  );

  const total = firstPage?.meta?.count ?? 0;
  const results: OAWork[] = Array.isArray(firstPage?.results) ? [...firstPage.results] : [];
  onProgress?.(results.length, Math.min(total, MAX_RESULTS));

  const pages = Math.min(Math.ceil(total / PER_PAGE), Math.ceil(MAX_RESULTS / PER_PAGE));

  for (let page = 2; page <= pages; page++) {
    if (results.length >= MAX_RESULTS) break;
    const pageData = await fetchOA<{ results: OAWork[] }>(
      `${BASE}/works?${qs({ filter, per_page: PER_PAGE, page, sort: "cited_by_count:desc", select })}`
    );
    const pageResults = Array.isArray(pageData?.results) ? pageData.results : [];
    results.push(...pageResults);
    onProgress?.(Math.min(results.length, MAX_RESULTS), Math.min(total, MAX_RESULTS));
  }

  return results.slice(0, MAX_RESULTS);
}

// ── Citing works ──────────────────────────────────────────────────────────────

export function getWorkShortId(workId: string): string {
  return workId.split("/").filter(Boolean).pop() ?? workId;
}

export async function getCitingWorks(
  workId: string,
  yearFilter: YearFilter
): Promise<OAWork[]> {
  const shortId = getWorkShortId(workId);
  let filter = `cites:${shortId}`;
  if (yearFilter.from || yearFilter.to) {
    const from = yearFilter.from ?? 1900;
    const to = yearFilter.to ?? new Date().getFullYear();
    filter += `,publication_year:${from}-${to}`;
  }

  const select =
    "id,doi,display_name,authorships,publication_year,primary_location,cited_by_count";

  const firstPage = await fetchOA<{ results: OAWork[]; meta: { count: number } }>(
    `${BASE}/works?${qs({ filter, per_page: PER_PAGE, page: 1, select })}`
  );

  const total = firstPage?.meta?.count ?? 0;
  const results: OAWork[] = Array.isArray(firstPage?.results) ? [...firstPage.results] : [];

  const pages = Math.min(Math.ceil(total / PER_PAGE), Math.ceil(MAX_RESULTS / PER_PAGE));

  for (let page = 2; page <= pages; page++) {
    if (results.length >= MAX_RESULTS) break;
    const pageData = await fetchOA<{ results: OAWork[] }>(
      `${BASE}/works?${qs({ filter, per_page: PER_PAGE, page, select })}`
    );
    const pageResults = Array.isArray(pageData?.results) ? pageData.results : [];
    results.push(...pageResults);
  }

  return results.slice(0, MAX_RESULTS);
}
