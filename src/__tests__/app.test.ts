import request from "supertest";
import { app, urlService } from "../app";

describe("URL Shortener API", () => {
  beforeEach(() => {
    // Clear the in-memory store between tests
    urlService.clear();
  });

  describe("POST /shorten", () => {
    test("shortens a valid URL and returns 201 with code + shortUrl", async () => {
      const response = await request(app)
        .post("/shorten")
        .send({ url: "https://example.com/articles/software-engineering" })
        .expect(201);

      expect(response.body).toHaveProperty("code");
      expect(response.body.code).toHaveLength(6);
      expect(response.body).toHaveProperty("shortUrl");
      expect(response.body.shortUrl).toMatch(/^https:\/\/short\.ly\/.+/);
    });

    test("returns 400 for invalid URL", async () => {
      const response = await request(app)
        .post("/shorten")
        .send({ url: "not-a-url" })
        .expect(400);

      expect(response.body).toHaveProperty("error");
    });

    test("returns 400 when url field is missing", async () => {
      const response = await request(app)
        .post("/shorten")
        .send({})
        .expect(400);

      expect(response.body).toHaveProperty("error");
    });
  });

  describe("GET /:code", () => {
    test("redirects (301) to the original URL for a valid code", async () => {
      // First create a short code
      const createRes = await request(app)
        .post("/shorten")
        .send({ url: "https://example.com/very/long/path" })
        .expect(201);

      const { code } = createRes.body;

      const response = await request(app)
        .get(`/${code}`)
        .expect(301);

      expect(response.headers.location).toBe("https://example.com/very/long/path");
    });

    test("returns 404 for an unknown code", async () => {
      const response = await request(app)
        .get("/nonexistent")
        .expect(404);

      expect(response.body).toHaveProperty("error");
    });
  });
});