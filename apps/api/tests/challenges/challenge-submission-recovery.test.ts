import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    transactionMock,
    submissionUpdateManyMock,
    outboxUpdateManyMock,
    findUniqueMock,
} = vi.hoisted(() => ({
    transactionMock: vi.fn(),
    submissionUpdateManyMock: vi.fn(),
    outboxUpdateManyMock: vi.fn(),
    findUniqueMock: vi.fn(),
}));

vi.mock("../../src/lib/prisma.js", () => ({
    default: {
        $transaction: transactionMock,
    },
}));

import {
    recoverExpiredChallengeSubmission,
} from "../../src/modules/challenges/submissions/challenge-submission.repository.js";

const now = new Date("2026-12-23T11:00:00.000Z");

const input = {
    submissionId: "submission-123",
    now,
};

const recoveredSubmission = {
    id: input.submissionId,
    status: "QUEUED",
    startedAt: null,
    leaseOwner: null,
    leaseExpiresAt: null,
    heartbeatAt: null,
};

const transaction = {
    challengeSubmission: {
        updateMany: submissionUpdateManyMock,
        findUnique: findUniqueMock,
    },
    evaluationOutbox: {
        updateMany: outboxUpdateManyMock,
    },
};

describe("recoverExpiredChallengeSubmission", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        transactionMock.mockImplementation(
            async (callback) => callback(transaction),
        );

        submissionUpdateManyMock.mockResolvedValue({
            count: 1,
        });

        outboxUpdateManyMock.mockResolvedValue({
            count: 1,
        });

        findUniqueMock.mockResolvedValue(
            recoveredSubmission,
        );
    });

    it("recovers an expired submission and re-arms its outbox event", async () => {
        const result =
            await recoverExpiredChallengeSubmission(input);

        expect(transactionMock).toHaveBeenCalledOnce();

        expect(submissionUpdateManyMock).toHaveBeenCalledWith({
            where: {
                id: input.submissionId,
                status: "RUNNING",
                leaseExpiresAt: {
                    lte: now,
                },
            },
            data: {
                status: "QUEUED",
                startedAt: null,
                leaseOwner: null,
                leaseExpiresAt: null,
                heartbeatAt: null,
            },
        });

        expect(outboxUpdateManyMock).toHaveBeenCalledWith({
            where: {
                submissionId: input.submissionId,
            },
            data: {
                dispatchedAt: null,
            },
        });

        expect(result).toEqual(recoveredSubmission);
    });

    it("does not recover a submission whose lease has not expired", async () => {
        submissionUpdateManyMock.mockResolvedValue({
            count: 0,
        });

        const result =
            await recoverExpiredChallengeSubmission(input);

        expect(result).toBeNull();

        expect(outboxUpdateManyMock).not.toHaveBeenCalled();
        expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("does not recover a submission that is not RUNNING", async () => {
        submissionUpdateManyMock.mockResolvedValue({
            count: 0,
        });

        const result =
            await recoverExpiredChallengeSubmission(input);

        expect(result).toBeNull();

        expect(submissionUpdateManyMock).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    status: "RUNNING",
                }),
            }),
        );

        expect(outboxUpdateManyMock).not.toHaveBeenCalled();
    });

    it("does not continue when the submission was already recovered", async () => {
        submissionUpdateManyMock.mockResolvedValue({
            count: 0,
        });

        const result =
            await recoverExpiredChallengeSubmission(input);

        expect(result).toBeNull();
        expect(outboxUpdateManyMock).not.toHaveBeenCalled();
    });

    it("throws when the corresponding outbox event is missing", async () => {
        outboxUpdateManyMock.mockResolvedValue({
            count: 0,
        });

        await expect(
            recoverExpiredChallengeSubmission(input),
        ).rejects.toThrow(
            "Evaluation outbox event missing during submission recovery.",
        );

        expect(submissionUpdateManyMock).toHaveBeenCalledOnce();
        expect(outboxUpdateManyMock).toHaveBeenCalledOnce();

        // No final submission read after the failed outbox operation.
        expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid recovery timestamp", async () => {
        await expect(
            recoverExpiredChallengeSubmission({
                ...input,
                now: new Date("invalid"),
            }),
        ).rejects.toThrow(RangeError);

        expect(transactionMock).not.toHaveBeenCalled();
    });

    it("propagates transaction errors", async () => {
        const databaseError = new Error(
            "Database transaction failed",
        );

        transactionMock.mockRejectedValueOnce(databaseError);

        await expect(
            recoverExpiredChallengeSubmission(input),
        ).rejects.toBe(databaseError);
    });
});
