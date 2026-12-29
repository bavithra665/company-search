import { useEffect, useMemo, useRef, useState } from "react";
import { CompanyCard } from "./components/CompanyCard";
import { CompanyNetworkCanvas } from "./components/CompanyNetworkCanvas";
import { SearchFilters } from "./components/SearchFilters";
import { loadCompanies } from "./data/loadCompanies";
import {
  getQueryNotice,
  NO_MATCH_SUGGESTION,
  searchCompanies,
} from "./search/searchCompanies";
import { normalizeText } from "./search/normalize";
import type { Company, CompanyMatch } from "./types/company";
import type { FilterOption } from "./components/SearchFilters";
import { buildSearchUrl, readSearchUrl, type SearchUrlState } from "./search/searchUrl";

function writeSearchUrl(searchState: SearchUrlState, mode: "push" | "replace") {
  const nextUrl = buildSearchUrl(window.location.href, searchState);
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (nextUrl !== currentUrl) {
    window.history[mode === "push" ? "pushState" : "replaceState"]({}, "", nextUrl);
  }
}

function countOptions(
  optionsFrom: Company[],
  countBasis: Company[],
  key: "state" | "status",
): FilterOption[] {
  const counts = new Map<string, number>();
  for (const company of countBasis) {
    const value = company[key];
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }

  return [...new Set(optionsFrom.map((company) => company[key]))]
    .map((value) => ({ value, count: counts.get(value) ?? 0 }))
    .sort((left, right) => left.value.localeCompare(right.value));
}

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
  const [searchState, setSearchState] = useState<SearchUrlState>(() =>
    readSearchUrl(window.location.href),
  );
  const [debouncedQuery, setDebouncedQuery] = useState(searchState.query);
  const [searchBusy, setSearchBusy] = useState(false);
  const [visibleLimit, setVisibleLimit] = useState(20);
  const [copiedCompanyNumber, setCopiedCompanyNumber] = useState<string | null>(null);
  const queryHistoryStarted = useRef(false);
  const queryIdleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const copyRequestId = useRef(0);
  const { query, state, status } = searchState;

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

  useEffect(() => {
    const handlePopState = () => {
      if (queryIdleTimer.current) {
        clearTimeout(queryIdleTimer.current);
      }
      queryHistoryStarted.current = false;
      const nextState = readSearchUrl(window.location.href);
      setSearchState(nextState);
      setDebouncedQuery(nextState.query);
      setSearchBusy(false);
    };

    window.addEventListener("popstate", handlePopState);
    return () => {
      window.removeEventListener("popstate", handlePopState);
      if (queryIdleTimer.current) {
        clearTimeout(queryIdleTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    if (query === debouncedQuery) {
      setSearchBusy(false);
      return;
    }

    setSearchBusy(true);
    const debounceTimer = setTimeout(() => {
      setDebouncedQuery(query);
      writeSearchUrl(searchState, queryHistoryStarted.current ? "replace" : "push");
      queryHistoryStarted.current = true;
      setSearchBusy(false);

      if (queryIdleTimer.current) {
        clearTimeout(queryIdleTimer.current);
      }
      queryIdleTimer.current = setTimeout(() => {
        queryHistoryStarted.current = false;
      }, 900);
    }, 220);

    return () => clearTimeout(debounceTimer);
  }, [debouncedQuery, query, searchState]);

  useEffect(() => {
    setVisibleLimit(20);
  }, [debouncedQuery, state, status]);

  const searchableQuery = normalizeText(debouncedQuery).length > 0;
  const allMatches = useMemo(
    () => (searchableQuery ? searchCompanies(companies, debouncedQuery) : []),
    [companies, debouncedQuery, searchableQuery],
  );
  const matches = useMemo(() => {
    if (searchableQuery) {
      return allMatches.filter(
        ({ company }) =>
          (!state || company.state === state) && (!status || company.status === status),
      );
    }
    if (!query && (state || status)) {
      return companies
        .filter((company) => (!state || company.state === state) && (!status || company.status === status))
        .map(
          (company): CompanyMatch => ({
            company,
            kind: "partial",
            reason: "Matched by filters",
            rank: 6,
            tieBreak: 0,
          }),
        )
        .sort((left, right) => left.company.company_number.localeCompare(right.company.company_number));
    }
    return [];
  }, [allMatches, companies, query, searchableQuery, state, status]);
  const matchesIgnoringState = useMemo(
    () =>
      searchableQuery && state
        ? allMatches.filter(({ company }) => !status || company.status === status)
        : [],
    [allMatches, searchableQuery, state, status],
  );
  const matchesIgnoringStatus = useMemo(
    () =>
      searchableQuery && status
        ? allMatches.filter(({ company }) => !state || company.state === state)
        : [],
    [allMatches, searchableQuery, state, status],
  );
  const countBasis = searchableQuery ? allMatches.map((match) => match.company) : companies;
  const states = useMemo(() => countOptions(companies, countBasis, "state"), [companies, countBasis]);
  const statuses = useMemo(
    () => countOptions(companies, countBasis, "status"),
    [companies, countBasis],
  );
  const visibleMatches = matches.slice(0, visibleLimit);
  const queryNotice = getQueryNotice(query);
  const hasQuery = query.length > 0;
  const invalidQuery = hasQuery && normalizeText(query).length === 0;
  const hasFilters = Boolean(state || status);
  const firstVisit = !hasQuery && !hasFilters;
  const filteredOutMatches = searchableQuery && allMatches.length > 0 && matches.length === 0;

  function updateSearchState(
    nextState: SearchUrlState,
    mode: "push" | "replace" = "push",
  ) {
    setSearchState(nextState);
    writeSearchUrl(nextState, mode);
  }

  async function copyCompanyNumber(companyNumber: string) {
    const requestId = ++copyRequestId.current;
    setCopiedCompanyNumber(null);
    await navigator.clipboard.writeText(companyNumber);
    if (requestId === copyRequestId.current) {
      setCopiedCompanyNumber(companyNumber);
    }
  }

  function clearFilters() {
    queryHistoryStarted.current = false;
    updateSearchState({ ...searchState, state: "", status: "" });
  }

  return (
    <div className="app-shell">
      <CompanyNetworkCanvas />
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="site-header-inner">
          <a className="brand" href="/" aria-label="FileSure home">
            <img alt="" className="brand-logo" src="/filesure-logo.png" />
          </a>
          <div className="header-context">
            <span className="header-context-dot" />
            Company search
          </div>
        </div>
      </header>

      <main className="main-content" id="main-content">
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
              Search company records by name, former name, or company number.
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
              className={query ? "search-input has-clear" : "search-input"}
              placeholder="Try a company name, former name, or company number"
              type="search"
              value={query}
              onChange={(event) =>
                setSearchState({ ...searchState, query: event.target.value })
              }
            />
            {query ? (
              <button
                aria-label="Clear search"
                className="search-clear"
                onClick={() => {
                  setSearchState({ ...searchState, query: "" });
                  searchInputRef.current?.focus();
                }}
                title="Clear search"
                type="button"
              >
                <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                  <path d="m5 5 10 10M15 5 5 15" />
                </svg>
              </button>
            ) : null}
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
                  onClick={() =>
                    setSearchState({ ...searchState, query: example.query })
                  }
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
            onStateChange={(value) => {
              queryHistoryStarted.current = false;
              updateSearchState({ ...searchState, state: value });
            }}
            onStatusChange={(value) => {
              queryHistoryStarted.current = false;
              updateSearchState({ ...searchState, status: value });
            }}
          />
          {hasFilters && (
            <div className="active-filters" aria-label="Active filters">
              <span className="active-filters-label">FILTERING BY</span>
              {state && (
                <button
                  className="filter-chip"
                  onClick={() => {
                    queryHistoryStarted.current = false;
                    updateSearchState({ ...searchState, state: "" });
                  }}
                  type="button"
                >
                  State: {state}
                  <span aria-hidden="true">×</span>
                  <span className="sr-only">Remove state filter</span>
                </button>
              )}
              {status && (
                <button
                  className="filter-chip"
                  onClick={() => {
                    queryHistoryStarted.current = false;
                    updateSearchState({ ...searchState, status: "" });
                  }}
                  type="button"
                >
                  Status: {status}
                  <span aria-hidden="true">×</span>
                  <span className="sr-only">Remove status filter</span>
                </button>
              )}
              <button className="clear-all-filters" onClick={clearFilters} type="button">
                Clear all
              </button>
            </div>
          )}
        </section>

        <section
          aria-live="off"
          aria-busy={loading || searchBusy}
          className="results-section"
        >
          {loading && (
            <div className="state-card loading-card" role="status">
              <span className="loading-spinner" />
              <span>Preparing company records…</span>
            </div>
          )}

          {!loading && loadError && (
            <div className="state-card error-card">
              <span className="state-icon error-icon" aria-hidden="true">!</span>
              <div role="alert">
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

          {!loading && !loadError && firstVisit && (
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
                  <article
                    className="search-type-card"
                    key={item.number}
                    onPointerMove={(event) => {
                      const bounds = event.currentTarget.getBoundingClientRect();
                      event.currentTarget.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
                      event.currentTarget.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
                    }}
                  >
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

          {!loading && !loadError && invalidQuery && (
            <div className="state-card input-guidance-card" role="status">
              <span className="state-icon no-results-icon" aria-hidden="true">?</span>
              <div>
                <span className="section-kicker">SEARCH TIP</span>
                <h2>Enter a company name or number</h2>
                <p>Spaces or symbols alone don’t make a searchable company query.</p>
              </div>
            </div>
          )}

          {!loading && !loadError && searchBusy && (
            <div className="state-card loading-card search-pending-card" role="status">
              <span className="loading-spinner" />
              <span>Updating results…</span>
            </div>
          )}

          {!loading && !loadError && !searchBusy && filteredOutMatches && (
            <div className="state-card filter-empty-card" role="status">
              <span className="state-icon no-results-icon" aria-hidden="true">↗</span>
              <div>
                <span className="section-kicker">FILTERED RESULTS</span>
                {state && matchesIgnoringState.length > 0 ? (
                  <>
                    <h2>
                      {matchesIgnoringState.length}{" "}
                      {matchesIgnoringState.length === 1 ? "match is" : "matches are"} in other states
                    </h2>
                    <p>Keep the status filter and clear the state filter to see them.</p>
                    <button
                      className="inline-filter-clear"
                      onClick={() => {
                        queryHistoryStarted.current = false;
                        updateSearchState({ ...searchState, state: "" });
                      }}
                      type="button"
                    >
                      Clear state filter
                    </button>
                  </>
                ) : status && matchesIgnoringStatus.length > 0 ? (
                  <>
                    <h2>
                      {matchesIgnoringStatus.length}{" "}
                      {matchesIgnoringStatus.length === 1 ? "match has" : "matches have"} other statuses
                    </h2>
                    <p>Keep the state filter and clear the status filter to see them.</p>
                    <button
                      className="inline-filter-clear"
                      onClick={() => {
                        queryHistoryStarted.current = false;
                        updateSearchState({ ...searchState, status: "" });
                      }}
                      type="button"
                    >
                      Clear status filter
                    </button>
                  </>
                ) : (
                  <>
                    <h2>Matches are hidden by the selected filters</h2>
                    <p>Clear one or more filters to see matching company records.</p>
                    <button className="inline-filter-clear" onClick={clearFilters} type="button">
                      Clear all filters
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          {!loading && !loadError && !searchBusy && !firstVisit && !invalidQuery && !filteredOutMatches && matches.length === 0 && (
            <div className="state-card no-results-card" role="status">
              <span className="state-icon no-results-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none">
                  <circle cx="11" cy="11" r="7" />
                  <path d="m16 16 4 4" />
                </svg>
              </span>
              <div>
                <span className="section-kicker">NO RECORDS FOUND</span>
                <h2>No matching companies</h2>
                <p>
                  {hasQuery
                    ? `No results for “${debouncedQuery.slice(0, 200)}”.`
                    : "No company records match these filters."}
                </p>
                {hasQuery && <p>{NO_MATCH_SUGGESTION}</p>}
              </div>
            </div>
          )}

          {!loading && !loadError && !invalidQuery && matches.length > 0 && (
            <div className="results-list">
              <div className="results-heading">
                <div>
                  <span className="section-kicker">SEARCH RESULTS</span>
                  <h2 aria-atomic="true" aria-live="polite">
                    {matches.length} {matches.length === 1 ? "company" : "companies"} found
                  </h2>
                </div>
                {searchBusy && <span className="results-updating">Updating…</span>}
              </div>
              <div className="result-cards">
                {visibleMatches.map((match) => (
                  <CompanyCard
                    key={match.company.company_number}
                    match={match}
                    query={debouncedQuery}
                    isCopied={copiedCompanyNumber === match.company.company_number}
                    onCopyCompanyNumber={copyCompanyNumber}
                  />
                ))}
              </div>
              {visibleLimit < matches.length && (
                <div className="load-more-wrap">
                  <span>
                    Showing {visibleMatches.length} of {matches.length}
                  </span>
                  <button
                    className="load-more-button"
                    onClick={() => setVisibleLimit((limit) => limit + 20)}
                    type="button"
                  >
                    Show 20 more
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      <footer className="site-footer">
        <div className="site-footer-inner">
          <span className="footer-brand">FILESURE</span>
          <span>All company records shown are made up for demonstration purposes.</span>
        </div>
      </footer>
    </div>
  );
}
