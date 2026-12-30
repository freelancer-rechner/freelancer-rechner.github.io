import { describe, expect, it } from "vitest";
import { defaultInput } from "../src/calc/defaults";
import {
  migratedLocation,
  readInputFromLocation,
  readInputFromUrl,
  writeInputToUrl,
} from "../src/ui/url";

describe("URL state", () => {
  it("writes calculator inputs into the fragment, not the query", () => {
    const hash = writeInputToUrl({ ...defaultInput(), wunschNettoMonat: 4200 });
    expect(hash.startsWith("#")).toBe(true);
    expect(hash.startsWith("?")).toBe(false);
    expect(hash).toContain("netto=4200");
  });

  it("reads legacy query links and prefers a fragment when both exist", () => {
    const fromQuery = readInputFromLocation("?netto=4100&jahr=2027", "", "stundensatz");
    expect(fromQuery.wunschNettoMonat).toBe(4100);

    const fromHash = readInputFromLocation("?netto=4100", "#netto=5200", "stundensatz");
    expect(fromHash.wunschNettoMonat).toBe(5200);
  });

  it("migrates an old query link to a fragment", () => {
    expect(migratedLocation("/freelancer-stundensatz-rechner/", "?netto=4100&kv=gkv", "")).toBe(
      "/freelancer-stundensatz-rechner/#netto=4100&kv=gkv",
    );
    expect(migratedLocation("/freelancer-stundensatz-rechner/", "", "#netto=4100")).toBeNull();
  });

  it("still parses a plain query string", () => {
    expect(readInputFromUrl("?satz=95", "netto").stundensatzNetto).toBe(95);
  });
});
