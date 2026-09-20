import express, { Request, Response, NextFunction } from "express";
import { rateLimiter } from "./middleware/rateLimiter";
import { UrlService } from "./services/urlService";

const app = express();
const urlService = new UrlService();

// Parse JSON request bodies
app.use(express.json());

/**
 * POST /shorten
 * Body: { "url": "https://example.com/..." }
 * Success: 201 { code, shortUrl }
 * Error:   400 { error }
 */
app.post("/shorten", rateLimiter, (req: Request, res: Response) => {
  const { url } = req.body;

  if (!url || typeof url !== "string") {
    return res.status(400).json({ error: "Missing or invalid 'url' field" });
  }

  try {
    const code = urlService.shorten(url);
    const shortUrl = `https://short.ly/${code}`;

    return res.status(201).json({
      code,
      shortUrl,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to shorten URL";
    return res.status(400).json({ error: message });
  }
});

/**
 * GET /:code
 * Success: 301 Redirect to the original long URL
 * Error:   404 { error }
 */
app.get("/:code", (req: Request, res: Response) => {
  const { code } = req.params;

  const longUrl = urlService.resolve(code);

  if (!longUrl) {
    return res.status(404).json({ error: "Short code not found" });
  }

  // 301 = Permanent Redirect (common for URL shorteners)
  return res.redirect(301, longUrl);
});

// Basic error handler for unexpected errors
app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Internal server error" });
});

export { app, urlService };