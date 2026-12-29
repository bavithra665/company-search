import type { Company, CompanyFilters, CompanyMatch } from "../types/company";
import { coreNameWords, normalizeCompanyNumber, normalizeText } from "./normalize";

export const MAX_QUERY_LENGTH = 200;
export const LONG_QUERY_NOTICE = "Only the first 200 characters are searched.";
export const NO_MATCH_SUGGESTION =
  "Try searching just the company name or company number, check the spelling, or clear a filter.";

const MATCH_RANK = {
  companyNumber: 0,
  currentName: 1,
  oldName: 2,
  prefix: 3,
  allWords: 4,
  fuzzy: 5,
} as const;

interface RankedMatch {
  kind: CompanyMatch["kind"];
  reason: string;
  rank: number;
  tieBreak: number;
}

interface NameCandidate {
  value: string;
  words: string[];
  coreWords: string[];
  coreText: string;
  kind: "current-name" | "old-name";
  rank: number;
  priority: number;
  label: "current name" | "old name";
}

type NameSource = Pick<NameCandidate, "value" | "kind" | "rank" | "priority" | "label">;

export function getQueryNotice(query: string): string | null {
  return query.length > MAX_QUERY_LENGTH ? LONG_QUERY_NOTICE : null;
}

function damerauLevenshtein(left: string, right: string): number {
  const leftChars = Array.from(left);
  const rightChars = Array.from(right);
  const maxDistance = leftChars.length + rightChars.length;
  const matrix = Array.from({ length: leftChars.length + 2 }, () =>
    Array<number>(rightChars.length + 2).fill(0),
  );
  const lastSeen = new Map<string, number>();

  matrix[0][0] = maxDistance;
  for (let leftIndex = 0; leftIndex <= leftChars.length; leftIndex += 1) {
    matrix[leftIndex + 1][0] = maxDistance;
    matrix[leftIndex + 1][1] = leftIndex;
  }
  for (let rightIndex = 0; rightIndex <= rightChars.length; rightIndex += 1) {
    matrix[0][rightIndex + 1] = maxDistance;
    matrix[1][rightIndex + 1] = rightIndex;
  }

  for (let leftIndex = 1; leftIndex <= leftChars.length; leftIndex += 1) {
    let lastMatchColumn = 0;
    for (let rightIndex = 1; rightIndex <= rightChars.length; rightIndex += 1) {
      const previousMatchRow = lastSeen.get(rightChars[rightIndex - 1]) ?? 0;
      const previousMatchColumn = lastMatchColumn;
      const substitutionCost = leftChars[leftIndex - 1] === rightChars[rightIndex - 1] ? 0 : 1;
      if (substitutionCost === 0) {
        lastMatchColumn = rightIndex;
      }

      matrix[leftIndex + 1][rightIndex + 1] = Math.min(
        matrix[leftIndex][rightIndex] + substitutionCost,
        matrix[leftIndex + 1][rightIndex] + 1,
        matrix[leftIndex][rightIndex + 1] + 1,
        matrix[previousMatchRow][previousMatchColumn] +
          (leftIndex - previousMatchRow - 1) +
          1 +
          (rightIndex - previousMatchColumn - 1),
      );
    }
    lastSeen.set(leftChars[leftIndex - 1], leftIndex);
  }

  return matrix[leftChars.length + 1][rightChars.length + 1];
}

function maxWordDistance(word: string): number {
  if (word.length <= 3) {
    return 0;
  }
  if (word.length <= 7) {
    return 1;
  }
  return 2;
}

function wordDistance(queryWord: string, nameWord: string): number | null {
  const limit = maxWordDistance(queryWord);
  if (Math.abs(queryWord.length - nameWord.length) > limit) {
    return null;
  }

  const distance = damerauLevenshtein(queryWord, nameWord);
  return distance <= limit ? distance : null;
}

function bestDistinctWordAssignment(queryWords: string[], nameWords: string[]): number | null {
  if (queryWords.length > nameWords.length) {
    return null;
  }

  const options = queryWords
    .map((queryWord) =>
      nameWords.flatMap((nameWord, index) => {
        const distance = wordDistance(queryWord, nameWord);
        return distance === null ? [] : [{ index, distance }];
      }),
    )
    .sort((left, right) => left.length - right.length);

  if (options.some((wordOptions) => wordOptions.length === 0)) {
    return null;
  }

  const used = new Set<number>();
  let bestDistance = Number.POSITIVE_INFINITY;
  function assignWord(queryIndex: number, totalDistance: number) {
    if (totalDistance >= bestDistance) {
      return;
    }
    if (queryIndex === options.length) {
      bestDistance = totalDistance;
      return;
    }

    for (const option of options[queryIndex]) {
      if (!used.has(option.index)) {
        used.add(option.index);
        assignWord(queryIndex + 1, totalDistance + option.distance);
        used.delete(option.index);
      }
    }
  }

  assignWord(0, 0);
  return Number.isFinite(bestDistance) ? bestDistance : null;
}

