import type { Request, Response, NextFunction } from "express";

import { AppError } from "../../../common/errors/app-error.js";
import { getPublishedChallenge } from "./challenge-retrieval.service.js";

export async function getChallengeController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const challengeId = req.params.challengeId;

        if (typeof challengeId !== "string") {
            throw new AppError(
                400,
                "INVALID_CHALLENGE_ID",
                "Invalid challenge ID parameter.",
            );
        }

        const challenge = await getPublishedChallenge({
            challengeId,
        });

        res.status(200).json({
            success: true,
            data: challenge,
        });
    } catch (error) {
        next(error);
    }
}
