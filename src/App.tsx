import { useEffect, useMemo, useRef, useState } from "react";
import { CompanyCard } from "./components/CompanyCard";
import { SearchFilters } from "./components/SearchFilters";
import { loadCompanies } from "./data/loadCompanies";
import {
  getQueryNotice,
  NO_MATCH_SUGGESTION,
  searchCompanies,
} from "./search/searchCompanies";
import type { Company } from "./types/company";

const exampleSearches = [
  { label: "Company name", query: "Bluepeak Infra India" },
  { label: "Former name", query: "Everline Foods Pvt Ltd" },
  { label: "Company number", query: "U63241UP2023PTC100000" },
];

const searchTypes = [
  {
    number: "01",
    title: "Current name",
    description: "Search the company’s registered name, even with spelling variations.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M4 20h16M6.5 20V8l5.5-4 5.5 4v12M9 10h.01M15 10h.01M9 14h.01M15 14h.01M10 20v-3h4v3" />
      </svg>
    ),
  },
  {
    number: "02",
    title: "Former name",
    description: "Find a company using a name it was previously known by.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M4 7h11a4 4 0 0 1 0 8H8m0 0 3-3m-3 3 3 3M20 5l-2 2 2 2" />
      </svg>
    ),
  },
  {
    number: "03",
    title: "Company number",
    description: "Go straight to a record with its unique company number.",
    icon: (
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
        <path d="M8 4 6 20M18 4l-2 16M4 9h16M3 15h16" />
      </svg>
    ),
  },
];

