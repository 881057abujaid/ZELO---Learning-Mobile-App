import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../../src/app.js";

describe("GET /api/v1/curriculum/worlds", () => {
    it("returns published worlds successfully", async () => {
        const response = await request(app)
            .get("/api/v1/curriculum/worlds")
            .expect(200);

        expect(response.body).toMatchObject({
            success: true,
        });

        expect(response.body.data).toBeInstanceOf(Array);
    });

    it("does not include draft worlds", async () => {
        const response = await request(app)
            .get("/api/v1/curriculum/worlds")
            .expect(200);

        const worldIds = response.body.data.map(
            (world: { id: string }) => world.id,
        );

        expect(worldIds).not.toContain("world-draft-example");
    });

    it("returns the expected world fields", async () => {
        const response = await request(app)
            .get("/api/v1/curriculum/worlds")
            .expect(200);

        const world = response.body.data[0];

        expect(world).toMatchObject({
            id: expect.any(String),
            slug: expect.any(String),
            title: expect.any(String),
            description: expect.any(String),
            order: expect.any(Number),
            status: expect.any(String),
            progressPercent: expect.any(Number),
        });
    });

    it("marks the first world as available", async () => {
        const response = await request(app)
            .get("/api/v1/curriculum/worlds")
            .expect(200);

        const firstWorld = response.body.data.find(
            (world: { id: string }) =>
                world.id === "world-frontend-foundations",
        );

        expect(firstWorld).toBeDefined();
        expect(firstWorld.status).toBe("available");
    });
});