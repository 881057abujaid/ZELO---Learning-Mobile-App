import type { Request, Response, NextFunction } from "express";

import { getPublishedWorlds } from "./worlds.service.js";
import { getWorldDetails } from "./worlds-detail.service.js";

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

export async function getWorldDetailsController(
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    try {
        const worldId = req.params.worldId;

        if (typeof worldId !== "string") {
            next(
                new Error("Invalid world ID parameter."),
            );
            return;
        }

        const world = await getWorldDetails(worldId);

        res.status(200).json({
            success: true,
            data: world,
        });
    } catch (error) {
        next(error);
    }
}