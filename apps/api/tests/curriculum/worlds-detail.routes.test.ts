import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../../src/app.js";

describe("GET /api/v1/curriculum/worlds/:worldId", () => {
    it("returns world details successfully", async () => {
        const response = await request(app)
            .get(
                "/api/v1/curriculum/worlds/world-frontend-foundations",
            )
            .expect(200);

        expect(response.body).toMatchObject({
            success: true,
            data: {
                id: "world-frontend-foundations",
                slug: expect.any(String),
                title: expect.any(String),
                description: expect.any(String),
                order: expect.any(Number),
                status: "available",
                progressPercent: 0,
                prerequisiteWorldIds: [],
                modules: expect.any(Array),
            },
        });
    });

    it("returns the expected world metadata", async () => {
        const response = await request(app)
            .get(
                "/api/v1/curriculum/worlds/world-frontend-foundations",
            )
            .expect(200);

        const world = response.body.data;

        expect(world).toHaveProperty("id");
        expect(world).toHaveProperty("title");
        expect(world).toHaveProperty("description");
        expect(world).toHaveProperty("modules");
    });

    it("does not expose unpublished modules", async () => {
        const response = await request(app)
            .get(
                "/api/v1/curriculum/worlds/world-frontend-foundations",
            )
            .expect(200);

        const moduleIds = response.body.data.modules.map(
            (module: { id: string }) => module.id,
        );

        expect(moduleIds).not.toContain(
            "module-understanding-the-web",
        );
    });

    it("returns 404 for an unknown world", async () => {
        const response = await request(app)
            .get(
                "/api/v1/curriculum/worlds/non-existent-world",
            )
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe(
            "WORLD_NOT_FOUND",
        );
    });
});