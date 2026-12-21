import { describe, expect, it } from "vitest";

import {
    validateChallengeIntegrity,
} from "../../src/modules/challenges/content/challenge.integrity.validator";

import type { Challenge } from "../../src/modules/challenges/content/challenge.schema";
import type { World } from "../../src/modules/curriculum/content/world.schema";
import type { CurriculumModule } from "../../src/modules/curriculum/content/module.schema";
import type { Lesson } from "../../src/modules/curriculum/content/lesson.schema";

const world: World = {
    id: "world-frontend",
    slug: "frontend",
    title: "Frontend Foundations",
    description: "Learn frontend development.",
    order: 1,
    status: "published",
    prerequisiteWorldIds: [],
};

const curriculumModule: CurriculumModule = {
    id: "module-html",
    worldId: "world-frontend",
    title: "HTML Basics",
    description: "Learn HTML fundamentals.",
    order: 1,
    status: "published",
};

const lesson = {
    id: "lesson-html",
    slug: "html-introduction",
    title: "HTML Introduction",
    summary: "Learn the basics of HTML.",
    order: 1,
    worldId: "world-frontend",
    moduleId: "module-html",
    contentVersion: "1.0.0",
    difficulty: "beginner",
    learningObjectives: ["Understand HTML."],
    prerequisiteLessonIds: [],
    status: "published",
    steps: [
        {
            id: "step-challenge",
            type: "coding_challenge",
            title: "HTML Challenge",
            challengeId: "challenge-html",
            prompt: "Create a heading.",
            completion: {
                mode: "challenge_passed",
            },
        },
    ],
    completionRequirements: {
        requiredStepIds: ["step-challenge"],
        codingChallengeMustPass: true,
    },
} satisfies Lesson;

const createChallenge = (
    overrides: Partial<Challenge> = {},
): Challenge => ({
    id: "challenge-html",
    order: 1,
    title: "Create Your First Heading",
    instructions: "Create an HTML heading.",
    worldId: "world-frontend",
    moduleId: "module-html",
    lessonId: "lesson-html",
    language: "html",
    runtime: "browser",
    difficulty: "beginner",
    starterCode: "<h1>Hello</h1>",
    expectedBehaviour: "Display a heading.",
    evaluationMode: "html_preview",
    testSuiteRef: "test-html",
    resourceLimits: {
        timeoutMs: 5000,
        memoryMb: 64,
        maxOutputBytes: 10240,
    },
    completionCriteria: {
        mode: "all_required_tests_pass",
    },
    contentVersion: "1.0.0",
    status: "draft",
    ...overrides,
});

const createContent = (
    challenges: Challenge[] = [createChallenge()],
    overrides: {
        worlds?: World[];
        modules?: CurriculumModule[];
        lessons?: Lesson[];
    } = {},
) => ({
    challenges,
    worlds: overrides.worlds ?? [world],
    modules: overrides.modules ?? [curriculumModule],
    lessons: overrides.lessons ?? [lesson],
});

describe("validateChallengeIntegrity", () => {
    it("accepts valid curriculum-linked challenges", () => {
        const result = validateChallengeIntegrity(
            createContent(),
        );

        expect(result.valid).toBe(true);
        expect(result.issues).toEqual([]);
    });

    it("accepts standalone challenges without curriculum references", () => {
        const challenge = createChallenge({
            id: "standalone-challenge",
            worldId: undefined,
            moduleId: undefined,
            lessonId: undefined,
        });

        const result = validateChallengeIntegrity(
            createContent([challenge], {
                lessons: [],
            }),
        );

        expect(result.valid).toBe(true);
        expect(result.issues).toEqual([]);
    });

    it("detects duplicate challenge IDs", () => {
        const result = validateChallengeIntegrity(
            createContent([
                createChallenge(),
                createChallenge({ order: 2 }),
            ]),
        );

        expect(result.issues).toContainEqual(
            expect.objectContaining({
                code: "DUPLICATE_CHALLENGE_ID",
                entityId: "challenge-html",
            }),
        );
    });

    it("detects unknown world references", () => {
        const challenge = createChallenge({
            worldId: "unknown-world",
        });

        const result = validateChallengeIntegrity(
            createContent([challenge]),
        );

        expect(result.issues).toContainEqual(
            expect.objectContaining({
                code: "INVALID_CHALLENGE_WORLD_REFERENCE",
                entityId: "challenge-html",
            }),
        );
    });

    it("detects unknown module references", () => {
        const challenge = createChallenge({
            moduleId: "unknown-module",
        });

        const result = validateChallengeIntegrity(
            createContent([challenge]),
        );

        expect(result.issues).toContainEqual(
            expect.objectContaining({
                code: "INVALID_CHALLENGE_MODULE_REFERENCE",
                entityId: "challenge-html",
            }),
        );
    });

    it("detects unknown lesson references", () => {
        const challenge = createChallenge({
            lessonId: "unknown-lesson",
        });

        const result = validateChallengeIntegrity(
            createContent([challenge]),
        );

        expect(result.issues).toContainEqual(
            expect.objectContaining({
                code: "INVALID_CHALLENGE_LESSON_REFERENCE",
                entityId: "challenge-html",
            }),
        );
    });

    it("detects module and world mismatches", () => {
        const anotherWorld: World = {
            ...world,
            id: "world-css",
            slug: "css",
            order: 2,
        };

        const result = validateChallengeIntegrity(
            createContent(
                [createChallenge()],
                {
                    worlds: [world, anotherWorld],
                    modules: [
                        {
                            ...curriculumModule,
                            worldId: "world-css",
                        },
                    ],
                },
            ),
        );

        expect(result.issues).toContainEqual(
            expect.objectContaining({
                code: "CHALLENGE_MODULE_WORLD_MISMATCH",
                entityId: "challenge-html",
            }),
        );
    });

    it("detects missing challenge references in lesson steps", () => {
        const result = validateChallengeIntegrity(
            createContent([], {
                lessons: [lesson],
            }),
        );

        expect(result.issues).toContainEqual(
            expect.objectContaining({
                code: "INVALID_LESSON_CHALLENGE_REFERENCE",
                entityId: "lesson-html",
            }),
        );
    });

    it("detects duplicate challenge ordering within a module", () => {
        const secondChallenge = createChallenge({
            id: "challenge-html-002",
            order: 1,
        });

        const result = validateChallengeIntegrity(
            createContent([
                createChallenge(),
                secondChallenge,
            ]),
        );

        expect(result.issues).toContainEqual(
            expect.objectContaining({
                code: "DUPLICATE_CHALLENGE_ORDER",
                entityId: "challenge-html-002",
            }),
        );
    });
});