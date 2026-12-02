import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("CORS configuration", () => {
    it("allows requests from the frontend development origin", async () => {
        const response = await request(app)
            .get("/")
            .set("Origin", "http://localhost:5173");

        expect(response.statusCode).toBe(200);
        expect(response.headers["access-control-allow-origin"]).toBe(
            "http://localhost:5173"
        );
    });

    it("does not allow requests from disallowed origins", async () => {
        const response = await request(app)
            .get("/")
            .set("Origin", "http://malicious-site.com");

        expect(response.statusCode).toBe(200);
        expect(response.headers["access-control-allow-origin"]).toBeUndefined();
    });
});
