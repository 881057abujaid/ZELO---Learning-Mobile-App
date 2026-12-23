import { createHash } from "node:crypto";

import { Prisma } from "../../../../generated/prisma/client.js";
import prisma from "../../../lib/prisma.js";
import { AppError } from "../../../common/errors/app-error.js";

import type { Challenge } from "../content/challenge.schema.js";
import {
    evaluationResultSchema,
    type EvaluationResult,
} from "../evaluation/evaluation-result.schema.js";

import {
    isEvaluationTransitionAllowed,
} from "../evaluation/evaluation-lifecycle.js";

interface CreateChallengeSubmissionInput {
    userId: string;
    challengeId: string;
    idempotencyKey: string;
    contentVersion: string;
    language: Challenge["language"];
    sourceCode: string;
}

const EVALUATION_EVENT_TYPE = "CHALLENGE_EVALUATION_REQUESTED";

const submissionSelect = {
    id: true,
    challengeId: true,
    contentVersion: true,
    requestHash: true,
    status: true,
    failureReason: true,
    resultSummary: true,
    createdAt: true,
} satisfies Prisma.ChallengeSubmissionSelect;

interface GetChallengeSubmissionStatusInput {
    submissionId: string;
    userId: string;
}

const submissionStatusSelect = {
    id: true,
    challengeId: true,
    contentVersion: true,
    status: true,
    failureReason: true,
    createdAt: true,
    startedAt: true,
    completedAt: true,
} satisfies Prisma.ChallengeSubmissionSelect;

function createRequestHash(
    input: CreateChallengeSubmissionInput,
): string {
    const canonicalPayload = JSON.stringify({
        challengeId: input.challengeId,
        contentVersion: input.contentVersion,
        language: input.language,
        sourceCode: input.sourceCode,
    });

    return createHash("sha256")
        .update(canonicalPayload, "utf8")
        .digest("hex");
}

function resolveExistingSubmission(
    existing: Prisma.ChallengeSubmissionGetPayload<{
        select: typeof submissionSelect;
    }>,
    requestHash: string,
) {
    if (existing.requestHash !== requestHash) {
        throw new AppError(
            409,
            "IDEMPOTENCY_KEY_REUSED",
            "This idempotency key has already been used with a different submission payload.",
        );
    }

    return existing;
}

export async function createChallengeSubmission(
    input: CreateChallengeSubmissionInput,
) {
    const requestHash = createRequestHash(input);

    const uniqueWhere = {
        userId_idempotencyKey: {
            userId: input.userId,
            idempotencyKey: input.idempotencyKey,
        },
    };

    // First check: return an existing matching submission.
    const existing = await prisma.challengeSubmission.findUnique({
        where: uniqueWhere,
        select: submissionSelect,
    });

    if (existing) {
        return resolveExistingSubmission(existing, requestHash);
    }

    try {
        // Submission and outbox event must commit atomically.
        return await prisma.$transaction(async (transaction) => {
            const submission =
                await transaction.challengeSubmission.create({
                    data: {
                        userId: input.userId,
                        challengeId: input.challengeId,
                        idempotencyKey: input.idempotencyKey,
                        requestHash,
                        contentVersion: input.contentVersion,
                        sourceCode: input.sourceCode,
                        status: "QUEUED",
                    },
                    select: submissionSelect,
                });

            await transaction.evaluationOutbox.create({
                data: {
                    submissionId: submission.id,
                    eventType: EVALUATION_EVENT_TYPE,
                    payload: {
                        submissionId: submission.id,
                    },
                },
            });

            return submission;
        });
    } catch (error: unknown) {
        // Handle concurrent requests that race on the unique key.
        if (
            error instanceof Prisma.PrismaClientKnownRequestError &&
            error.code === "P2002"
        ) {
            const concurrentSubmission =
                await prisma.challengeSubmission.findUnique({
                    where: uniqueWhere,
                    select: submissionSelect,
                });

            if (concurrentSubmission) {
                return resolveExistingSubmission(
                    concurrentSubmission,
                    requestHash,
                );
            }
        }

        throw error;
    }
}

