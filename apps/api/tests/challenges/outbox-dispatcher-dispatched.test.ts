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
    markOutboxEventDispatched,
} from "../../src/modules/challenges/submissions/challenge-submission.repository.js";

const now = new Date("2026-12-23T14:00:00.000Z");

const input = {
    eventId: "outbox-123",
    workerId: "dispatcher-001",
    now,
};

const dispatchedEvent = {
    id: input.eventId,
    submissionId: "submission-123",
    dispatchedAt: now,
    attemptCount: 1,
    lastError: null,
    leaseOwner: null,
    leaseExpiresAt: null,
};

describe("markOutboxEventDispatched", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        updateManyMock.mockResolvedValue({
            count: 1,
        });

        findUniqueMock.mockResolvedValue(dispatchedEvent);
    });

    it("marks an event dispatched for its lease owner", async () => {
        const result = await markOutboxEventDispatched(input);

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
                dispatchedAt: now,
                attemptCount: {
                    increment: 1,
                },
                lastError: null,
                leaseOwner: null,
                leaseExpiresAt: null,
            },
        });

        expect(result).toEqual(dispatchedEvent);
    });

    it("returns null when another dispatcher owns the lease", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result = await markOutboxEventDispatched({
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

        const result = await markOutboxEventDispatched(input);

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

        const result = await markOutboxEventDispatched(input);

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
            markOutboxEventDispatched({
                ...input,
                eventId: " ",
            }),
        ).rejects.toThrow("Outbox event ID cannot be empty.");

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an empty dispatcher ID", async () => {
        await expect(
            markOutboxEventDispatched({
                ...input,
                workerId: " ",
            }),
        ).rejects.toThrow("Dispatcher ID cannot be empty.");

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid completion timestamp", async () => {
        await expect(
            markOutboxEventDispatched({
                ...input,
                now: new Date("invalid"),
            }),
        ).rejects.toThrow(RangeError);

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("propagates database errors", async () => {
        const databaseError = new Error(
            "Database update failed",
        );

        updateManyMock.mockRejectedValue(databaseError);

        await expect(
            markOutboxEventDispatched(input),
        ).rejects.toBe(databaseError);

        expect(findUniqueMock).not.toHaveBeenCalled();
    });
});
