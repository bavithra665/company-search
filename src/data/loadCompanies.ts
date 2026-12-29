import Papa from "papaparse";
import type { Company } from "../types/company";

const requiredColumns: (keyof Company)[] = [
  "company_number",
  "name",
  "old_name",
  "state",
  "incorporated",
  "status",
  "paid_up_capital_inr",
];

function isValidDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

export async function loadCompanies(signal?: AbortSignal): Promise<Company[]> {
  const response = await fetch("/companies.csv", { signal });
  if (!response.ok) {
    throw new Error(`The company list returned an HTTP ${response.status} error.`);
  }

  const csv = await response.text();
  const parsed = Papa.parse<Record<string, string>>(csv, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (header) => header.trim(),
    transform: (value) => value.trim(),
  });

  if (parsed.errors.length > 0) {
    throw new Error("The company list contains rows that could not be read.");
  }

  const columns = parsed.meta.fields ?? [];
  const missingColumns = requiredColumns.filter((column) => !columns.includes(column));
  if (missingColumns.length > 0) {
    throw new Error(`The company list is missing required columns: ${missingColumns.join(", ")}.`);
  }

  const seenNumbers = new Set<string>();
  const companies = parsed.data.map((row, index) => {
    const company: Company = {
      company_number: row.company_number ?? "",
      name: row.name ?? "",
      old_name: row.old_name ?? "",
      state: row.state ?? "",
      incorporated: row.incorporated ?? "",
      status: row.status ?? "",
      paid_up_capital_inr: row.paid_up_capital_inr ?? "",
    };

    const missingValues = requiredColumns.filter(
      (column) => column !== "old_name" && !company[column].trim(),
    );
    if (missingValues.length > 0) {
      throw new Error(`Company row ${index + 2} is missing ${missingValues.join(", ")}.`);
    }

    if (!isValidDate(company.incorporated)) {
      throw new Error(`Company row ${index + 2} has an invalid incorporation date.`);
    }

    if (!/^\d+$/.test(company.paid_up_capital_inr)) {
      throw new Error(`Company row ${index + 2} has an invalid paid-up capital value.`);
    }

    if (seenNumbers.has(company.company_number)) {
      throw new Error(`Company row ${index + 2} repeats a company number.`);
    }
    seenNumbers.add(company.company_number);
    return company;
  });

  return companies;
}