export function getHighlightedWords(query: string, value: string): Set<string> {
  const queryWords = normalizeText(query.slice(0, MAX_QUERY_LENGTH))
    .split(" ")
    .filter(Boolean);
  const valueWords = value.match(/[\p{L}\p{N}]+/gu) ?? [];
  const highlights = new Set<string>();
  const compactValue = normalizeCompanyNumber(value);

  if (
    /^[A-Z0-9]{19,23}$/.test(compactValue) &&
    companyNumberCandidates(query).some(
      (candidate) =>
        Math.abs(candidate.length - compactValue.length) <= 2 &&
        damerauLevenshtein(candidate, compactValue) <= 2,
    )
  ) {
    highlights.add(normalizeText(value));
  }

  for (const valueWord of valueWords) {
    const normalizedWords = normalizeText(valueWord).split(" ").filter(Boolean);
    if (
      queryWords.some((queryWord) =>
        normalizedWords.some(
          (normalizedWord) =>
            queryWord === normalizedWord || wordDistance(queryWord, normalizedWord) !== null,
        ),
      )
    ) {
      normalizedWords.forEach((word) => highlights.add(word));
    }
  }

  return highlights;
}

function startsWithWords(prefix: string[], words: string[]): boolean {
  return prefix.length > 0 && prefix.length <= words.length &&
    prefix.every((word, index) => word === words[index]);
}

function containsWords(words: string[], phrase: string[]): boolean {
  if (phrase.length === 0 || phrase.length > words.length) {
    return false;
  }

  return words.some((_, start) =>
    phrase.every((word, index) => words[start + index] === word),
  );
}

function companyNumberCandidates(rawQuery: string): string[] {
  const candidates = new Set(
    (rawQuery.match(/\b[A-Z0-9]{19,23}\b/gi) ?? []).map(normalizeCompanyNumber),
  );
  const punctuationTrimmed = rawQuery
    .normalize("NFKC")
    .replace(/[\p{P}\p{Z}\s]+/gu, "");
  const compact = normalizeCompanyNumber(rawQuery);

  if (
    /^[\p{L}\p{N}\p{P}\p{Z}]+$/u.test(rawQuery.normalize("NFKC")) &&
    /^[A-Z0-9]{19,23}$/i.test(compact) &&
    /^[A-Z0-9]{19,23}$/i.test(punctuationTrimmed)
  ) {
    candidates.add(compact);
  }

  return [...candidates];
}

function bestCompanyNumberMatch(company: Company, candidates: string[]): RankedMatch | null {
  const number = normalizeCompanyNumber(company.company_number);

  if (candidates.includes(number)) {
    return {
      kind: "company-number",
      reason: "Exact company number",
      rank: MATCH_RANK.companyNumber,
      tieBreak: 0,
    };
  }

  const approximateDistance = candidates.reduce<number | null>((best, candidate) => {
    if (
      !/^[A-Z0-9]{19,23}$/.test(candidate) ||
      !/[A-Z]/.test(candidate.slice(1)) ||
      !/\d/.test(candidate)
    ) {
      return best;
    }

    const lengthDifference = Math.abs(candidate.length - number.length);
    if (lengthDifference > 2) {
      return best;
    }

    const distance = damerauLevenshtein(candidate, number);
    return distance <= 2 && (best === null || distance < best) ? distance : best;
  }, null);

  return approximateDistance === null
    ? null
    : {
        kind: "fuzzy",
        reason: "Approximate company number",
        rank: MATCH_RANK.fuzzy,
        tieBreak: approximateDistance,
      };
}

function buildNameCandidates(company: Company): NameCandidate[] {
  const names: NameSource[] = [
    {
      value: company.name,
      kind: "current-name",
      rank: MATCH_RANK.currentName,
      priority: 0,
      label: "current name",
    },
  ];

  if (company.old_name.trim()) {
    names.push({
      value: company.old_name,
      kind: "old-name",
      rank: MATCH_RANK.oldName,
      priority: 1,
      label: "old name",
    });
  }

  return names.map((name) => {
    const normalized = normalizeText(name.value);
    const coreWords = coreNameWords(name.value);
    return {
      ...name,
      words: normalized ? normalized.split(" ") : [],
      coreWords,
      coreText: coreWords.join(" "),
    };
  });
}

