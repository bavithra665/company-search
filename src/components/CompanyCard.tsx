import { useState } from "react";
import { getHighlightedWords } from "../search/searchCompanies";
import { normalizeText } from "../search/normalize";
import type { CompanyMatch } from "../types/company";

const capitalFormatter = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 2,
});

interface CompanyCardProps {
  match: CompanyMatch;
  query: string;
  isCopied: boolean;
  onCopyCompanyNumber: (companyNumber: string) => Promise<void>;
}

function HighlightedText({ value, words }: { value: string; words: Set<string> }) {
  return (
    <>
      {value.split(/([\p{L}\p{N}]+)/gu).map((part, index) =>
        words.has(normalizeText(part)) ? (
          <mark className="matched-text" key={`${part}-${index}`}>
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}

function formatIncorporatedDate(value: string): string {
  const parts = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!parts) {
    return value;
  }

  const [, year, month, day] = parts;
  const date = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day)));
  if (date.toISOString().slice(0, 10) !== value) {
    return value;
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function formatCapital(value: string): string {
  const amount = Number(value);
  if (!Number.isFinite(amount)) {
    return value;
  }
  if (amount >= 10_000_000) {
    return `${capitalFormatter.format(amount / 10_000_000)} crore`;
  }
  if (amount >= 100_000) {
    return `${capitalFormatter.format(amount / 100_000)} lakh`;
  }
  return capitalFormatter.format(amount);
}

function statusClass(status: string): string {
  switch (status) {
    case "Active":
      return "status-active";
    case "Strike Off":
      return "status-strike-off";
    case "Amalgamated":
      return "status-amalgamated";
    case "Under Liquidation":
      return "status-under-liquidation";
    default:
      return "status-neutral";
  }
}

export function CompanyCard({
  match,
  query,
  isCopied,
  onCopyCompanyNumber,
}: CompanyCardProps) {
  const { company } = match;
  const [copyError, setCopyError] = useState(false);
  const targetIsNumber =
    match.kind === "company-number" || match.reason.toLocaleLowerCase("en").includes("company number");
  const targetIsOldName =
    match.kind === "old-name" || match.reason.toLocaleLowerCase("en").includes("old name");
  const highlightedValue = targetIsNumber
    ? company.company_number
    : targetIsOldName
      ? company.old_name
      : company.name;
  const highlightedWords = getHighlightedWords(query, highlightedValue);

  async function copyCompanyNumber() {
    setCopyError(false);
    try {
      await onCopyCompanyNumber(company.company_number);
    } catch {
      setCopyError(true);
    }
  }

  return (
    <article
      className="company-card"
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--spotlight-x", `${event.clientX - bounds.left}px`);
        event.currentTarget.style.setProperty("--spotlight-y", `${event.clientY - bounds.top}px`);
      }}
    >
      <div className="company-card-top">
        <div className="company-identity">
          <div className="company-badges">
            <span className="match-badge">{match.reason}</span>
          </div>
          <h3>
            <HighlightedText
              value={company.name}
              words={targetIsNumber || targetIsOldName ? new Set() : highlightedWords}
            />
          </h3>
          {company.old_name && (
            <p className="former-name">
              Formerly{" "}
              <span>
                <HighlightedText
                  value={company.old_name}
                  words={targetIsOldName ? highlightedWords : new Set()}
                />
              </span>
            </p>
          )}
        </div>
        <div className="company-number">
          <span>COMPANY NUMBER</span>
          <div className="company-number-line">
            <strong>
              <HighlightedText
                value={company.company_number}
                words={targetIsNumber ? highlightedWords : new Set()}
              />
            </strong>
            <button
              aria-label={`Copy company number ${company.company_number}`}
              aria-live="polite"
              className="copy-number-button"
              onClick={copyCompanyNumber}
              title="Copy company number"
              type="button"
            >
              {isCopied ? (
                <>
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                    <path d="m4 10 4 4 8-8" />
                  </svg>
                  Copied
                </>
              ) : (
                <>
                  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
                    <rect x="7" y="7" width="9" height="10" rx="1.5" />
                    <path d="M13 7V5.5A1.5 1.5 0 0 0 11.5 4h-6A1.5 1.5 0 0 0 4 5.5v7A1.5 1.5 0 0 0 5.5 14H7" />
                  </svg>
                  Copy
                </>
              )}
            </button>
          </div>
          {copyError && (
            <span className="copy-error" role="status">
              Couldn’t copy. Select the number to copy it.
            </span>
          )}
        </div>
      </div>

      <dl className="company-facts">
        <div>
          <dt>REGISTERED STATE</dt>
          <dd>{company.state}</dd>
        </div>
        <div>
          <dt>COMPANY STATUS</dt>
          <dd>
            <span className={`status-badge status-fact-badge ${statusClass(company.status)}`}>
              {company.status}
            </span>
          </dd>
        </div>
        <div>
          <dt>INCORPORATED</dt>
          <dd>{formatIncorporatedDate(company.incorporated)}</dd>
        </div>
        <div>
          <dt>PAID-UP CAPITAL</dt>
          <dd className="capital-value">
            <span className="rupee-symbol">₹</span>
            {formatCapital(company.paid_up_capital_inr)}
          </dd>
        </div>
      </dl>
    </article>
  );
}
