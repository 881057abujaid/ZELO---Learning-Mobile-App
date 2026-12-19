import type { Request, Response, NextFunction } from "express";

import { AppError } from "../../common/errors/app-error.js";
import { getLessonDetails } from "./lesson-detail.service.js";

export async function getLessonDetailsController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const lessonId = req.params.lessonId;

        if (typeof lessonId !== "string") {
            throw new AppError(
                400,
                "INVALID_LESSON_ID",
                "Invalid lesson ID parameter.",
            );
        }

        const lesson = await getLessonDetails(lessonId);

        res.status(200).json({
            success: true,
            data: lesson,
        });
    } catch (error) {
        next(error);
    }
}
