import { describe, expect, it } from "bun:test";
import { submitToFormDirectory } from "./formSubmit";

const sampleLocation = {
  businessName: "Test Pizza Co",
  address: "123 Main St",
  phone: "555-123-4567",
  city: "Austin",
  state: "TX",
  zipCode: "78701",
};

describe("submitToFormDirectory", () => {
  it("skips loading Puppeteer and launching Chromium for unimplemented directories", async () => {
    let loaderCalls = 0;
    let launchCalls = 0;
    const loadPuppeteer = () => {
      loaderCalls++;
      return {
        launch: async () => {
          launchCalls++;
          return { close: async () => {} };
        },
      };
    };

    for (const key of ["yellowpages_form", "mapquest", "dexknows", "thumbtack"]) {
      const res = await submitToFormDirectory(loadPuppeteer, key, sampleLocation);
      expect(res.success).toBe(false);
      expect(res.error).toContain("not yet implemented");
    }

    expect(loaderCalls).toBe(0);
    expect(launchCalls).toBe(0);
  });

  it("throws without loading Puppeteer for unknown directory keys", async () => {
    let loaderCalls = 0;
    const loadPuppeteer = () => {
      loaderCalls++;
      return { launch: async () => ({ close: async () => {} }) };
    };

    await expect(
      submitToFormDirectory(loadPuppeteer, "nonexistent_dir", sampleLocation),
    ).rejects.toThrow("Unknown form directory: nonexistent_dir");
    expect(loaderCalls).toBe(0);
  });
});
