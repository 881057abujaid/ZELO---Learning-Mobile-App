import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { curriculumSchema } from "../../src/modules/curriculum/content/curriculum.schema";
import { worldSchema } from "../../src/modules/curriculum/content/world.schema";
import { moduleSchema } from "../../src/modules/curriculum/content/module.schema";
import { lessonSchema } from "../../src/modules/curriculum/content/lesson.schema";

import {
    validateCurriculumIntegrity,
} from "../../src/modules/curriculum/content/curriculum.integrity.validator";

const definitionsDirectory = resolve(
    process.cwd(),
    "src/modules/curriculum/content/definitions",
);

const curriculumDefinition = JSON.parse(
    readFileSync(
        resolve(definitionsDirectory, "curriculum.json"),
        "utf-8",
    ),
);

const frontendFoundationsWorld = JSON.parse(
    readFileSync(
        resolve(
            definitionsDirectory,
            "worlds/frontend-foundations.json",
        ),
        "utf-8",
    ),
);

const understandingTheWebModule = JSON.parse(
    readFileSync(
        resolve(
            definitionsDirectory,
            "modules/understanding-the-web.json",
        ),
        "utf-8",
    ),
);

const howWebsitesWorkLesson = JSON.parse(
    readFileSync(
        resolve(
            definitionsDirectory,
            "lessons/how-websites-work.json",
        ),
        "utf-8",
    ),
);

describe("Initial Curriculum Content Definitions", () => {
    describe("Curriculum Definition", () => {
        it("should contain valid curriculum data", () => {
            const result = curriculumSchema.safeParse(
                curriculumDefinition,
            );

            expect(result.success).toBe(true);
        });

        it("should use the expected curriculum ID", () => {
            expect(curriculumDefinition.id).toBe("web-development");
        });
    });

    describe("Frontend Foundations World Definition", () => {
        it("should contain valid world data", () => {
            const result = worldSchema.safeParse(
                frontendFoundationsWorld,
            );

            expect(result.success).toBe(true);
        });

        it("should use the expected world ID", () => {
            expect(frontendFoundationsWorld.id).toBe(
                "world-frontend-foundations",
            );
        });

        it("should be the first world in the curriculum", () => {
            expect(frontendFoundationsWorld.order).toBe(1);
        });

        it("should not have prerequisite worlds", () => {
            expect(
                frontendFoundationsWorld.prerequisiteWorldIds,
            ).toEqual([]);
        });
    });

    describe("Understanding the Web Module Definition", () => {
        it("should contain valid module data", () => {
            const result = moduleSchema.safeParse(
                understandingTheWebModule,
            );

            expect(result.success).toBe(true);
        });

        it("should use the expected module ID", () => {
            expect(understandingTheWebModule.id).toBe(
                "module-understanding-the-web",
            );
        });

        it("should belong to Frontend Foundations World", () => {
            expect(understandingTheWebModule.worldId).toBe(
                "world-frontend-foundations",
            );
        });

        it("should be the first module in its world", () => {
            expect(understandingTheWebModule.order).toBe(1);
        });

        it("should remain in draft status", () => {
            expect(understandingTheWebModule.status).toBe("draft");
        });
    });

    describe("Curriculum Integrity", () => {
        it("should pass curriculum integrity validation", () => {
            const result = validateCurriculumIntegrity({
                curriculum: curriculumDefinition,
                worlds: [frontendFoundationsWorld],
                modules: [understandingTheWebModule],
                lessons: [],
            });

            expect(result.valid).toBe(true);
            expect(result.issues).toEqual([]);
        });
    });

    describe("How Websites Work Lesson Definition", () => {
        it("should contain valid lesson data", () => {
            const result = lessonSchema.safeParse(
                howWebsitesWorkLesson,
            );

            expect(result.success).toBe(true);
        });

        it("should use the expected lesson ID", () => {
            expect(howWebsitesWorkLesson.id).toBe(
                "lesson-how-websites-work",
            );
        });

        it("should belong to Frontend Foundations World", () => {
            expect(howWebsitesWorkLesson.worldId).toBe(
                "world-frontend-foundations",
            );
        });

        it("should belong to Understanding the Web Module", () => {
            expect(howWebsitesWorkLesson.moduleId).toBe(
                "module-understanding-the-web",
            );
        });

        it("should be the first lesson in its module", () => {
            expect(howWebsitesWorkLesson.order).toBe(1);
        });

        it("should remain in draft status", () => {
            expect(howWebsitesWorkLesson.status).toBe("draft");
        });

        it("should contain learning objectives", () => {
            expect(
                howWebsitesWorkLesson.learningObjectives.length,
            ).toBeGreaterThan(0);
        });

        it("should contain lesson steps", () => {
            expect(howWebsitesWorkLesson.steps.length).toBeGreaterThan(0);
        });
    });
});
