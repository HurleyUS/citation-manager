import { describe, expect, it } from "bun:test";
import { isRetryableIntegrationError, retryWithBackoff } from "./retry";

describe("integration retry policy", () => {
  it("does not retry permanent 4xx client errors", () => {
    expect(isRetryableIntegrationError("Yelp search failed (400): Bad Request")).toBe(false);
    expect(isRetryableIntegrationError("Facebook search failed (400): Bad Request")).toBe(false);
    expect(isRetryableIntegrationError("Invalid location data (400): bad")).toBe(false);
    expect(isRetryableIntegrationError("Failed to verify (404)")).toBe(false);
  });

  it("retries rate limits and transient failures", () => {
    expect(isRetryableIntegrationError("Rate limited by Yelp API - please try again later")).toBe(
      true,
    );
    expect(isRetryableIntegrationError("upstream failed (503)")).toBe(true);
    expect(isRetryableIntegrationError("network timeout")).toBe(true);
  });

  it("fails fast on a 400 instead of waiting through backoff", async () => {
    let attempts = 0;
    const started = Date.now();

    await expect(
      retryWithBackoff(async () => {
        attempts += 1;
        throw new Error("Yelp search failed (400): Bad Request");
      }),
    ).rejects.toThrow("400");

    expect(attempts).toBe(1);
    expect(Date.now() - started).toBeLessThan(200);
  });
});
