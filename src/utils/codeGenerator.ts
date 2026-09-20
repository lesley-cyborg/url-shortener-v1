/**
 * Pure utility for generating random short codes.
 * Uses the Base62 alphabet (0-9, a-z, A-Z).
 * Collision handling is the responsibility of the caller (UrlService).
 */

const ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

/**
 * Generates a random string of the given length using the Base62 alphabet.
 * This function is pure and has no side effects.
 */
export function generateRandomCode(length: number = 6): string {
  let code = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * ALPHABET.length);
    code += ALPHABET[randomIndex];
  }
  return code;
}