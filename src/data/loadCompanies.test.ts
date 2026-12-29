import { afterEach, describe, expect, it, vi } from "vitest";
import { loadCompanies } from "./loadCompanies";

const headers =
  "company_number,name,old_name,state,incorporated,status,paid_up_capital_inr";

function stubCsv(csv: string) {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      text: async () => csv,
    }),
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("loadCompanies", () => {
  it("rejects impossible calendar dates", async () => {
    stubCsv(
      `${headers}\nU12345KA2024PTC100000,Example Ltd,,Karnataka,2024-02-31,Active,100000`,
    );

    await expect(loadCompanies()).rejects.toThrow("invalid incorporation date");
  });

  it("accepts a valid leap-day incorporation date", async () => {
    stubCsv(
      `${headers}\nU12345KA2024PTC100000,Example Ltd,,Karnataka,2024-02-29,Active,100000`,
    );

    await expect(loadCompanies()).resolves.toHaveLength(1);
  });
});
