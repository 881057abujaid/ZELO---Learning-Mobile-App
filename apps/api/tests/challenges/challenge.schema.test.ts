import { describe, expect, it } from "vitest";
import { challengeSchema } from "../../src/modules/challenges/content/challenge.schema";

const validChallenge = {
    id: "html-first-heading",

    order: 1,

    title: "Create Your First Heading",

    instructions: "Create a heading using HTML.",

    worldId: "frontend-foundations",

    moduleId: "html-module-001",

    language: "html",

    runtime: "html-preview",

    difficulty: "beginner",

    starterCode: "<!-- Write your HTML here -->",

    expectedBehaviour: "Display a heading on the webpage.",

    evaluationMode: "html_preview",

    testSuiteRef: "html-heading-tests",

    resourceLimits: {
        timeoutMs: 5000,
        memoryMb: 128,
        maxOutputBytes: 65536,
    },

    completionCriteria: {
        mode: "all_required_tests_pass",
    },

    contentVersion: "1.0.0",

    status: "draft",
};

describe("challengeSchema", () => {
    describe("Valid Challenge Data", () => {
        it("accepts valid challenge data", () => {
            const result = challengeSchema.safeParse(validChallenge);

            expect(result.success).toBe(true);
        });

        it("accepts a standalone challenge without lesson association", () => {
            const {
                worldId,
                moduleId,
                ...standaloneChallenge
            } = validChallenge;

            const result = challengeSchema.safeParse(standaloneChallenge);

            expect(result.success).toBe(true);
        });

        it("accepts all supported languages", () => {
            const languages = [
                "html",
                "css",
                "javascript",
                "react",
            ];

            for (const language of languages) {
                const result = challengeSchema.safeParse({
                    ...validChallenge,
                    language,
                });

                expect(result.success).toBe(true);
            }
        });

        it("accepts all supported difficulty levels", () => {
            const difficulties = [
                "beginner",
                "intermediate",
                "advanced",
            ];

            for (const difficulty of difficulties) {
                const result = challengeSchema.safeParse({
                    ...validChallenge,
                    difficulty,
                });

                expect(result.success).toBe(true);
            }
        });

        it("accepts all supported publication statuses", () => {
            const statuses = [
                "draft",
                "review",
                "published",
                "archived",
            ];

            for (const status of statuses) {
                const result = challengeSchema.safeParse({
                    ...validChallenge,
                    status,
                });

                expect(result.success).toBe(true);
            }
        });

        it("accepts optional starter code when omitted", () => {
            const {
                starterCode,
                ...challengeWithoutStarterCode
            } = validChallenge;

            const result = challengeSchema.safeParse(
                challengeWithoutStarterCode,
            );

            expect(result.success).toBe(true);
        });
    });

    describe("Invalid Challenge Data", () => {
        it("rejects an empty challenge ID", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                id: "",
            });

            expect(result.success).toBe(false);
        });

        it("rejects an empty title", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                title: "",
            });

            expect(result.success).toBe(false);
        });

        it("rejects empty instructions", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                instructions: "",
            });

            expect(result.success).toBe(false);
        });

        it("rejects unsupported language", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                language: "python",
            });

            expect(result.success).toBe(false);
        });

        it("rejects invalid difficulty", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                difficulty: "expert",
            });

            expect(result.success).toBe(false);
        });

        it("rejects invalid evaluation mode", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                evaluationMode: "ai_evaluation",
            });

            expect(result.success).toBe(false);
        });

        it("rejects an empty runtime", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                runtime: "",
            });

            expect(result.success).toBe(false);
        });

        it("rejects an invalid content version", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                contentVersion: "1.0",
            });

            expect(result.success).toBe(false);
        });

        it("rejects an invalid publication status", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                status: "active",
            });

            expect(result.success).toBe(false);
        });

        it("rejects zero timeout", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                resourceLimits: {
                    ...validChallenge.resourceLimits,
                    timeoutMs: 0,
                },
            });

            expect(result.success).toBe(false);
        });

        it("rejects negative memory limit", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                resourceLimits: {
                    ...validChallenge.resourceLimits,
                    memoryMb: -128,
                },
            });

            expect(result.success).toBe(false);
        });

        it("rejects decimal output size", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                resourceLimits: {
                    ...validChallenge.resourceLimits,
                    maxOutputBytes: 1024.5,
                },
            });

            expect(result.success).toBe(false);
        });

        it("rejects an invalid completion mode", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                completionCriteria: {
                    mode: "any_test_passes",
                },
            });

            expect(result.success).toBe(false);
        });

        it("rejects unknown properties", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                unexpectedField: true,
            });

            expect(result.success).toBe(false);
        });

        it("rejects zero challenge order", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                order: 0,
            });

            expect(result.success).toBe(false);
        });

        it("rejects negative challenge order", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                order: -1,
            });

            expect(result.success).toBe(false);
        });

        it("rejects decimal challenge order", () => {
            const result = challengeSchema.safeParse({
                ...validChallenge,
                order: 1.5,
            });

            expect(result.success).toBe(false);
        });
    });
});