export async function getChallengeSubmissionStatus(
    input: GetChallengeSubmissionStatusInput,
) {
    if (!input.submissionId.trim()) {
        throw new TypeError(
            "Submission ID cannot be empty.",
        );
    }

    if (!input.userId.trim()) {
        throw new TypeError(
            "User ID cannot be empty.",
        );
    }

    return prisma.challengeSubmission.findFirst({
        where: {
            id: input.submissionId,
            userId: input.userId,
        },
        select: submissionStatusSelect,
    });
}

interface ClaimQueuedSubmissionInput {
    submissionId: string;
    workerId: string;
    leaseDurationMs: number;
    now: Date;
}

const workerSubmissionSelect = {
    id: true,
    status: true,
    startedAt: true,
    leaseOwner: true,
    leaseExpiresAt: true,
    heartbeatAt: true,
} satisfies Prisma.ChallengeSubmissionSelect;

export async function claimQueuedChallengeSubmission(
    input: ClaimQueuedSubmissionInput,
) {
    if (!input.workerId.trim()) {
        throw new TypeError("Worker ID cannot be empty.");
    }

    if (
        !Number.isSafeInteger(input.leaseDurationMs) ||
        input.leaseDurationMs <= 0
    ) {
        throw new RangeError(
            "Lease duration must be a positive safe integer.",
        );
    }

    if (Number.isNaN(input.now.getTime())) {
        throw new RangeError("Claim timestamp must be valid.");
    }

    const leaseExpiresAt = new Date(
        input.now.getTime() + input.leaseDurationMs,
    );

    // Atomic compare-and-set: only one worker can claim QUEUED.
    const claimResult = await prisma.challengeSubmission.updateMany({
        where: {
            id: input.submissionId,
            status: "QUEUED",
        },
        data: {
            status: "RUNNING",
            startedAt: input.now,
            leaseOwner: input.workerId,
            leaseExpiresAt,
            heartbeatAt: input.now,
        },
    });

    if (claimResult.count !== 1) {
        return null;
    }

    return prisma.challengeSubmission.findUnique({
        where: {
            id: input.submissionId,
        },
        select: workerSubmissionSelect,
    });
}

interface HeartbeatChallengeSubmissionInput {
    submissionId: string;
    workerId: string;
    leaseDurationMs: number;
    now: Date;
}

export async function heartbeatChallengeSubmission(
    input: HeartbeatChallengeSubmissionInput,
) {
    if (!input.workerId.trim()) {
        throw new TypeError("Worker ID cannot be empty.");
    }

    if (
        !Number.isSafeInteger(input.leaseDurationMs) ||
        input.leaseDurationMs <= 0
    ) {
        throw new RangeError(
            "Lease duration must be a positive safe integer.",
        );
    }

    if (Number.isNaN(input.now.getTime())) {
        throw new RangeError("Heartbeat timestamp must be valid.");
    }

    const leaseExpiresAt = new Date(
        input.now.getTime() + input.leaseDurationMs,
    );

    // Renew only an active lease owned by this worker.
    const heartbeatResult =
        await prisma.challengeSubmission.updateMany({
            where: {
                id: input.submissionId,
                status: "RUNNING",
                leaseOwner: input.workerId,
                leaseExpiresAt: {
                    gt: input.now,
                },
            },
            data: {
                heartbeatAt: input.now,
                leaseExpiresAt,
            },
        });

    if (heartbeatResult.count !== 1) {
        return null;
    }

    return prisma.challengeSubmission.findUnique({
        where: {
            id: input.submissionId,
        },
        select: workerSubmissionSelect,
    });
}

interface RecoverExpiredSubmissionInput {
    submissionId: string;
    now: Date;
}

