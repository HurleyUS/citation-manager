import { describe, expect, it } from "bun:test";
import { summarizeSubmissions } from "./submissionStatus";

describe("summarizeSubmissions", () => {
  it("computes counts and completion percentage in a single pass", () => {
    const summary = summarizeSubmissions([
      { status: "pending" },
      { status: "submitted" },
      { status: "verified" },
      { status: "failed" },
    ]);

    expect(summary).toEqual({
      total: 4,
      pending: 1,
      submitted: 1,
      verified: 1,
      failed: 1,
      completionPercentage: 50,
    });
  });

  it("returns 0% completion for empty submissions without NaN", () => {
    expect(summarizeSubmissions([])).toEqual({
      total: 0,
      pending: 0,
      submitted: 0,
      verified: 0,
      failed: 0,
      completionPercentage: 0,
    });
  });
});
