// ── OpenAlex raw shapes ──────────────────────────────────────────────────────

export interface OAAuthorship {
  author: {
    id: string;
    display_name: string;
  };
  institutions?: { id: string; display_name: string }[];
  is_corresponding?: boolean;
}

export interface OASource {
  id?: string;
  display_name?: string;
  issn_l?: string;
}

export interface OAPrimaryLocation {
  source?: OASource;
  landing_page_url?: string;
  pdf_url?: string;
}

export interface OAWork {
  id: string;
  doi?: string | null;
  display_name: string;
  publication_year?: number | null;
  cited_by_count: number;
  authorships: OAAuthorship[];
  primary_location?: OAPrimaryLocation | null;
}

export interface OAAuthor {
  id: string;
  display_name: string;
  orcid?: string | null;
  works_count?: number;
  cited_by_count?: number;
  last_known_institutions?: { display_name: string; country_code?: string }[];
  summary_stats?: { h_index: number; i10_index: number; "2yr_mean_citedness"?: number };
  ids?: { openalex?: string; orcid?: string };
}

// ── App domain types ─────────────────────────────────────────────────────────

export type CiteType = "a" | "b" | "c";

export interface ClassifiedCite {
  work: OAWork;
  type: CiteType;
}

export interface ClassifiedWork {
  work: OAWork;
  cites: ClassifiedCite[];
  countA: number;
  countB: number;
  countC: number;
  total: number;
}

export interface AnalysisResult {
  researcher: OAAuthor;
  works: ClassifiedWork[];
  totalA: number;
  totalB: number;
  totalC: number;
  total: number;
}

// ── UI state ─────────────────────────────────────────────────────────────────

export type AppState = "idle" | "loading" | "results" | "error";
export type SearchMode = "orcid" | "name" | "doi";
export type FilterType = "all" | "a" | "b" | "c";

export interface YearFilter {
  from: number | null;
  to: number | null;
}

export interface ProgressStep {
  label: string;
  done: boolean;
}

export interface ComparisonPeriod {
  label: string;
  yearFilter: YearFilter;
  result: AnalysisResult | null;
}
