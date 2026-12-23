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
    claimQueuedChallengeSubmission,
} from "../../src/modules/challenges/submissions/challenge-submission.repository.js";

const now = new Date("2026-12-23T10:00:00.000Z");

const input = {
    submissionId: "submission-123",
    workerId: "worker-001",
    leaseDurationMs: 60_000,
    now,
};

const claimedSubmission = {
    id: input.submissionId,
    status: "RUNNING",
    startedAt: now,
    leaseOwner: input.workerId,
    leaseExpiresAt: new Date(
        "2026-12-23T10:01:00.000Z",
    ),
    heartbeatAt: now,
};

describe("claimQueuedChallengeSubmission", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        updateManyMock.mockResolvedValue({
            count: 1,
        });

        findUniqueMock.mockResolvedValue(
            claimedSubmission,
        );
    });

    it("claims a queued submission and assigns its lease", async () => {
        const result =
            await claimQueuedChallengeSubmission(input);

        expect(updateManyMock).toHaveBeenCalledWith({
            where: {
                id: input.submissionId,
                status: "QUEUED",
            },
            data: {
                status: "RUNNING",
                startedAt: now,
                leaseOwner: input.workerId,
                leaseExpiresAt: new Date(
                    "2026-12-23T10:01:00.000Z",
                ),
                heartbeatAt: now,
            },
        });

        expect(result).toEqual(claimedSubmission);
    });

    it("returns null when the submission cannot be claimed", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result =
            await claimQueuedChallengeSubmission(input);

        expect(result).toBeNull();
        expect(findUniqueMock).not.toHaveBeenCalled();
    });

    it("does not allow another worker to claim an already claimed submission", async () => {
        updateManyMock.mockResolvedValue({
            count: 0,
        });

        const result =
            await claimQueuedChallengeSubmission({
                ...input,
                workerId: "worker-002",
            });

        expect(result).toBeNull();

        expect(updateManyMock).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    id: input.submissionId,
                    status: "QUEUED",
                },
            }),
        );
    });

    it("rejects an empty worker ID", async () => {
        await expect(
            claimQueuedChallengeSubmission({
                ...input,
                workerId: " ",
            }),
        ).rejects.toThrow("Worker ID cannot be empty.");

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid lease duration", async () => {
        await expect(
            claimQueuedChallengeSubmission({
                ...input,
                leaseDurationMs: 0,
            }),
        ).rejects.toThrow(RangeError);

        expect(updateManyMock).not.toHaveBeenCalled();
    });

    it("rejects an invalid claim timestamp", async () => {
        await expect(
            claimQueuedChallengeSubmission({
                ...input,
                now: new Date("invalid"),
            }),
        ).rejects.toThrow(RangeError);

        expect(updateManyMock).not.toHaveBeenCalled();
    });
});