function bestNameMatch(company: Company, rawQuery: string): RankedMatch | null {
  const normalizedQuery = normalizeText(rawQuery);
  const queryWords = normalizedQuery ? normalizedQuery.split(" ") : [];
  const queryCoreWords = coreNameWords(rawQuery);
  const queryCoreText = queryCoreWords.join(" ");
  const candidates = buildNameCandidates(company);
  const matches: RankedMatch[] = [];

  for (const candidate of candidates) {
    if (normalizedQuery === candidate.words.join(" ")) {
      matches.push({
        kind: candidate.kind,
        reason: `Exact ${candidate.label}`,
        rank: candidate.rank,
        tieBreak: 0,
      });
    } else if (containsWords(queryWords, candidate.words)) {
      matches.push({
        kind: candidate.kind,
        reason: `Exact ${candidate.label} in query`,
        rank: candidate.rank,
        tieBreak: 0,
      });
    }

    if (
      queryCoreText &&
      candidate.coreText &&
      (queryCoreText === candidate.coreText ||
        containsWords(queryCoreWords, candidate.coreWords))
    ) {
      matches.push({
        kind: candidate.kind,
        reason: `Approximate ${candidate.label} (omitted suffix or India)`,
        rank: candidate.rank,
        tieBreak: 1,
      });
    }
  }

  const exactMatches = matches
    .filter((match) => match.tieBreak === 0)
    .sort((left, right) => left.rank - right.rank);
  if (exactMatches.length > 0) {
    return exactMatches[0];
  }

  if (queryWords.length > 0) {
    for (const candidate of candidates) {
      if (
        startsWithWords(queryWords, candidate.words) ||
        startsWithWords(queryCoreWords, candidate.coreWords)
      ) {
        matches.push({
          kind: "partial",
          reason: `Approximate ${candidate.label} prefix`,
          rank: MATCH_RANK.prefix,
          tieBreak: candidate.priority,
        });
      }
    }
  }

  if (queryCoreWords.length > 0) {
    for (const candidate of candidates) {
      const totalDistance = bestDistinctWordAssignment(queryCoreWords, candidate.coreWords);
      if (totalDistance === 0) {
        matches.push({
          kind: "partial",
          reason: `Approximate ${candidate.label} (all words)`,
          rank: MATCH_RANK.allWords,
          tieBreak: candidate.priority,
        });
        continue;
      }

      if (totalDistance !== null) {
        matches.push({
          kind: "fuzzy",
          reason: `Approximate ${candidate.label} (spelling)`,
          rank: MATCH_RANK.fuzzy,
          tieBreak: totalDistance * 10 + candidate.priority,
        });
      }
    }
  }

  return matches.sort(
    (left, right) =>
      left.rank - right.rank ||
      left.tieBreak - right.tieBreak ||
      left.kind.localeCompare(right.kind),
  )[0] ?? null;
}

function bestMatch(company: Company, rawQuery: string): RankedMatch | null {
  const numberMatch = bestCompanyNumberMatch(company, companyNumberCandidates(rawQuery));
  if (numberMatch?.rank === MATCH_RANK.companyNumber) {
    return numberMatch;
  }

  const nameMatch = bestNameMatch(company, rawQuery);
  if (!numberMatch) {
    return nameMatch;
  }
  if (!nameMatch) {
    return numberMatch;
  }

  return numberMatch.rank <= nameMatch.rank ? numberMatch : nameMatch;
}

export function searchCompanies(
  companies: Company[],
  rawQuery: string,
  filters: CompanyFilters = {},
): CompanyMatch[] {
  const query = rawQuery.slice(0, MAX_QUERY_LENGTH);
  if (!normalizeText(query) && companyNumberCandidates(query).length === 0) {
    return [];
  }

  return companies
    .map((company): CompanyMatch | null => {
      if (filters.state && company.state !== filters.state) {
        return null;
      }
      if (filters.status && company.status !== filters.status) {
        return null;
      }

      const match = bestMatch(company, query);
      return match ? { company, ...match } : null;
    })
    .filter((match): match is CompanyMatch => match !== null)
    .sort(
      (left, right) =>
        left.rank - right.rank ||
        left.tieBreak - right.tieBreak ||
        left.company.company_number.localeCompare(right.company.company_number),
    );
}
