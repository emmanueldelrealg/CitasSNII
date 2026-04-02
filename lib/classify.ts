import type { OAWork, CiteType, ClassifiedCite, ClassifiedWork, AnalysisResult, OAAuthor, YearFilter } from "@/types";
import { getCitingWorks } from "./openalex";

export function getAuthorIds(work: OAWork): string[] {
  if (!Array.isArray(work?.authorships)) return [];
  return work.authorships
    .map((a) => a?.author?.id)
    .filter((id): id is string => Boolean(id));
}

export function classifyCite(
  citeWork: OAWork,
  researcherIds: Set<string>,
  allCoauthorIds: Set<string>
): CiteType {
  const ids = getAuthorIds(citeWork);
  // C: el investigador es autor del artículo citante
  if (ids.some((id) => researcherIds.has(id))) return "c";
  // B: hay coautor compartido pero el investigador no es autor
  if (ids.some((id) => allCoauthorIds.has(id))) return "b";
  // A: completamente independiente
  return "a";
}

export function buildCoauthorSet(works: OAWork[], researcherIds: Set<string>): Set<string> {
  const coauthors = new Set<string>();
  for (const work of works) {
    const ids = getAuthorIds(work);
    for (const id of ids) {
      if (!researcherIds.has(id)) {
        coauthors.add(id);
      }
    }
  }
  return coauthors;
}

export async function analyzeResearcher(
  researcher: OAAuthor,
  works: OAWork[],
  yearFilter: YearFilter,
  onProgress?: (step: string, current: number, total: number) => void
): Promise<AnalysisResult> {
  // Build researcher ID set (main ID)
  const researcherIds = new Set<string>([researcher.id]);

  // Build coauthor set from all works
  const allCoauthorIds = buildCoauthorSet(works, researcherIds);

  const classifiedWorks: ClassifiedWork[] = [];
  const totalWorks = works.length;

  for (let i = 0; i < works.length; i++) {
    const work = works[i];
    onProgress?.(
      `Analizando citas de: ${work.display_name.slice(0, 60)}…`,
      i + 1,
      totalWorks
    );

    let citingWorks: OAWork[] = [];
    try {
      citingWorks = await getCitingWorks(work.id, yearFilter);
    } catch {
      // If we can't get citing works for this paper, skip gracefully
      citingWorks = [];
    }

    const cites: ClassifiedCite[] = citingWorks.map((cw) => ({
      work: cw,
      type: classifyCite(cw, researcherIds, allCoauthorIds),
    }));

    const countA = cites.filter((c) => c.type === "a").length;
    const countB = cites.filter((c) => c.type === "b" || c.type === "a").length;
    const countC = cites.filter((c) => c.type === "c").length;

    classifiedWorks.push({
      work,
      cites,
      countA,
      countB,
      countC,
      total: cites.length,
    });
  }

  // Sort by total cites descending
  classifiedWorks.sort((a, b) => b.total - a.total);

  const totalA = classifiedWorks.reduce((s, w) => s + w.countA, 0);
  const totalB = classifiedWorks.reduce((s, w) => s + w.countB, 0);
  const totalC = classifiedWorks.reduce((s, w) => s + w.countC, 0);
  const total = classifiedWorks.reduce((s, w) => s + w.total, 0);

  return {
    researcher,
    works: classifiedWorks,
    totalA,
    totalB,
    totalC,
    total,
  };
}
