import { generateRandomCode } from "../utils/codeGenerator";

const CODE_LENGTH = 6;
const MAX_RETRIES = 10;

/**
 * Simple URL validation for Version 1.
 * Accepts http:// and https:// URLs of reasonable length.
 */
export function isValidUrl(url: string): boolean {
  if (!url || typeof url !== "string") return false;
  if (url.length < 10 || url.length > 2048) return false;

  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * In-memory URL Shortener service.
 * Stores mappings of shortCode → longUrl.
 */
export class UrlService {
  private store = new Map<string, string>();

  /**
   * Shortens a long URL.
   * - Validates the URL
   * - Generates a unique short code (with collision retries)
   * - Stores the mapping
   * - Returns the short code
   */
  shorten(longUrl: string): string {
    if (!isValidUrl(longUrl)) {
      throw new Error("Invalid URL: must be a valid http or https URL");
    }

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      const code = generateRandomCode(CODE_LENGTH);

      if (!this.store.has(code)) {
        this.store.set(code, longUrl);
        return code;
      }
      // Collision → retry
    }

    throw new Error(
      `Failed to generate a unique short code after ${MAX_RETRIES} attempts`
    );
  }

  /**
   * Resolves a short code back to the original long URL.
   * Returns undefined if the code does not exist.
   */
  resolve(code: string): string | undefined {
    return this.store.get(code);
  }

  /** Helper for tests / debugging – returns current number of stored URLs */
  size(): number {
    return this.store.size;
  }

  /** Helper for tests – clears the store */
  clear(): void {
    this.store.clear();
  }
}