import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

const {
    loadChallengesFromDirectoryMock,
} = vi.hoisted(() => ({
    loadChallengesFromDirectoryMock: vi.fn(),
}));

vi.mock(
    "../../src/modules/challenges/content/challenge.loader.js",
    () => ({
        loadChallengesFromDirectory:
            loadChallengesFromDirectoryMock,
    }),
);

import { AppError } from "../../src/common/errors/app-error.js";

import {
    getPublishedChallenge,
} from "../../src/modules/challenges/content/challenge-retrieval.service.js";

const publishedChallenge = {
    id: "html-first-heading",
    order: 1,
    title: "Create Your First HTML Heading",
    instructions: "Create an HTML heading.",
    worldId: "world-frontend-foundations",
    moduleId: "module-understanding-the-web",
    lessonId: "lesson-how-websites-work",
    language: "html" as const,
    runtime: "html-preview-v1",
    difficulty: "beginner" as const,
    starterCode: "<h1>Hello ZELO</h1>",
    expectedBehaviour: "Display the exact required heading.",
    evaluationMode: "html_preview" as const,
    testSuiteRef: "html-first-heading-v1",
    resourceLimits: {
        timeoutMs: 5000,
        memoryMb: 64,
        maxOutputBytes: 16384,
    },
    completionCriteria: {
        mode: "all_required_tests_pass" as const,
    },
    contentVersion: "1.0.0",
    status: "published" as const,
};

const draftChallenge = {
    ...publishedChallenge,
    id: "html-draft-challenge",
    status: "draft" as const,
};

const expectedPublicChallenge = {
    id: "html-first-heading",
    title: "Create Your First HTML Heading",
    instructions: "Create an HTML heading.",
    language: "html",
    difficulty: "beginner",
    starterCode: "<h1>Hello ZELO</h1>",
    contentVersion: "1.0.0",
};

describe("getPublishedChallenge", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        loadChallengesFromDirectoryMock.mockResolvedValue([
            publishedChallenge,
            draftChallenge,
        ]);
    });

    it("returns a published challenge", async () => {
        const result = await getPublishedChallenge({
            challengeId: "html-first-heading",
        });

        expect(result).toEqual(expectedPublicChallenge);

        expect(
            loadChallengesFromDirectoryMock,
        ).toHaveBeenCalledOnce();
    });

    it("does not expose internal evaluation data", async () => {
        const result = await getPublishedChallenge({
            challengeId: "html-first-heading",
        });

        expect(result).not.toHaveProperty("expectedBehaviour");
        expect(result).not.toHaveProperty("evaluationMode");
        expect(result).not.toHaveProperty("testSuiteRef");
        expect(result).not.toHaveProperty("resourceLimits");
        expect(result).not.toHaveProperty("completionCriteria");
        expect(result).not.toHaveProperty("runtime");
        expect(result).not.toHaveProperty("status");
    });

    it("does not return draft challenges", async () => {
        await expect(
            getPublishedChallenge({
                challengeId: "html-draft-challenge",
            }),
        ).rejects.toMatchObject({
            statusCode: 404,
            code: "CHALLENGE_NOT_FOUND",
        });
    });

    it("returns 404 when the challenge does not exist", async () => {
        await expect(
            getPublishedChallenge({
                challengeId: "unknown-challenge",
            }),
        ).rejects.toMatchObject({
            statusCode: 404,
            code: "CHALLENGE_NOT_FOUND",
        });
    });

    it("rejects an empty challenge ID", async () => {
        await expect(
            getPublishedChallenge({
                challengeId: " ",
            }),
        ).rejects.toMatchObject({
            statusCode: 400,
            code: "INVALID_CHALLENGE_ID",
        });

        expect(
            loadChallengesFromDirectoryMock,
        ).not.toHaveBeenCalled();
    });

    it("trims whitespace around challenge IDs", async () => {
        const result = await getPublishedChallenge({
            challengeId: " html-first-heading ",
        });

        expect(result).toEqual(expectedPublicChallenge);
    });

    it("propagates content loading errors", async () => {
        const loaderError = new Error(
            "Unable to read challenge definitions.",
        );

        loadChallengesFromDirectoryMock.mockRejectedValue(
            loaderError,
        );

        await expect(
            getPublishedChallenge({
                challengeId: "html-first-heading",
            }),
        ).rejects.toBe(loaderError);
    });
});
