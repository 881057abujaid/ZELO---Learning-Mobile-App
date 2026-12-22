import { z } from "zod";

/*
|--------------------------------------------------------------------------
| Evaluation Status
|--------------------------------------------------------------------------
*/

export const evaluationStatusSchema = z.enum([
    "QUEUED",
    "RUNNING",
    "PASSED",
    "FAILED",
    "SYSTEM_ERROR",
]);

export type EvaluationStatus = z.infer<
    typeof evaluationStatusSchema
>;

/*
|--------------------------------------------------------------------------
| Technical Failure Reason
|--------------------------------------------------------------------------
*/

export const technicalFailureReasonSchema = z.enum([
    "COMPILE_ERROR",
    "RUNTIME_ERROR",
    "TIMEOUT",
    "RESOURCE_LIMIT",
]);

export type TechnicalFailureReason = z.infer<
    typeof technicalFailureReasonSchema
>;

/*
|--------------------------------------------------------------------------
| Evaluation Result
|--------------------------------------------------------------------------
*/

export const evaluationResultSchema = z
    .object({
        status: evaluationStatusSchema,

        failureReason: technicalFailureReasonSchema.nullable(),
    })
    .strict()
    .superRefine((result, context) => {
        if (
            result.status !== "SYSTEM_ERROR" &&
            result.failureReason !== null
        ) {
            context.addIssue({
                code: "custom",
                path: ["failureReason"],
                message:
                    "Technical failure reasons are only allowed with SYSTEM_ERROR status.",
            });
        }
    });

export type EvaluationResult = z.infer<
    typeof evaluationResultSchema
>;