import { apiRequest } from "../../../lib/api/api-client";

// ===================================================
// TYPES
// ===================================================

export type WorldStatus = "available" | "locked";

export type LessonDifficulty =
    | "beginner"
    | "intermediate"
    | "advanced";

export interface CurriculumWorld {
    id: string;
    slug: string;
    title: string;
    description: string;
    order: number;
    imageRef?: string;
    status: WorldStatus;
    progressPercent: number;
}

export interface WorldLesson {
    id: string;
    title: string;
    summary: string;
    order: number;
    difficulty: LessonDifficulty;
    estimatedMinutes?: number;
}

export interface WorldModule {
    id: string;
    title: string;
    description: string;
    order: number;
    lessons: WorldLesson[];
}

export interface WorldDetail {
    id: string;
    slug: string;
    title: string;
    description: string;
    order: number;
    imageRef?: string;
    status: WorldStatus;
    progressPercent: number;
    prerequisiteWorldIds: string[];
    modules: WorldModule[];
}

// ===================================================
// API FUNCTIONS
// ===================================================

/**
 * Retrieves all published curriculum worlds.
 */
export async function getCurriculumWorlds(): Promise<
    CurriculumWorld[]
> {
    return apiRequest<CurriculumWorld[]>(
        "/curriculum/worlds",
    );
}

/**
 * Retrieves a specific world's published modules
 * and lesson summaries.
 */
export async function getWorldDetails(
    worldId: string,
): Promise<WorldDetail> {
    if (!worldId.trim()) {
        throw new Error("A valid world ID is required.");
    }

    return apiRequest<WorldDetail>(
        `/curriculum/worlds/${encodeURIComponent(worldId)}`,
    );
}