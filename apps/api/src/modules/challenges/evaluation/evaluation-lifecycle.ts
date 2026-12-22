import type { EvaluationStatus } from "./evaluation-result.schema.js";

/*
|--------------------------------------------------------------------------
| Evaluation Transition Actor
|--------------------------------------------------------------------------
*/

export type EvaluationTransitionActor =
    | "system"
    | "trusted_evaluator";

/*
|--------------------------------------------------------------------------
| Allowed Evaluation Transitions
|--------------------------------------------------------------------------
*/

const allowedTransitions: Record<
    EvaluationStatus,
    readonly EvaluationStatus[]
> = {
    QUEUED: [
        "RUNNING",
        "SYSTEM_ERROR",
    ],

    RUNNING: [
        "PASSED",
        "FAILED",
        "SYSTEM_ERROR",
    ],

    PASSED: [],

    FAILED: [],

    SYSTEM_ERROR: [],
};

/*
|--------------------------------------------------------------------------
| Transition Validation
|--------------------------------------------------------------------------
*/

export function isEvaluationTransitionAllowed(
    currentStatus: EvaluationStatus,
    nextStatus: EvaluationStatus,
    actor: EvaluationTransitionActor = "system",
): boolean {
    const allowedNextStatuses =
        allowedTransitions[currentStatus];

    if (!allowedNextStatuses.includes(nextStatus)) {
        return false;
    }

    // Only a trusted evaluator may establish PASSED.
    if (
        nextStatus === "PASSED" &&
        actor !== "trusted_evaluator"
    ) {
        return false;
    }

    return true;
}
