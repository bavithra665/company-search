const IGNORED_NAME_WORDS = new Set(["india"]);
const LEGAL_SUFFIX_WORDS = new Set(["private", "limited"]);

export function normalizeText(value: string): string {
  return value
    .normalize("NFKC")
    .toLocaleLowerCase("en")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (word === "pvt") {
        return "private";
      }
      if (word === "ltd") {
        return "limited";
      }
      return word;
    })
    .join(" ");
}

export function normalizeCompanyNumber(value: string): string {
  return value.normalize("NFKC").toLocaleUpperCase("en").replace(/[^A-Z0-9]/g, "");
}

export function coreNameWords(value: string): string[] {
  const words = normalizeText(value)
    .split(" ")
    .filter((word) => word && !IGNORED_NAME_WORDS.has(word));

  while (words.length > 0 && LEGAL_SUFFIX_WORDS.has(words[words.length - 1])) {
    words.pop();
  }

  return words;
}
