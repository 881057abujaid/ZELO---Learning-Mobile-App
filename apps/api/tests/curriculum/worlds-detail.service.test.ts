import { describe, expect, it } from "vitest";

import { getWorldDetails } from "../../src/modules/curriculum/worlds-detail.service.js";
import { AppError } from "../../src/common/errors/app-error.js";

describe("World Detail Service", () => {
    it("returns details for a published world", async () => {
        const world = await getWorldDetails(
            "world-frontend-foundations",
        );

        expect(world.id).toBe("world-frontend-foundations");
        expect(world.title).toBe("Frontend Foundations");
        expect(world.status).toBe("available");
        expect(world.progressPercent).toBe(0);
    });

    it("returns prerequisite world IDs", async () => {
        const world = await getWorldDetails(
            "world-frontend-foundations",
        );

        expect(world.prerequisiteWorldIds).toEqual([]);
    });

    it("returns modules array", async () => {
        const world = await getWorldDetails(
            "world-frontend-foundations",
        );

        expect(Array.isArray(world.modules)).toBe(true);
    });

    it("does not expose draft modules", async () => {
        const world = await getWorldDetails(
            "world-frontend-foundations",
        );

        expect(
            world.modules.some(
                (module) =>
                    module.id === "module-understanding-the-web",
            ),
        ).toBe(false);
    });

    it("does not expose draft lessons", async () => {
        const world = await getWorldDetails(
            "world-frontend-foundations",
        );

        const allLessons = world.modules.flatMap(
            (module) => module.lessons,
        );

        expect(
            allLessons.some(
                (lesson) =>
                    lesson.id === "lesson-how-websites-work",
            ),
        ).toBe(false);
    });

    it("returns only safe lesson summary fields", async () => {
        const world = await getWorldDetails(
            "world-frontend-foundations",
        );

        const allLessons = world.modules.flatMap(
            (module) => module.lessons,
        );

        for (const lesson of allLessons) {
            expect(lesson).not.toHaveProperty("steps");
            expect(lesson).not.toHaveProperty("answerKey");
            expect(lesson).not.toHaveProperty("acceptedAnswers");
            expect(lesson).not.toHaveProperty("correctOrder");
            expect(lesson).not.toHaveProperty("completionRequirements");
        }
    });

    it("throws AppError with 404 for unknown world", async () => {
        await expect(
            getWorldDetails("world-does-not-exist"),
        ).rejects.toMatchObject({
            statusCode: 404,
            code: "WORLD_NOT_FOUND",
        });
    });
});