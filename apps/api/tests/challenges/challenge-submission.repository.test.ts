import { beforeEach, describe, expect, it, vi } from "vitest";
import { createHash } from "node:crypto";
import { Prisma } from "../../generated/prisma/client.js";

const {
    findUniqueMock,
    transactionMock,
    submissionCreateMock,
    outboxCreateMock,
} = vi.hoisted(() => ({
    findUniqueMock: vi.fn(),
    transactionMock: vi.fn(),
    submissionCreateMock: vi.fn(),
    outboxCreateMock: vi.fn(),
}));

vi.mock("../../src/lib/prisma.js", () => ({
    default: {
        challengeSubmission: {
            findUnique: findUniqueMock,
        },
        $transaction: transactionMock,
    },
}));

import {
    createChallengeSubmission,
} from "../../src/modules/challenges/submissions/challenge-submission.repository.js";

const transaction = {
    challengeSubmission: {
        create: submissionCreateMock,
    },
    evaluationOutbox: {
        create: outboxCreateMock,
    },
};

const input = {
    userId: "11111111-1111-4111-8111-111111111111",
    challengeId: "html-first-heading",
    idempotencyKey: "submission-key-001",
    contentVersion: "1.0.0",
    language: "html" as const,
    sourceCode: "<h1>Hello ZELO</h1>",
};

const requestHash = createHash("sha256")
    .update(
        JSON.stringify({
            challengeId: input.challengeId,
            contentVersion: input.contentVersion,
            language: input.language,
            sourceCode: input.sourceCode,
        }),
        "utf8",
    )
    .digest("hex");

const existingSubmission = {
    id: "submission-123",
    challengeId: input.challengeId,
    contentVersion: input.contentVersion,
    requestHash,
    status: "QUEUED",
    failureReason: null,
    resultSummary: null,
    createdAt: new Date("2026-12-23T10:00:00.000Z"),
};

function createUniqueConstraintError() {
    return new Prisma.PrismaClientKnownRequestError(
        "Unique constraint failed",
        {
            code: "P2002",
            clientVersion: "7.10.1",
        },
    );
}

describe("createChallengeSubmission", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        findUniqueMock.mockResolvedValue(null);

        transactionMock.mockImplementation(
            async (callback) => callback(transaction),
        );

        submissionCreateMock.mockResolvedValue(
            existingSubmission,
        );

        outboxCreateMock.mockResolvedValue({
            id: "outbox-123",
            submissionId: existingSubmission.id,
        });
    });

    it("creates a submission and outbox event in one transaction", async () => {
        const result = await createChallengeSubmission(input);

        expect(transactionMock).toHaveBeenCalledOnce();

        expect(submissionCreateMock).toHaveBeenCalledWith({
            data: {
                userId: input.userId,
                challengeId: input.challengeId,
                idempotencyKey: input.idempotencyKey,
                requestHash,
                contentVersion: input.contentVersion,
                sourceCode: input.sourceCode,
                status: "QUEUED",
            },
            select: expect.any(Object),
        });

        expect(outboxCreateMock).toHaveBeenCalledWith({
            data: {
                submissionId: existingSubmission.id,
                eventType: "CHALLENGE_EVALUATION_REQUESTED",
                payload: {
                    submissionId: existingSubmission.id,
                },
            },
        });

        expect(result).toEqual(existingSubmission);
    });

    it("returns the existing submission for the same key and payload", async () => {
        findUniqueMock.mockResolvedValue(existingSubmission);

        const result = await createChallengeSubmission(input);

        expect(result).toEqual(existingSubmission);

        expect(transactionMock).not.toHaveBeenCalled();
        expect(submissionCreateMock).not.toHaveBeenCalled();
        expect(outboxCreateMock).not.toHaveBeenCalled();
    });

    it("rejects reuse of an idempotency key with a different payload", async () => {
        findUniqueMock.mockResolvedValue(existingSubmission);

        await expect(
            createChallengeSubmission({
                ...input,
                sourceCode: "<h1>Different code</h1>",
            }),
        ).rejects.toMatchObject({
            name: "AppError",
            statusCode: 409,
            code: "IDEMPOTENCY_KEY_REUSED",
        });

        expect(transactionMock).not.toHaveBeenCalled();
    });

    it("returns the existing submission after a concurrent unique-key conflict", async () => {
        findUniqueMock
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(existingSubmission);

        transactionMock.mockRejectedValueOnce(
            createUniqueConstraintError(),
        );

        const result = await createChallengeSubmission(input);

        expect(result).toEqual(existingSubmission);
        expect(findUniqueMock).toHaveBeenCalledTimes(2);
    });

    it("rejects a concurrent request when its payload differs", async () => {
        findUniqueMock
            .mockResolvedValueOnce(null)
            .mockResolvedValueOnce(existingSubmission);

        transactionMock.mockRejectedValueOnce(
            createUniqueConstraintError(),
        );

        await expect(
            createChallengeSubmission({
                ...input,
                sourceCode: "<h1>Changed</h1>",
            }),
        ).rejects.toMatchObject({
            statusCode: 409,
            code: "IDEMPOTENCY_KEY_REUSED",
        });
    });

    it("propagates errors when outbox creation fails", async () => {
        const databaseError = new Error("Outbox insert failed");

        outboxCreateMock.mockRejectedValue(databaseError);

        await expect(
            createChallengeSubmission(input),
        ).rejects.toBe(databaseError);

        expect(submissionCreateMock).toHaveBeenCalledOnce();
        expect(outboxCreateMock).toHaveBeenCalledOnce();
    });

    it("propagates unrelated database errors", async () => {
        const databaseError = new Error("Database unavailable");

        transactionMock.mockRejectedValue(databaseError);

        await expect(
            createChallengeSubmission(input),
        ).rejects.toBe(databaseError);
    });
});
