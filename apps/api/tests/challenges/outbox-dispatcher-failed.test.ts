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
        evaluationOutbox: {
            updateMany: updateManyMock,
            findUnique: findUniqueMock,
        },
    },
}));

import {
    markOutboxEventFailed,
} from "../../src/modules/challenges/submissions/challenge-submission.repository.js";

const now = new Date("2026-12-23T14:00:00.000Z");

const input = {
    eventId: "outbox-123",
    workerId: "dispatcher-001",
    now,
    errorMessage: "Message broker unavailable",
};

const failedEvent = {
    id: input.eventId,
    submissionId: "submission-123",
    dispatchedAt: null,
    attemptCount: 2,
    lastError: input.errorMessage,
    leaseOwner: null,
    leaseExpiresAt: null,
};

describe("markOutboxEventFailed", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        updateManyMock.mockResolvedValue({
            count: 1,
        });

        findUniqueMock.mockResolvedValue(failedEvent);
    });

    it("records a dispatch failure for its lease owner", async () => {
        const result = await markOutboxEventFailed(input);

        expect(updateManyMock).toHaveBeenCalledWith({
            where: {
                id: input.eventId,
                dispatchedAt: null,
                leaseOwner: input.workerId,
                leaseExpiresAt: {
                    gt: now,
                },
            },
            data: {
                attemptCount: {
                    increment: 1,
                },
                lastError: input.errorMessage,
                leaseOwner: null,
                leaseExpiresAt: null,
            },
        });

        expect(findUniqueMock).toHaveBeenCalledWith({
            where: {
                id: input.eventId,
            },
            select: expect.any(Object),
        });

        expect(result).toEqual(failedEvent);
    });

    it("returns null when another dispatcher owns the lease", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result = await markOutboxEventFailed({
            ...input,
            workerId: "dispatcher-002",
        });

        expect(result).toBeNull();
        expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("returns null when the dispatcher lease has expired", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result = await markOutboxEventFailed(input);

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

    it("does not update an already dispatched event", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result = await markOutboxEventFailed(input);

        expect(result).toBeNull();

        expect(updateManyMock).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    dispatchedAt: null,
                }),
            }),
        );
    });

    it("rejects an empty event ID", async () => {
        await expect(
            markOutboxEventFailed({
                ...input,
                eventId: " ",
            }),
        ).rejects.toThrow("Outbox event ID cannot be empty.");

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an empty dispatcher ID", async () => {
        await expect(
            markOutboxEventFailed({
                ...input,
                workerId: " ",
            }),
        ).rejects.toThrow("Dispatcher ID cannot be empty.");

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an empty error message", async () => {
        await expect(
            markOutboxEventFailed({
                ...input,
                errorMessage: " ",
            }),
        ).rejects.toThrow("Failure message cannot be empty.");

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid failure timestamp", async () => {
        await expect(
            markOutboxEventFailed({
                ...input,
                now: new Date("invalid"),
            }),
        ).rejects.toThrow(RangeError);

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("propagates database update errors", async () => {
        const databaseError = new Error(
            "Database update failed",
        );

        updateManyMock.mockRejectedValue(databaseError);

        await expect(
            markOutboxEventFailed(input),
        ).rejects.toBe(databaseError);

        expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("propagates database read errors", async () => {
        const databaseError = new Error(
            "Database read failed",
        );

        findUniqueMock.mockRejectedValue(databaseError);

        await expect(
            markOutboxEventFailed(input),
        ).rejects.toBe(databaseError);
    });
});
