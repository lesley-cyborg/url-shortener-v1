import { UrlService, isValidUrl } from "../services/urlService";
import * as codeGenerator from "../utils/codeGenerator";

describe("isValidUrl", () => {
  test("accepts valid https URL", () => {
    expect(isValidUrl("https://example.com/path")).toBe(true);
  });

  test("accepts valid http URL", () => {
    expect(isValidUrl("http://example.com")).toBe(true);
  });

  test("rejects non-URL string", () => {
    expect(isValidUrl("not-a-url")).toBe(false);
  });

  test("rejects empty string", () => {
    expect(isValidUrl("")).toBe(false);
  });

  test("rejects ftp protocol", () => {
    expect(isValidUrl("ftp://example.com")).toBe(false);
  });
});

describe("UrlService", () => {
  let service: UrlService;

  beforeEach(() => {
    service = new UrlService();
  });

  test("shortens a valid URL and returns a 6-character code", () => {
    const code = service.shorten("https://example.com/articles/software-engineering");
    expect(code).toHaveLength(6);
    expect(typeof code).toBe("string");
  });

  test("resolves a previously shortened code", () => {
    const longUrl = "https://example.com/very/long/path";
    const code = service.shorten(longUrl);

    const resolved = service.resolve(code);
    expect(resolved).toBe(longUrl);
  });

  test("throws on invalid URL", () => {
    expect(() => service.shorten("not-a-url")).toThrow(/Invalid URL/);
  });

  test("returns undefined for unknown code", () => {
    expect(service.resolve("nonexistent")).toBeUndefined();
  });

  test("different calls produce different codes (high probability)", () => {
    const code1 = service.shorten("https://example.com/one");
    const code2 = service.shorten("https://example.com/two");
    expect(code1).not.toBe(code2);
  });

  test("handles collision by retrying (forced collision test)", () => {
    // Force the generator to always return the same code
    const spy = jest
      .spyOn(codeGenerator, "generateRandomCode")
      .mockReturnValue("fixed1");

    // First call succeeds and stores "fixed1"
    const code1 = service.shorten("https://example.com/first");
    expect(code1).toBe("fixed1");

    // Second call will collide on every attempt → should throw after MAX_RETRIES
    expect(() => service.shorten("https://example.com/second")).toThrow(
      /Failed to generate a unique short code/
    );

    spy.mockRestore();
  });
});