export default function App() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [retryCount, setRetryCount] = useState(0);
  const [query, setQuery] = useState("");
  const [state, setState] = useState("");
  const [status, setStatus] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setLoadError("");

    loadCompanies(controller.signal)
      .then(setCompanies)
      .catch((error: unknown) => {
        if (!controller.signal.aborted) {
          setLoadError(
            error instanceof Error ? error.message : "The company list could not be loaded.",
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [retryCount]);

  const states = useMemo(
    () => [...new Set(companies.map((company) => company.state))].sort((a, b) => a.localeCompare(b)),
    [companies],
  );
  const statuses = useMemo(
    () =>
      [...new Set(companies.map((company) => company.status))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [companies],
  );
  const matches = useMemo(
    () => searchCompanies(companies, query, { state, status }),
    [companies, query, state, status],
  );
  const queryNotice = getQueryNotice(query);
  const hasQuery = query.trim().length > 0;

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href="/" aria-label="FileSure home">
            <span className="brand-mark" aria-hidden="true">
              F
            </span>
            <span className="brand-name">FileSure</span>
          </a>
          <div className="header-context">
            <span className="header-context-dot" />
            Company search
          </div>
        </div>
      </header>

      <main className="main-content">
        <section className="hero">
          <div className="hero-copy">
            <span className="eyebrow">
              <span className="eyebrow-rule" />
              COMPANY INTELLIGENCE
            </span>
            <h1>
              The right company.
              <br />
              <span>At a glance.</span>
            </h1>
            <p>
              Search trusted company records by name, former name, or company number.
              <br className="desktop-break" /> Find the detail that makes the difference.
            </p>
          </div>
          <div className="hero-seal" aria-hidden="true">
            <div className="hero-seal-inner">
              <svg viewBox="0 0 64 64" fill="none">
                <path d="M13 48V19l19-9 19 9v29M8 52h48M23 27h18M23 35h18M23 43h10" />
              </svg>
            </div>
          </div>
          <div className="hero-orbit hero-orbit-one" aria-hidden="true" />
          <div className="hero-orbit hero-orbit-two" aria-hidden="true" />
        </section>

        <section className="search-panel" aria-label="Search companies">
          <div className="search-panel-heading">
            <div>
              <span className="section-kicker">COMPANY LOOKUP</span>
              <h2>Search the company register</h2>
            </div>
            <span className="record-count">
              <span className="record-count-dot" />
              {companies.length ? `${companies.length} records` : "Company records"}
            </span>
          </div>

          <label htmlFor="company-search" className="search-label">
            Company name or number
          </label>
          <div className="search-input-wrap">
            <svg
              aria-hidden="true"
              className="search-icon"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" d="m16 16 4 4" />
            </svg>
            <input
              id="company-search"
              ref={searchInputRef}
              autoComplete="off"
              className="search-input"
              placeholder="Try a company name, former name, or company number"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
            {query ? (
              <button
                aria-label="Clear search"
                className="search-clear"
                onClick={() => {
                  setQuery("");
                  searchInputRef.current?.focus();
                }}
                title="Clear search"
                type="button"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            ) : (
              <span className="search-shortcut" aria-hidden="true">
                SEARCH
              </span>
            )}
          </div>
          <p aria-live="polite" className="query-notice">
            {queryNotice ?? ""}
          </p>

          <div className="example-searches">
            <span className="example-label">TRY AN EXAMPLE</span>
            <div className="example-list">
              {exampleSearches.map((example) => (
                <button
                  className="example-chip"
                  key={example.label}
                  onClick={() => setQuery(example.query)}
                  type="button"
                >
                  {example.label}
                  <svg aria-hidden="true" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8h9m-4-4 4 4-4 4" />
                  </svg>
                </button>
              ))}
            </div>
          </div>

          <div className="filter-divider" />
          <SearchFilters
            states={states}
            statuses={statuses}
            state={state}
            status={status}
            onStateChange={setState}
            onStatusChange={setStatus}
          />
        </section>

        <section aria-live="polite" aria-busy={loading} className="results-section">
          {loading && (
            <div className="state-card loading-card">
              <span className="loading-spinner" />
              <span>Preparing company records…</span>
            </div>
          )}

          {!loading && loadError && (
            <div className="state-card error-card">
              <span className="state-icon error-icon" aria-hidden="true">!</span>
              <div>
                <h2>Company records couldn’t be loaded</h2>
                <p>{loadError} Check your connection and try again.</p>
              </div>
              <button
                className="primary-button"
                onClick={() => setRetryCount((count) => count + 1)}
                type="button"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !loadError && !hasQuery && (
            <div className="first-visit">
              <div className="first-visit-heading">
                <div>
                  <span className="section-kicker">A CLEARER WAY TO LOOK UP A COMPANY</span>
                  <h2>Start with what you know</h2>
                </div>
                <span className="first-visit-note">Three simple ways to find a record</span>
              </div>
              <div className="search-type-grid">
                {searchTypes.map((item) => (
                  <article className="search-type-card" key={item.number}>
                    <div className="search-type-topline">
                      <span className="search-type-icon">{item.icon}</span>
                      <span className="search-type-number">{item.number}</span>
                    </div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                  </article>
                ))}
              </div>
            </div>
          )}

          {!loading && !loadError && hasQuery && matches.length === 0 && (
            <div className="state-card no-results-card">
              <span className="state-icon no-results-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 4 4" />
                </svg>
              </span>
              <div>
                <span className="section-kicker">NO RECORDS FOUND</span>
                <h2>No matching companies</h2>
                <p>No results for “{query.slice(0, 200)}”.</p>
                <p>{NO_MATCH_SUGGESTION}</p>
              </div>
            </div>
          )}

          {!loading && !loadError && hasQuery && matches.length > 0 && (
            <div className="results-list">
              <div className="results-heading">
                <div>
                  <span className="section-kicker">SEARCH RESULTS</span>
                  <h2>
                    {matches.length} {matches.length === 1 ? "company" : "companies"} found
                  </h2>
                </div>
              </div>
              <div className="result-cards">
                {matches.map((match) => (
                  <CompanyCard
                    key={match.company.company_number}
                    match={match}
                    query={query}
                  />
                ))}
              </div>
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span className="footer-brand">FileSure</span>
          <span>All company records shown are made up for demonstration purposes.</span>
        </div>
      </footer>
    </div>
  );
}
