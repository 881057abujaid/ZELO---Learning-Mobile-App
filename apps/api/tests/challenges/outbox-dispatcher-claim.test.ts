import { beforeEach, describe, expect, it, vi } from "vitest";

const {
    transactionMock,
    findFirstMock,
    updateManyMock,
    findUniqueMock,
} = vi.hoisted(() => ({
    transactionMock: vi.fn(),
    findFirstMock: vi.fn(),
    updateManyMock: vi.fn(),
    findUniqueMock: vi.fn(),
}));

vi.mock("../../src/lib/prisma.js", () => ({
    default: {
        $transaction: transactionMock,
    },
}));

import {
    claimPendingOutboxEvent,
} from "../../src/modules/challenges/submissions/challenge-submission.repository.js";

const now = new Date("2026-12-23T13:00:00.000Z");

const input = {
    workerId: "dispatcher-001",
    leaseDurationMs: 60_000,
    now,
};

const pendingEvent = {
    id: "outbox-123",
};

const claimedEvent = {
    id: pendingEvent.id,
    submissionId: "submission-123",
    eventType: "CHALLENGE_EVALUATION_REQUESTED",
    payload: {
        submissionId: "submission-123",
    },
    createdAt: new Date("2026-12-23T12:59:00.000Z"),
    attemptCount: 0,
    leaseOwner: input.workerId,
    leaseExpiresAt: new Date(
        "2026-12-23T13:01:00.000Z",
    ),
};

const transaction = {
    evaluationOutbox: {
        findFirst: findFirstMock,
        updateMany: updateManyMock,
        findUnique: findUniqueMock,
    },
};

describe("claimPendingOutboxEvent", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        transactionMock.mockImplementation(
            async (callback) => callback(transaction),
        );

        findFirstMock.mockResolvedValue(pendingEvent);

        updateManyMock.mockResolvedValue({
            count: 1,
        });

        findUniqueMock.mockResolvedValue(claimedEvent);
    });

    it("claims the oldest eligible pending event", async () => {
        const result = await claimPendingOutboxEvent(input);

        expect(transactionMock).toHaveBeenCalledOnce();

        expect(findFirstMock).toHaveBeenCalledWith({
            where: {
                dispatchedAt: null,
                OR: [
                    {
                        leaseOwner: null,
                    },
                    {
                        leaseExpiresAt: {
                            lte: now,
                        },
                    },
                ],
            },
            orderBy: [
                {
                    createdAt: "asc",
                },
                {
                    id: "asc",
                },
            ],
            select: {
                id: true,
            },
        });

        expect(updateManyMock).toHaveBeenCalledWith({
            where: {
                id: pendingEvent.id,
                dispatchedAt: null,
                OR: [
                    {
                        leaseOwner: null,
                    },
                    {
                        leaseExpiresAt: {
                            lte: now,
                        },
                    },
                ],
            },
            data: {
                leaseOwner: input.workerId,
                leaseExpiresAt: new Date(
                    "2026-12-23T13:01:00.000Z",
                ),
            },
        });

        expect(result).toEqual(claimedEvent);
    });

    it("returns null when no pending event exists", async () => {
        findFirstMock.mockResolvedValue(null);

        const result = await claimPendingOutboxEvent(input);

        expect(result).toBeNull();

        expect(updateManyMock).not.toHaveBeenCalled();
        expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("returns null when another dispatcher wins the claim", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result = await claimPendingOutboxEvent(input);

        expect(result).toBeNull();

        expect(updateManyMock).toHaveBeenCalledOnce();
        expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("does not claim an already dispatched event", async () => {
        findFirstMock.mockResolvedValue(null);

        const result = await claimPendingOutboxEvent(input);

        expect(result).toBeNull();

        expect(findFirstMock).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    dispatchedAt: null,
                }),
            }),
        );
    });

    it("rejects an empty dispatcher ID", async () => {
        await expect(
            claimPendingOutboxEvent({
                ...input,
                workerId: " ",
            }),
        ).rejects.toThrow("Dispatcher ID cannot be empty.");

        expect(transactionMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid lease duration", async () => {
        await expect(
            claimPendingOutboxEvent({
                ...input,
                leaseDurationMs: 0,
            }),
        ).rejects.toThrow(RangeError);

        expect(transactionMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid claim timestamp", async () => {
        await expect(
            claimPendingOutboxEvent({
                ...input,
                now: new Date("invalid"),
            }),
        ).rejects.toThrow(RangeError);

        expect(transactionMock).not.toHaveBeenCalled();
    });
});
