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
    heartbeatChallengeSubmission,
} from "../../src/modules/challenges/submissions/challenge-submission.repository.js";

const now = new Date("2026-12-23T10:00:30.000Z");

const input = {
    submissionId: "submission-123",
    workerId: "worker-001",
    leaseDurationMs: 60_000,
    now,
};

const updatedSubmission = {
    id: input.submissionId,
    status: "RUNNING",
    startedAt: new Date("2026-12-23T10:00:00.000Z"),
    leaseOwner: input.workerId,
    leaseExpiresAt: new Date("2026-12-23T10:01:30.000Z"),
    heartbeatAt: now,
};

describe("heartbeatChallengeSubmission", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        updateManyMock.mockResolvedValue({
            count: 1,
        });

        findUniqueMock.mockResolvedValue(updatedSubmission);
    });

    it("renews an active lease owned by the worker", async () => {
        const result = await heartbeatChallengeSubmission(input);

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
                heartbeatAt: now,
                leaseExpiresAt: new Date(
                    "2026-12-23T10:01:30.000Z",
                ),
            },
        });

        expect(result).toEqual(updatedSubmission);
    });

    it("returns null when the worker does not own the lease", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result = await heartbeatChallengeSubmission({
            ...input,
            workerId: "worker-002",
        });

        expect(result).toBeNull();
        expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("returns null when the lease has expired", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result = await heartbeatChallengeSubmission(input);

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

    it("returns null when the submission is not RUNNING", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result = await heartbeatChallengeSubmission(input);

        expect(result).toBeNull();

        expect(updateManyMock).toHaveBeenCalledWith(
            expect.objectContaining({
                where: expect.objectContaining({
                    status: "RUNNING",
                }),
            }),
        );
    });

    it("rejects an empty worker ID", async () => {
        await expect(
            heartbeatChallengeSubmission({
                ...input,
                workerId: " ",
            }),
        ).rejects.toThrow("Worker ID cannot be empty.");

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid lease duration", async () => {
        await expect(
            heartbeatChallengeSubmission({
                ...input,
                leaseDurationMs: 0,
            }),
        ).rejects.toThrow(RangeError);

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid heartbeat timestamp", async () => {
        await expect(
            heartbeatChallengeSubmission({
                ...input,
                now: new Date("invalid"),
            }),
        ).rejects.toThrow(RangeError);

        expect(updateManyMock).not.toHaveBeenCalled();
    });
});
