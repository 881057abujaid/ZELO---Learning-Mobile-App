import { describe, expect, it } from "vitest";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

import {
    loadChallengesFromDirectory,
    ChallengeContentError,
} from "../../src/modules/challenges/content/challenge.loader";

const createChallenge = (overrides = {}) => ({
    id: "challenge-html-001",
    order: 1,
    title: "Create Your First Heading",
    instructions: "Create an HTML heading element.",
    worldId: "world-frontend",
    moduleId: "module-html",
    lessonId: "lesson-html-intro",
    language: "html",
    runtime: "browser",
    difficulty: "beginner",
    starterCode: "<h1>Hello World</h1>",
    expectedBehaviour: "Display a heading saying Hello World.",
    evaluationMode: "html_preview",
    testSuiteRef: "test-html-001",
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

describe("loadChallengesFromDirectory", () => {
    it("loads valid challenge definitions", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-challenges-"),
        );

        try {
            await writeFile(
                resolve(directory, "html-heading.json"),
                JSON.stringify(createChallenge()),
            );

            const challenges =
                await loadChallengesFromDirectory(directory);

            expect(challenges).toHaveLength(1);
            expect(challenges[0].id).toBe("challenge-html-001");
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("loads multiple challenges in order", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-challenges-"),
        );

        try {
            await writeFile(
                resolve(directory, "challenge-two.json"),
                JSON.stringify(
                    createChallenge({
                        id: "challenge-two",
                        order: 2,
                    }),
                ),
            );

            await writeFile(
                resolve(directory, "challenge-one.json"),
                JSON.stringify(
                    createChallenge({
                        id: "challenge-one",
                        order: 1,
                    }),
                ),
            );

            const challenges =
                await loadChallengesFromDirectory(directory);

            expect(challenges.map((challenge) => challenge.order))
                .toEqual([1, 2]);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("ignores non-JSON files", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-challenges-"),
        );

        try {
            await writeFile(
                resolve(directory, "README.md"),
                "This file should be ignored.",
            );

            const challenges =
                await loadChallengesFromDirectory(directory);

            expect(challenges).toEqual([]);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws ChallengeContentError for invalid JSON", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-challenges-"),
        );

        try {
            await writeFile(
                resolve(directory, "invalid.json"),
                "{ invalid json }",
            );

            await expect(
                loadChallengesFromDirectory(directory),
            ).rejects.toBeInstanceOf(ChallengeContentError);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws ChallengeContentError for schema-invalid content", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-challenges-"),
        );

        try {
            await writeFile(
                resolve(directory, "invalid-challenge.json"),
                JSON.stringify(
                    createChallenge({ order: 0 }),
                ),
            );

            await expect(
                loadChallengesFromDirectory(directory),
            ).rejects.toBeInstanceOf(ChallengeContentError);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws ChallengeContentError for duplicate challenge IDs", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-challenges-"),
        );

        try {
            await writeFile(
                resolve(directory, "challenge-one.json"),
                JSON.stringify(createChallenge()),
            );

            await writeFile(
                resolve(directory, "challenge-two.json"),
                JSON.stringify(
                    createChallenge({
                        order: 2,
                    }),
                ),
            );

            await expect(
                loadChallengesFromDirectory(directory),
            ).rejects.toBeInstanceOf(ChallengeContentError);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws ChallengeContentError when the directory does not exist", async () => {
        const directory = resolve(
            tmpdir(),
            "zelo-non-existent-challenges-directory",
        );

        await expect(
            loadChallengesFromDirectory(directory),
        ).rejects.toBeInstanceOf(ChallengeContentError);
    });
});