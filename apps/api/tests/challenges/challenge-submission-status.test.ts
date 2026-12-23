import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

const {
    findFirstMock,
} = vi.hoisted(() => ({
    findFirstMock: vi.fn(),
}));

vi.mock("../../src/lib/prisma.js", () => ({
    default: {
        challengeSubmission: {
            findFirst: findFirstMock,
        },
    },
}));

import {
    getChallengeSubmissionStatus,
} from "../../src/modules/challenges/submissions/challenge-submission.repository.js";

const input = {
    submissionId: "submission-123",
    userId: "11111111-1111-4111-8111-111111111111",
};

const submissionStatus = {
    id: input.submissionId,
    challengeId: "html-first-heading",
    contentVersion: "1.0.0",
    status: "RUNNING",
    failureReason: null,
    createdAt: new Date("2026-12-23T10:00:00.000Z"),
    startedAt: new Date("2026-12-23T10:01:00.000Z"),
    completedAt: null,
};

describe("getChallengeSubmissionStatus", () => {
    beforeEach(() => {
        vi.clearAllMocks();

        findFirstMock.mockResolvedValue(
            submissionStatus,
        );
    });

    it("returns submission status for its owner", async () => {
        const result =
            await getChallengeSubmissionStatus(input);

        expect(findFirstMock).toHaveBeenCalledWith({
            where: {
                id: input.submissionId,
                userId: input.userId,
            },
            select: {
                id: true,
                challengeId: true,
                contentVersion: true,
                status: true,
                failureReason: true,
                createdAt: true,
                startedAt: true,
                completedAt: true,
            },
        });

        expect(result).toEqual(submissionStatus);
    });

    it("returns null when the submission belongs to another user", async () => {
        findFirstMock.mockResolvedValue(null);

        const result =
            await getChallengeSubmissionStatus({
                ...input,
                userId: "22222222-2222-4222-8222-222222222222",
            });

        expect(result).toBeNull();

        expect(findFirstMock).toHaveBeenCalledWith(
            expect.objectContaining({
                where: {
                    id: input.submissionId,
                    userId: "22222222-2222-4222-8222-222222222222",
                },
            }),
        );
    });

    it("returns null when the submission does not exist", async () => {
        findFirstMock.mockResolvedValue(null);

        const result =
            await getChallengeSubmissionStatus(input);

        expect(result).toBeNull();
    });

    it("rejects an empty submission ID", async () => {
        await expect(
            getChallengeSubmissionStatus({
                ...input,
                submissionId: " ",
            }),
        ).rejects.toThrow(
            "Submission ID cannot be empty.",
        );

        expect(findFirstMock).not.toHaveBeenCalled();
    });

    it("rejects an empty user ID", async () => {
        await expect(
            getChallengeSubmissionStatus({
                ...input,
                userId: " ",
            }),
        ).rejects.toThrow(
            "User ID cannot be empty.",
        );

        expect(findFirstMock).not.toHaveBeenCalled();
    });

    it("propagates database errors", async () => {
        const databaseError = new Error(
            "Database unavailable",
        );

        findFirstMock.mockRejectedValue(databaseError);

        await expect(
            getChallengeSubmissionStatus(input),
        ).rejects.toBe(databaseError);
    });
});
