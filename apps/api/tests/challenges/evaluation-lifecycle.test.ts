import { describe, expect, it } from "vitest";

import {
    isEvaluationTransitionAllowed,
} from "../../src/modules/challenges/evaluation/evaluation-lifecycle";

describe("isEvaluationTransitionAllowed", () => {
    describe("QUEUED transitions", () => {
        it("allows QUEUED to RUNNING", () => {
            expect(
                isEvaluationTransitionAllowed(
                    "QUEUED",
                    "RUNNING",
                ),
            ).toBe(true);
        });

        it("allows QUEUED to SYSTEM_ERROR", () => {
            expect(
                isEvaluationTransitionAllowed(
                    "QUEUED",
                    "SYSTEM_ERROR",
                ),
            ).toBe(true);
        });

        it("rejects QUEUED to PASSED", () => {
            expect(
                isEvaluationTransitionAllowed(
                    "QUEUED",
                    "PASSED",
                    "trusted_evaluator",
                ),
            ).toBe(false);
        });

        it("rejects QUEUED to FAILED", () => {
            expect(
                isEvaluationTransitionAllowed(
                    "QUEUED",
                    "FAILED",
                ),
            ).toBe(false);
        });
    });

    describe("RUNNING transitions", () => {
        it("allows RUNNING to PASSED for trusted evaluator", () => {
            expect(
                isEvaluationTransitionAllowed(
                    "RUNNING",
                    "PASSED",
                    "trusted_evaluator",
                ),
            ).toBe(true);
        });

        it("rejects RUNNING to PASSED for system actor", () => {
            expect(
                isEvaluationTransitionAllowed(
                    "RUNNING",
                    "PASSED",
                    "system",
                ),
            ).toBe(false);
        });

        it("allows RUNNING to FAILED", () => {
            expect(
                isEvaluationTransitionAllowed(
                    "RUNNING",
                    "FAILED",
                ),
            ).toBe(true);
        });

        it("allows RUNNING to SYSTEM_ERROR", () => {
            expect(
                isEvaluationTransitionAllowed(
                    "RUNNING",
                    "SYSTEM_ERROR",
                ),
            ).toBe(true);
        });

        it("rejects RUNNING to QUEUED", () => {
            expect(
                isEvaluationTransitionAllowed(
                    "RUNNING",
                    "QUEUED",
                ),
            ).toBe(false);
        });
    });

    describe("Terminal states", () => {
        const terminalStatuses = [
            "PASSED",
            "FAILED",
            "SYSTEM_ERROR",
        ] as const;

        const allStatuses = [
            "QUEUED",
            "RUNNING",
            "PASSED",
            "FAILED",
            "SYSTEM_ERROR",
        ] as const;

        for (const terminalStatus of terminalStatuses) {
            it(`rejects transitions from ${terminalStatus}`, () => {
                for (const nextStatus of allStatuses) {
                    expect(
                        isEvaluationTransitionAllowed(
                            terminalStatus,
                            nextStatus,
                            "trusted_evaluator",
                        ),
                    ).toBe(false);
                }
            });
        }
    });
});
