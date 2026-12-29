import { describe, expect, it } from "vitest";
import affiliates from "../src/data/affiliates.json";

const LEXWARE_AWIN =
  "https://www.awin1.com/awclick.php?gid=508718&mid=13787&awinaffid=3201247&linkid=3827001&clickref=";

describe("Affiliate links", () => {
  it("keeps the Lexware Office Awin link exactly unchanged", () => {
    const lexware = affiliates.providers.find((provider) => provider.id === "lexware");
    expect(lexware?.url).toBe(LEXWARE_AWIN);
    expect(lexware?.url.endsWith("clickref=")).toBe(true);
  });

  it("leaves the other provider homepages unchanged", () => {
    const urls = Object.fromEntries(
      affiliates.providers.map((provider) => [provider.id, provider.url]),
    );
    expect(urls.sevdesk).toBe("https://sevdesk.de/");
    expect(urls.fastbill).toBe("https://www.fastbill.com/");
    expect(urls.holvi).toBe("https://www.holvi.com/de/");
    expect(urls.qonto).toBe("https://qonto.com/de");
  });
});
