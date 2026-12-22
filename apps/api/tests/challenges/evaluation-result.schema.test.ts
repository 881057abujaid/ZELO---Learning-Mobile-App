import { describe, expect, it } from "vitest";

import {
    evaluationResultSchema,
    evaluationStatusSchema,
    technicalFailureReasonSchema,
} from "../../src/modules/challenges/evaluation/evaluation-result.schema";

describe("evaluationStatusSchema", () => {
    it("accepts all five MVP evaluation statuses", () => {
        const statuses = [
            "QUEUED",
            "RUNNING",
            "PASSED",
            "FAILED",
            "SYSTEM_ERROR",
        ];

        for (const status of statuses) {
            expect(
                evaluationStatusSchema.safeParse(status).success,
            ).toBe(true);
        }
    });

    it("rejects unsupported evaluation statuses", () => {
        const statuses = [
            "COMPILE_ERROR",
            "RUNTIME_ERROR",
            "TIMEOUT",
            "RESOURCE_LIMIT",
            "CANCELLED",
            "UNKNOWN",
        ];

        for (const status of statuses) {
            expect(
                evaluationStatusSchema.safeParse(status).success,
            ).toBe(false);
        }
    });
});

describe("technicalFailureReasonSchema", () => {
    it("accepts all supported technical failure reasons", () => {
        const reasons = [
            "COMPILE_ERROR",
            "RUNTIME_ERROR",
            "TIMEOUT",
            "RESOURCE_LIMIT",
        ];

        for (const reason of reasons) {
            expect(
                technicalFailureReasonSchema.safeParse(reason).success,
            ).toBe(true);
        }
    });

    it("rejects unsupported failure reasons", () => {
        const result =
            technicalFailureReasonSchema.safeParse("CANCELLED");

        expect(result.success).toBe(false);
    });
});

describe("evaluationResultSchema", () => {
    it("accepts QUEUED result", () => {
        const result = evaluationResultSchema.safeParse({
            status: "QUEUED",
            failureReason: null,
        });

        expect(result.success).toBe(true);
    });

    it("accepts RUNNING result", () => {
        const result = evaluationResultSchema.safeParse({
            status: "RUNNING",
            failureReason: null,
        });

        expect(result.success).toBe(true);
    });

    it("accepts PASSED result", () => {
        const result = evaluationResultSchema.safeParse({
            status: "PASSED",
            failureReason: null,
        });

        expect(result.success).toBe(true);
    });

    it("accepts FAILED result", () => {
        const result = evaluationResultSchema.safeParse({
            status: "FAILED",
            failureReason: null,
        });

        expect(result.success).toBe(true);
    });

    it("accepts SYSTEM_ERROR without a technical failure reason", () => {
        const result = evaluationResultSchema.safeParse({
            status: "SYSTEM_ERROR",
            failureReason: null,
        });

        expect(result.success).toBe(true);
    });

    it("accepts SYSTEM_ERROR with each technical failure reason", () => {
        const reasons = [
            "COMPILE_ERROR",
            "RUNTIME_ERROR",
            "TIMEOUT",
            "RESOURCE_LIMIT",
        ];

        for (const failureReason of reasons) {
            const result = evaluationResultSchema.safeParse({
                status: "SYSTEM_ERROR",
                failureReason,
            });

            expect(result.success).toBe(true);
        }
    });

    it("rejects technical failure reason with FAILED status", () => {
        const result = evaluationResultSchema.safeParse({
            status: "FAILED",
            failureReason: "RUNTIME_ERROR",
        });

        expect(result.success).toBe(false);
    });

    it("rejects technical failure reason with PASSED status", () => {
        const result = evaluationResultSchema.safeParse({
            status: "PASSED",
            failureReason: "COMPILE_ERROR",
        });

        expect(result.success).toBe(false);
    });

    it("rejects missing failureReason", () => {
        const result = evaluationResultSchema.safeParse({
            status: "PASSED",
        });

        expect(result.success).toBe(false);
    });

    it("rejects invalid failureReason", () => {
        const result = evaluationResultSchema.safeParse({
            status: "SYSTEM_ERROR",
            failureReason: "UNKNOWN_ERROR",
        });

        expect(result.success).toBe(false);
    });

    it("rejects unknown properties", () => {
        const result = evaluationResultSchema.safeParse({
            status: "PASSED",
            failureReason: null,
            unexpectedField: true,
        });

        expect(result.success).toBe(false);
    });
});
