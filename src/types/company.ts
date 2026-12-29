export interface Company {
  company_number: string;
  name: string;
  old_name: string;
  state: string;
  incorporated: string;
  status: string;
  paid_up_capital_inr: string;
}

export type MatchKind =
  | "company-number"
  | "current-name"
  | "old-name"
  | "partial"
  | "fuzzy";

export interface CompanyMatch {
  company: Company;
  kind: MatchKind;
  reason: string;
  rank: number;
  tieBreak: number;
}

export interface CompanyFilters {
  state?: string;
  status?: string;
}
