import type { RequestHandler } from "express";

import {
    getChallengeSubmissionStatusForUser,
} from "./challenge-submission-status.service.js";

export const getChallengeSubmissionStatusController: RequestHandler =
    async (req, res, next) => {
        try {
            const submissionId = req.params.submissionId;

            if (typeof submissionId !== "string" || !submissionId.trim()) {
                res.status(400).json({
                    success: false,
                    error: {
                        code: "INVALID_SUBMISSION_ID",
                        message: "Invalid submission ID parameter.",
                    },
                });

                return;
            }

            const auth = res.locals.auth as {
                userId: string;
            };

            const submission =
                await getChallengeSubmissionStatusForUser(
                    submissionId,
                    auth.userId,
                );

            res.status(200).json({
                success: true,
                data: submission,
            });
        } catch (error: unknown) {
            next(error);
        }
    };
