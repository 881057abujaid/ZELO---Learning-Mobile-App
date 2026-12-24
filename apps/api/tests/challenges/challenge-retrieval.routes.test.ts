import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

import { AppError } from "../../src/common/errors/app-error.js";
import {
    getPublishedChallenge,
} from "../../src/modules/challenges/content/challenge-retrieval.service.js";
import app from "../../src/app.js";

vi.mock(
    "../../src/modules/challenges/content/challenge-retrieval.service.js",
    () => ({
        getPublishedChallenge: vi.fn(),
    }),
);

const mockGetPublishedChallenge = vi.mocked(getPublishedChallenge);

const mockChallenge = {
    id: "html-first-heading",
    title: "Create Your First Heading",
    instructions: "Create a heading using HTML.",
    language: "html",
    difficulty: "beginner",
    starterCode: "<!-- Write your code here -->",
    contentVersion: "1.0.0",
};

describe("GET /api/v1/challenges/:challengeId", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        mockGetPublishedChallenge.mockResolvedValue(
            mockChallenge as Awaited<
                ReturnType<typeof getPublishedChallenge>
            >,
        );
    });

    it("returns published challenge details successfully", async () => {
        const response = await request(app)
            .get("/api/v1/challenges/html-first-heading")
            .expect(200);

        expect(response.body).toEqual({
            success: true,
            data: mockChallenge,
        });

        expect(mockGetPublishedChallenge).toHaveBeenCalledWith({
            challengeId: "html-first-heading",
        });
    });

    it("returns learner-facing challenge information", async () => {
        const response = await request(app)
            .get("/api/v1/challenges/html-first-heading")
            .expect(200);

        expect(response.body.data).toMatchObject({
            id: "html-first-heading",
            title: expect.any(String),
            instructions: expect.any(String),
            language: "html",
            difficulty: "beginner",
            contentVersion: "1.0.0",
        });
    });

    it("does not expose private evaluation information", async () => {
        const response = await request(app)
            .get("/api/v1/challenges/html-first-heading")
            .expect(200);

        const serializedResponse = JSON.stringify(response.body);

        const privateFields = [
            "expectedBehaviour",
            "evaluationMode",
            "testSuiteRef",
            "resourceLimits",
            "completionCriteria",
            "runtime",
            "status",
        ];

        for (const field of privateFields) {
            expect(serializedResponse).not.toContain(field);
        }
    });

    it("returns 404 when the challenge does not exist or is unpublished", async () => {
        mockGetPublishedChallenge.mockRejectedValue(
            new AppError(
                404,
                "CHALLENGE_NOT_FOUND",
                "The requested challenge was not found.",
            ),
        );

        const response = await request(app)
            .get("/api/v1/challenges/unknown-challenge")
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe(
            "CHALLENGE_NOT_FOUND",
        );
    });

    it("returns 400 when the challenge ID is empty", async () => {
        mockGetPublishedChallenge.mockRejectedValue(
            new AppError(
                400,
                "INVALID_CHALLENGE_ID",
                "Challenge ID cannot be empty.",
            ),
        );

        const response = await request(app)
            .get("/api/v1/challenges/%20")
            .expect(400);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe(
            "INVALID_CHALLENGE_ID",
        );
    });

    it("forwards unexpected service errors to the error handler", async () => {
        mockGetPublishedChallenge.mockRejectedValue(
            new Error("Unexpected service failure"),
        );

        const response = await request(app)
            .get("/api/v1/challenges/html-first-heading")
            .expect(500);

        expect(response.body.success).toBe(false);
    });
});
