import { loadWorldsFromDirectory } from "./content/world.loader.js";
import { loadModulesFromDirectory } from "./content/module.loader.js";
import { loadLessonsFromDirectory } from "./content/lesson.directory.loader.js";

import { AppError } from "../../common/errors/app-error.js";

export interface WorldLessonSummary {
    id: string;
    title: string;
    summary: string;
    order: number;
    difficulty: "beginner" | "intermediate" | "advanced";
    estimatedMinutes?: number;
}

export interface WorldModuleSummary {
    id: string;
    title: string;
    description: string;
    order: number;
    lessons: WorldLessonSummary[];
}

export interface WorldDetail {
    id: string;
    slug: string;
    title: string;
    description: string;
    order: number;
    imageRef?: string;
    status: "available" | "locked";
    progressPercent: number;
    prerequisiteWorldIds: string[];
    modules: WorldModuleSummary[];
}

export async function getWorldDetails(
    worldId: string,
): Promise<WorldDetail> {
    // 1. Load all curriculum content
    const [worlds, modules, lessons] = await Promise.all([
        loadWorldsFromDirectory(),
        loadModulesFromDirectory(),
        loadLessonsFromDirectory(),
    ]);

    // 2. Find requested world
    const world = worlds.find(
        (item) => item.id === worldId,
    );

    // 3. World must exist and be published
    if (!world || world.status !== "published") {
        throw new AppError(
            404,
            "WORLD_NOT_FOUND",
            "World not found.",
        );
    }

    // 4. Find published modules belonging to this world
    const publishedModules = modules
        .filter(
            (module) =>
                module.worldId === world.id &&
                module.status === "published",
        )
        .sort((a, b) => a.order - b.order);

    // 5. Build safe module and lesson summaries
    const moduleSummaries: WorldModuleSummary[] =
        publishedModules.map((module) => {
            const publishedLessons = lessons
                .filter(
                    (lesson) =>
                        lesson.worldId === world.id &&
                        lesson.moduleId === module.id &&
                        lesson.status === "published",
                )
                .sort((a, b) => a.order - b.order);

            const lessonSummaries: WorldLessonSummary[] =
                publishedLessons.map((lesson) => ({
                    id: lesson.id,
                    title: lesson.title,
                    summary: lesson.summary,
                    order: lesson.order,
                    difficulty: lesson.difficulty,
                    estimatedMinutes: lesson.estimatedMinutes,
                }));

            return {
                id: module.id,
                title: module.title,
                description: module.description,
                order: module.order,
                lessons: lessonSummaries,
            };
        });

    // 6. Return learner-safe world details
    return {
        id: world.id,
        slug: world.slug,
        title: world.title,
        description: world.description,
        order: world.order,
        imageRef: world.imageRef,

        status:
            world.prerequisiteWorldIds.length === 0
                ? "available"
                : "locked",

        progressPercent: 0,

        prerequisiteWorldIds: world.prerequisiteWorldIds,

        modules: moduleSummaries,
    };
}