export async function recoverExpiredChallengeSubmission(
    input: RecoverExpiredSubmissionInput,
) {
    if (Number.isNaN(input.now.getTime())) {
        throw new RangeError(
            "Recovery timestamp must be valid.",
        );
    }

    return prisma.$transaction(async (transaction) => {
        // Only recover a RUNNING submission whose lease has expired.
        const recoveryResult =
            await transaction.challengeSubmission.updateMany({
                where: {
                    id: input.submissionId,
                    status: "RUNNING",
                    leaseExpiresAt: {
                        lte: input.now,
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

        if (recoveryResult.count !== 1) {
            return null;
        }

        // Re-arm the existing one-to-one outbox event.
        const outboxResult =
            await transaction.evaluationOutbox.updateMany({
                where: {
                    submissionId: input.submissionId,
                },
                data: {
                    dispatchedAt: null,
                },
            });

        // Missing outbox means the persistence invariant is broken.
        // Throwing rolls back the submission recovery as well.
        if (outboxResult.count !== 1) {
            throw new Error(
                "Evaluation outbox event missing during submission recovery.",
            );
        }

        return transaction.challengeSubmission.findUnique({
            where: {
                id: input.submissionId,
            },
            select: workerSubmissionSelect,
        });
    });
}

interface PersistEvaluationResultInput {
    submissionId: string;
    workerId: string;
    now: Date;
    result: EvaluationResult;
    resultSummary: Prisma.InputJsonValue;
}

const evaluationResultSelect = {
    id: true,
    status: true,
    failureReason: true,
    resultSummary: true,
    startedAt: true,
    completedAt: true,
} satisfies Prisma.ChallengeSubmissionSelect;

export async function persistChallengeEvaluationResult(
    input: PersistEvaluationResultInput,
) {
    if (!input.workerId.trim()) {
        throw new TypeError("Worker ID cannot be empty.");
    }

    if (Number.isNaN(input.now.getTime())) {
        throw new RangeError(
            "Evaluation completion timestamp must be valid.",
        );
    }

    const parsedResult = evaluationResultSchema.parse(
        input.result,
    );

    if (
        parsedResult.status !== "PASSED" &&
        parsedResult.status !== "FAILED" &&
        parsedResult.status !== "SYSTEM_ERROR"
    ) {
        throw new TypeError(
            "Only terminal evaluation results can be persisted.",
        );
    }

    if (
        !isEvaluationTransitionAllowed(
            "RUNNING",
            parsedResult.status,
            "trusted_evaluator",
        )
    ) {
        throw new Error(
            "Evaluation lifecycle transition is not allowed.",
        );
    }

    // Atomically verify worker ownership and active lease.
    const updateResult =
        await prisma.challengeSubmission.updateMany({
            where: {
                id: input.submissionId,
                status: "RUNNING",
                leaseOwner: input.workerId,
                leaseExpiresAt: {
                    gt: input.now,
                },
            },
            data: {
                status: parsedResult.status,
                failureReason: parsedResult.failureReason,
                resultSummary: input.resultSummary,
                completedAt: input.now,

                // Release the worker lease after terminal completion.
                leaseOwner: null,
                leaseExpiresAt: null,
                heartbeatAt: null,
            },
        });

    if (updateResult.count !== 1) {
        return null;
    }

    return prisma.challengeSubmission.findUnique({
        where: {
            id: input.submissionId,
        },
        select: evaluationResultSelect,
    });
}

interface ClaimPendingOutboxEventInput {
    workerId: string;
    leaseDurationMs: number;
    now: Date;
}

const outboxEventSelect = {
    id: true,
    submissionId: true,
    eventType: true,
    payload: true,
    createdAt: true,
    attemptCount: true,
    leaseOwner: true,
    leaseExpiresAt: true,
} satisfies Prisma.EvaluationOutboxSelect;

export async function claimPendingOutboxEvent(
    input: ClaimPendingOutboxEventInput,
) {
    if (!input.workerId.trim()) {
        throw new TypeError("Dispatcher ID cannot be empty.");
    }

    if (
        !Number.isSafeInteger(input.leaseDurationMs) ||
        input.leaseDurationMs <= 0
    ) {
        throw new RangeError(
            "Lease duration must be a positive safe integer.",
        );
    }

    if (Number.isNaN(input.now.getTime())) {
        throw new RangeError(
            "Claim timestamp must be valid.",
        );
    }

    const leaseExpiresAt = new Date(
        input.now.getTime() + input.leaseDurationMs,
    );

    return prisma.$transaction(async (transaction) => {
        const pendingEvent =
            await transaction.evaluationOutbox.findFirst({
                where: {
                    dispatchedAt: null,
                    OR: [
                        {
                            leaseOwner: null,
                        },
                        {
                            leaseExpiresAt: {
                                lte: input.now,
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

        if (!pendingEvent) {
            return null;
        }

        // Compare-and-set protects against concurrent dispatchers.
        const claimResult =
            await transaction.evaluationOutbox.updateMany({
                where: {
                    id: pendingEvent.id,
                    dispatchedAt: null,
                    OR: [
                        {
                            leaseOwner: null,
                        },
                        {
                            leaseExpiresAt: {
                                lte: input.now,
                            },
                        },
                    ],
                },
                data: {
                    leaseOwner: input.workerId,
                    leaseExpiresAt,
                },
            });

        if (claimResult.count !== 1) {
            return null;
        }

        return transaction.evaluationOutbox.findUnique({
            where: {
                id: pendingEvent.id,
            },
            select: outboxEventSelect,
        });
    });
}

interface MarkOutboxEventDispatchedInput {
    eventId: string;
    workerId: string;
    now: Date;
}

const dispatchedOutboxEventSelect = {
    id: true,
    submissionId: true,
    dispatchedAt: true,
    attemptCount: true,
    lastError: true,
    leaseOwner: true,
    leaseExpiresAt: true,
} satisfies Prisma.EvaluationOutboxSelect;

export async function markOutboxEventDispatched(
    input: MarkOutboxEventDispatchedInput,
) {
    if (!input.eventId.trim()) {
        throw new TypeError("Outbox event ID cannot be empty.");
    }

    if (!input.workerId.trim()) {
        throw new TypeError("Dispatcher ID cannot be empty.");
    }

    if (Number.isNaN(input.now.getTime())) {
        throw new RangeError(
            "Dispatch completion timestamp must be valid.",
        );
    }

    // Only the current dispatcher with an active lease
    // can acknowledge an undispatched event.
    const updateResult =
        await prisma.evaluationOutbox.updateMany({
            where: {
                id: input.eventId,
                dispatchedAt: null,
                leaseOwner: input.workerId,
                leaseExpiresAt: {
                    gt: input.now,
                },
            },
            data: {
                dispatchedAt: input.now,
                attemptCount: {
                    increment: 1,
                },
                lastError: null,
                leaseOwner: null,
                leaseExpiresAt: null,
            },
        });

    if (updateResult.count !== 1) {
        return null;
    }

    return prisma.evaluationOutbox.findUnique({
        where: {
            id: input.eventId,
        },
        select: dispatchedOutboxEventSelect,
    });
}

interface MarkOutboxEventFailedInput {
    eventId: string;
    workerId: string;
    now: Date;
    errorMessage: string;
}

export async function markOutboxEventFailed(
    input: MarkOutboxEventFailedInput,
) {
    if (!input.eventId.trim()) {
        throw new TypeError(
            "Outbox event ID cannot be empty.",
        );
    }

    if (!input.workerId.trim()) {
        throw new TypeError(
            "Dispatcher ID cannot be empty.",
        );
    }

    if (Number.isNaN(input.now.getTime())) {
        throw new RangeError(
            "Failure timestamp must be valid.",
        );
    }

    if (!input.errorMessage.trim()) {
        throw new TypeError(
            "Failure message cannot be empty.",
        );
    }

    // Only the current dispatcher with an active lease
    // can record a failure.
    const updateResult =
        await prisma.evaluationOutbox.updateMany({
            where: {
                id: input.eventId,
                dispatchedAt: null,
                leaseOwner: input.workerId,
                leaseExpiresAt: {
                    gt: input.now,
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

    if (updateResult.count !== 1) {
        return null;
    }

    return prisma.evaluationOutbox.findUnique({
        where: {
            id: input.eventId,
        },
        select: dispatchedOutboxEventSelect,
    });
}
