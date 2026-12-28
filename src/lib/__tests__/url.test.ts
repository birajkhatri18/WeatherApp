import { afterEach, describe, expect, it, vi } from "vitest";
import type { Place } from "../types";
import { readCityParam, writeCityToUrl } from "../url";

function stubWindow(href: string) {
  const replaceState = vi.fn();
  const url = new URL(href);
  const win = {
    location: { href: url.toString(), search: url.search },
    history: { replaceState },
  };
  vi.stubGlobal("window", win);
  return { replaceState };
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("readCityParam", () => {
  it("reads city and uppercases the country hint", () => {
    stubWindow("https://example.com/?city=Kathmandu&country=np");
    expect(readCityParam()).toEqual({ name: "Kathmandu", country: "NP" });
  });

  it("ignores blank values and unrelated params", () => {
    stubWindow("https://example.com/?city=%20%20&country=NP");
    expect(readCityParam()).toBeNull();
    stubWindow("https://example.com/");
    expect(readCityParam()).toBeNull();
    stubWindow("https://example.com/?foo=bar");
    expect(readCityParam()).toBeNull();
  });
});

describe("writeCityToUrl", () => {
  const place: Place = {
    id: "27.717,85.324",
    name: "Kathmandu",
    country: "Nepal",
    countryCode: "np",
    lat: 27.7172,
    lon: 85.324,
  };

  it("writes city and country without adding history entries", () => {
    const { replaceState } = stubWindow("https://example.com/?city=Old&country=XX");
    writeCityToUrl(place);
    expect(replaceState).toHaveBeenCalledTimes(1);
    const [state, , target] = replaceState.mock.calls[0];
    expect(state).toBeNull();
    const written = new URL(String(target));
    expect(written.searchParams.get("city")).toBe("Kathmandu");
    expect(written.searchParams.get("country")).toBe("NP");
  });

  it("drops a stale country parameter when the place has none", () => {
    const { replaceState } = stubWindow("https://example.com/?city=Old&country=XX");
    writeCityToUrl({ ...place, countryCode: undefined });
    const written = new URL(String(replaceState.mock.calls[0][2]));
    expect(written.searchParams.get("city")).toBe("Kathmandu");
    expect(written.searchParams.has("country")).toBe(false);
  });

  it("keeps unrelated query parameters", () => {
    const { replaceState } = stubWindow("https://example.com/?utm=abc");
    writeCityToUrl(place);
    const written = new URL(String(replaceState.mock.calls[0][2]));
    expect(written.searchParams.get("utm")).toBe("abc");
    expect(written.searchParams.get("city")).toBe("Kathmandu");
  });

  it("omits city params for current-location places", () => {
    const { replaceState } = stubWindow("https://example.com/?city=Old&country=XX");
    writeCityToUrl({ ...place, isCurrentLocation: true });
    const written = new URL(String(replaceState.mock.calls[0][2]));
    expect(written.searchParams.has("city")).toBe(false);
    expect(written.searchParams.has("country")).toBe(false);
  });

  it("omits city params for the generic My location fallback name", () => {
    const { replaceState } = stubWindow("https://example.com/?city=Old");
    writeCityToUrl({ ...place, name: "My location" });
    const written = new URL(String(replaceState.mock.calls[0][2]));
    expect(written.searchParams.has("city")).toBe(false);
  });

  it("removes params when passed null", () => {
    const { replaceState } = stubWindow("https://example.com/?city=Old&country=XX&x=1");
    writeCityToUrl(null);
    const written = new URL(String(replaceState.mock.calls[0][2]));
    expect(written.searchParams.has("city")).toBe(false);
    expect(written.searchParams.has("country")).toBe(false);
    expect(written.searchParams.get("x")).toBe("1");
  });

  it("swallows history failures instead of crashing", () => {
    vi.stubGlobal("window", {
      location: { href: "https://example.com/", search: "" },
      history: {
        replaceState: () => {
          throw new Error("blocked");
        },
      },
    });
    expect(() => writeCityToUrl(place)).not.toThrow();
  });
});
