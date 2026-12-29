import { describe, expect, it } from "vitest";
import { buildSearchUrl, readSearchUrl } from "./searchUrl";

describe("search URL state", () => {
  it("serializes query and filters so the search can be shared", () => {
    const url = buildSearchUrl("https://filesure.test/companies?campaign=ref#results", {
      query: "Everline Foods",
      state: "West Bengal",
      status: "Active",
    });

    expect(url).toBe(
      "/companies?campaign=ref&q=Everline+Foods&state=West+Bengal&status=Active#results",
    );
    expect(readSearchUrl(`https://filesure.test${url}`)).toEqual({
      query: "Everline Foods",
      state: "West Bengal",
      status: "Active",
    });
  });

  it("removes cleared filters while retaining the query and unrelated URL state", () => {
    const url = buildSearchUrl(
      "https://filesure.test/companies?campaign=ref&q=Bluepeak&state=Delhi&status=Active",
      { query: "Bluepeak", state: "", status: "" },
    );

    expect(url).toBe("/companies?campaign=ref&q=Bluepeak");
    expect(readSearchUrl(`https://filesure.test${url}`)).toEqual({
      query: "Bluepeak",
      state: "",
      status: "",
    });
  });
});
