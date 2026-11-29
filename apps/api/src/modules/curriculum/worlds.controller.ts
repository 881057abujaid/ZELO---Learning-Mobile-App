import type { Request, Response, NextFunction } from "express";
import { getPublishedWorlds } from "./worlds.service.js";

export async function getWorldsController(
    _req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const worlds = await getPublishedWorlds();

        res.status(200).json({
            success: true,
            data: worlds,
        });
    } catch (error) {
        next(error);
    }
}