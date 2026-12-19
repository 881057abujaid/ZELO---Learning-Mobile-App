import { loadWorldsFromDirectory } from "./content/world.loader.js";
import { loadModulesFromDirectory } from "./content/module.loader.js";
import { loadLessonsFromDirectory } from "./content/lesson.directory.loader.js";

import { AppError } from "../../common/errors/app-error.js";

export interface LessonDetail {
    id: string;
    slug: string;
    title: string;
    summary: string;
    contentVersion: string;
    difficulty: "beginner" | "intermediate" | "advanced";
    estimatedMinutes?: number;
    learningObjectives: string[];
    steps: Record<string, unknown>[];
}

function createLearnerSafeStep(
    step: Record<string, unknown>,
): Record<string, unknown> {
    const commonFields = [
        "id",
        "type",
        "title",
        "completion",
    ];

    const typeFields: Record<string, string[]> = {
        intro: ["content"],
        explanation: ["content"],
        code_example: ["content"],
        tip: ["content"],

        single_choice: [
            "prompt",
            "options",
            "feedback",
            "retryPolicy",
        ],

        multiple_select: [
            "prompt",
            "options",
            "feedback",
            "retryPolicy",
        ],

        reorder: [
            "prompt",
            "items",
            "feedback",
        ],

        fill_blank_options: [
            "prompt",
            "options",
            "feedback",
        ],

        fill_blank_typed: [
            "prompt",
            "caseSensitive",
            "trimWhitespace",
            "feedback",
        ],

        coding_challenge: [
            "challengeId",
            "prompt",
        ],
    };

    const allowedFields = [
        ...commonFields,
        ...(typeFields[String(step.type)] ?? []),
    ];

    return Object.fromEntries(
        allowedFields
            .filter((field) =>
                Object.prototype.hasOwnProperty.call(step, field),
            )
            .map((field) => [field, step[field]]),
    );
}

export async function getLessonDetails(
    lessonId: string,
): Promise<LessonDetail> {
    const [worlds, modules, lessons] = await Promise.all([
        loadWorldsFromDirectory(),
        loadModulesFromDirectory(),
        loadLessonsFromDirectory(),
    ]);

    const lesson = lessons.find(
        (item) => item.id === lessonId,
    );

    if (!lesson || lesson.status !== "published") {
        throw new AppError(
            404,
            "LESSON_NOT_FOUND",
            "Lesson not found.",
        );
    }

    const world = worlds.find(
        (item) => item.id === lesson.worldId,
    );

    const module = modules.find(
        (item) => item.id === lesson.moduleId,
    );

    if (
        !world ||
        world.status !== "published" ||
        !module ||
        module.status !== "published" ||
        module.worldId !== world.id
    ) {
        throw new AppError(
            404,
            "LESSON_NOT_FOUND",
            "Lesson not found.",
        );
    }

    return {
        id: lesson.id,
        slug: lesson.slug,
        title: lesson.title,
        summary: lesson.summary,
        contentVersion: lesson.contentVersion,
        difficulty: lesson.difficulty,
        estimatedMinutes: lesson.estimatedMinutes,
        learningObjectives: lesson.learningObjectives,
        steps: lesson.steps.map((step) =>
            createLearnerSafeStep(
                step as unknown as Record<string, unknown>,
            ),
        ),
    };
}