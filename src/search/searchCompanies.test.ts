import { readFileSync } from "node:fs";
import Papa from "papaparse";
import { describe, expect, it } from "vitest";
import type { Company } from "../types/company";
import {
  getQueryNotice,
  LONG_QUERY_NOTICE,
  MAX_QUERY_LENGTH,
  getHighlightedWords,
  searchCompanies,
} from "./searchCompanies";
import { normalizeText } from "./normalize";

const csv = readFileSync(new URL("../../public/companies.csv", import.meta.url), "utf8");
const companies = Papa.parse<Company>(csv, {
  header: true,
  skipEmptyLines: "greedy",
  transformHeader: (header) => header.trim(),
  transform: (value) => value.trim(),
}).data;

describe("searchCompanies with the company directory", () => {
  it("finds typo-tolerant current-name matches", () => {
    const results = searchCompanies(companies, "Sahyadria Helthcare");
    const expected = results.filter((result) => result.company.name === "Sahyadriya Healthcare Private Limited");

    expect(expected.length).toBeGreaterThan(0);
    expect(expected[0]?.rank).toBe(5);
    expect(expected[0]?.reason).toBe("Approximate current name (spelling)");
  });

  it("finds a company by a former-name prefix and explains the approximate match", () => {
    const result = searchCompanies(companies, "Everline Foods").find(
      (match) => match.company.company_number === "U91543WB1991PTC100411",
    );

    expect(result?.company.name).toBe("Quillon Agro India Private Limited");
    expect(result?.company.old_name).toBe("Everline Foods Pvt Ltd");
    expect(result?.kind).toBe("old-name");
    expect(result?.reason).toBe("Approximate old name (omitted suffix or India)");
  });

  it("finds former-name collisions without hiding their current company name", () => {
    const results = searchCompanies(companies, "Udayan Healthcare");
    const vasundhra = results.find(
      (result) => result.company.company_number === "U86586MH2014PLC102740",
    );

    expect(vasundhra?.company.name).toBe("Vasundhra Packaging Limited");
    expect(vasundhra?.company.old_name).toBe("Udayan Healthcare Limited");
    expect(vasundhra?.kind).toBe("old-name");
  });

  it("returns an exact company-number match first", () => {
    const results = searchCompanies(companies, "U41667KA1994PTC104110");

    expect(results[0]?.company.company_number).toBe("U41667KA1994PTC104110");
    expect(results[0]?.company.name).toBe("Manthan Logistics Private Limited");
    expect(results[0]?.rank).toBe(0);
    expect(results[0]?.reason).toBe("Exact company number");
  });

  it("applies state and status filters to matches", () => {
    const filtered = searchCompanies(companies, "Manthan Logistics", {
      state: "Karnataka",
      status: "Active",
    });
    const excluded = searchCompanies(companies, "Manthan Logistics", {
      state: "Delhi",
      status: "Active",
    });

    expect(filtered.length).toBeGreaterThan(0);
    expect(filtered.every((result) => result.company.state === "Karnataka")).toBe(true);
    expect(filtered.every((result) => result.company.status === "Active")).toBe(true);
    expect(excluded).toEqual([]);
  });

  it("tolerates a small typo in a long company number", () => {
    const results = searchCompanies(companies, "U41667KA1994PTC104111");
    const leadingTypo = searchCompanies(companies, "V41667KA1994PTC104110");

    expect(results[0]?.company.company_number).toBe("U41667KA1994PTC104110");
    expect(results[0]?.reason).toBe("Approximate company number");
    expect(leadingTypo[0]?.company.company_number).toBe("U41667KA1994PTC104110");
    expect(leadingTypo[0]?.reason).toBe("Approximate company number");
  });

  it("normalizes case, punctuation, spacing, and Pvt/Ltd aliases", () => {
    const result = searchCompanies(companies, "  MANTHAN... Logistics Pvt. Ltd!! ").find(
      (match) => match.company.company_number === "U41667KA1994PTC104110",
    );

    expect(result?.rank).toBe(1);
    expect(result?.reason).toBe("Exact current name");
  });

  it("ranks exact wording ahead of name matches that omit India or legal suffixes", () => {
    const exact = searchCompanies(companies, "Manthan Logistics Private Limited").find(
      (result) => result.company.company_number === "U41667KA1994PTC104110",
    );
    const relaxed = searchCompanies(companies, "Manthan Logistics").find(
      (result) => result.company.company_number === "U41667KA1994PTC104110",
    );

    expect(exact?.reason).toBe("Exact current name");
    expect(relaxed?.reason).toBe("Approximate current name (omitted suffix or India)");
    expect(exact?.tieBreak).toBeLessThan(relaxed?.tieBreak ?? Number.POSITIVE_INFINITY);
  });

  it("ranks prefix and all-word matches ahead of spelling-based matches", () => {
    const prefix = searchCompanies(companies, "Manthan").find(
      (result) => result.company.company_number === "U41667KA1994PTC104110",
    );
    const allWords = searchCompanies(companies, "Logistics Manthan").find(
      (result) => result.company.company_number === "U41667KA1994PTC104110",
    );
    const fuzzy = searchCompanies(companies, "Manhtan Logistics").find(
      (result) => result.company.company_number === "U41667KA1994PTC104110",
    );

    expect(prefix?.rank).toBe(3);
    expect(prefix?.reason).toBe("Approximate current name prefix");
    expect(allWords?.rank).toBe(4);
    expect(allWords?.reason).toBe("Approximate current name (all words)");
    expect(fuzzy?.rank).toBe(5);
    expect(fuzzy?.reason).toBe("Approximate current name (spelling)");
  });

  it("ranks an exact current name above the same text on an old name", () => {
    const currentNames = new Map(
      companies.map((company) => [normalizeText(company.name), company]),
    );
    const collision = companies.find(
      (company) => company.old_name && currentNames.has(normalizeText(company.old_name)),
    );
    expect(collision).toBeDefined();

    const results = searchCompanies(companies, collision!.old_name);
    const currentNameMatch = results.find(
      (result) => normalizeText(result.company.name) === normalizeText(collision!.old_name),
    );
    const oldNameMatch = results.find(
      (result) => result.company.company_number === collision!.company_number,
    );

    expect(currentNameMatch?.rank).toBe(1);
    expect(currentNameMatch?.reason).toBe("Exact current name");
    expect(oldNameMatch?.rank).toBe(2);
    expect(oldNameMatch?.reason).toBe("Exact old name");
  });

  it("returns no weak matches for random text", () => {
    expect(searchCompanies(companies, "xqzptv")).toEqual([]);
    expect(searchCompanies(companies, "completely unrelated random text")).toEqual([]);
  });

  it("does not reuse one company word for repeated query words", () => {
    const results = searchCompanies(companies, "Manthan Manthan");

    expect(
      results.some((result) => result.company.company_number === "U41667KA1994PTC104110"),
    ).toBe(false);
  });

  it("provides the real name words to highlight for typo-tolerant matches", () => {
    const highlights = getHighlightedWords(
      "Sahyadria Helthcare",
      "Sahyadriya Healthcare Private Limited",
    );
    const oldNameHighlights = getHighlightedWords("Everline Foods", "Everline Foods Pvt Ltd");
    const numberHighlights = getHighlightedWords(
      "U41667 KA 1994 PTC 104111",
      "U41667KA1994PTC104110",
    );

    expect(highlights).toEqual(new Set(["sahyadriya", "healthcare"]));
    expect(oldNameHighlights).toEqual(new Set(["everline", "foods"]));
    expect(numberHighlights).toEqual(new Set(["u41667ka1994ptc104110"]));
  });

  it("keeps the existing 200-character query behavior", () => {
    const longQuery = `${"xqzptv ".repeat(30)}U41667KA1994PTC104110`;

    expect(longQuery.length).toBeGreaterThan(MAX_QUERY_LENGTH);
    expect(getQueryNotice(longQuery)).toBe(LONG_QUERY_NOTICE);
    expect(searchCompanies(companies, longQuery)).toEqual([]);
  });
});
