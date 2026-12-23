import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    updateManyMock,
    findUniqueMock,
} = vi.hoisted(() => ({
    updateManyMock: vi.fn(),
    findUniqueMock: vi.fn(),
}));

vi.mock("../../src/lib/prisma.js", () => ({
    default: {
        challengeSubmission: {
            updateMany: updateManyMock,
            findUnique: findUniqueMock,
        },
    },
}));

import {
    persistChallengeEvaluationResult,
} from "../../src/modules/challenges/submissions/challenge-submission.repository.js";

const now = new Date("2026-12-23T12:00:00.000Z");

const input = {
    submissionId: "submission-123",
    workerId: "worker-001",
    now,
    result: {
        status: "PASSED" as const,
        failureReason: null,
    },
    resultSummary: {
        message: "All required tests passed.",
    },
};

const persistedResult = {
    id: input.submissionId,
    status: "PASSED",
    failureReason: null,
    resultSummary: input.resultSummary,
    startedAt: new Date("2026-12-23T11:59:00.000Z"),
    completedAt: now,
};

describe("persistChallengeEvaluationResult", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        updateManyMock.mockResolvedValue({
            count: 1,
        });

        findUniqueMock.mockResolvedValue(
            persistedResult,
        );
    });

    it("persists a trusted passing result", async () => {
        const result =
            await persistChallengeEvaluationResult(input);

        expect(updateManyMock).toHaveBeenCalledWith({
            where: {
                id: input.submissionId,
                status: "RUNNING",
                leaseOwner: input.workerId,
                leaseExpiresAt: {
                    gt: now,
                },
            },
            data: {
                status: "PASSED",
                failureReason: null,
                resultSummary: input.resultSummary,
                completedAt: now,
                leaseOwner: null,
                leaseExpiresAt: null,
                heartbeatAt: null,
            },
        });

        expect(result).toEqual(persistedResult);
    });

    it("persists a FAILED result without a technical failure reason", async () => {
        await persistChallengeEvaluationResult({
            ...input,
            result: {
                status: "FAILED",
                failureReason: null,
            },
        });

        expect(updateManyMock).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    status: "FAILED",
                    failureReason: null,
                }),
            }),
        );
    });

    it("persists SYSTEM_ERROR with a technical failure reason", async () => {
        await persistChallengeEvaluationResult({
            ...input,
            result: {
                status: "SYSTEM_ERROR",
                failureReason: "TIMEOUT",
            },
        });

        expect(updateManyMock).toHaveBeenCalledWith(
            expect.objectContaining({
                data: expect.objectContaining({
                    status: "SYSTEM_ERROR",
                    failureReason: "TIMEOUT",
                }),
            }),
        );
    });

    it("rejects a technical failure reason for FAILED", async () => {
        await expect(
            persistChallengeEvaluationResult({
                ...input,
                result: {
                    status: "FAILED",
                    failureReason: "TIMEOUT",
                },
            }),
        ).rejects.toThrow();

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects non-terminal evaluation results", async () => {
        await expect(
            persistChallengeEvaluationResult({
                ...input,
                result: {
                    status: "RUNNING",
                    failureReason: null,
                },
            }),
        ).rejects.toThrow(
            "Only terminal evaluation results can be persisted.",
        );

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("returns null when the worker does not own the active lease", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result =
            await persistChallengeEvaluationResult({
                ...input,
                workerId: "worker-002",
            });

        expect(result).toBeNull();
        expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("returns null when the worker lease has expired", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result =
            await persistChallengeEvaluationResult(input);

        expect(result).toBeNull();

        expect(updateManyMock).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    leaseExpiresAt: {
                        gt: now,
                    },
                }),
            }),
        );
    });

    it("rejects an empty worker ID", async () => {
        await expect(
            persistChallengeEvaluationResult({
                ...input,
                workerId: " ",
            }),
        ).rejects.toThrow("Worker ID cannot be empty.");

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid completion timestamp", async () => {
        await expect(
            persistChallengeEvaluationResult({
                ...input,
                now: new Date("invalid"),
            }),
        ).rejects.toThrow(RangeError);

        expect(updateManyMock).not.toHaveBeenCalled();
    });
});
