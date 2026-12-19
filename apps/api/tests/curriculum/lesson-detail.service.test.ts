import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppError } from "../../src/common/errors/app-error.js";

import { loadWorldsFromDirectory } from "../../src/modules/curriculum/content/world.loader.js";
import { loadModulesFromDirectory } from "../../src/modules/curriculum/content/module.loader.js";
import { loadLessonsFromDirectory } from "../../src/modules/curriculum/content/lesson.directory.loader.js";

import { getLessonDetails } from "../../src/modules/curriculum/lesson-detail.service.js";

vi.mock("../../src/modules/curriculum/content/world.loader.js", () => ({
    loadWorldsFromDirectory: vi.fn(),
}));

vi.mock("../../src/modules/curriculum/content/module.loader.js", () => ({
    loadModulesFromDirectory: vi.fn(),
}));

vi.mock("../../src/modules/curriculum/content/lesson.directory.loader.js", () => ({
    loadLessonsFromDirectory: vi.fn(),
}));

const mockWorld = {
    id: "frontend-foundations",
    slug: "frontend-foundations",
    title: "Frontend Foundations",
    description: "Learn frontend development.",
    order: 1,
    status: "published",
};

const mockModule = {
    id: "understanding-the-web",
    slug: "understanding-the-web",
    title: "Understanding the Web",
    worldId: "frontend-foundations",
    order: 1,
    status: "published",
};

const mockLesson = {
    id: "how-websites-work",
    slug: "how-websites-work",
    title: "How Websites Work",
    summary: "Understand how websites work.",
    order: 1,
    worldId: "frontend-foundations",
    moduleId: "understanding-the-web",
    contentVersion: "1.0.0",
    difficulty: "beginner",
    estimatedMinutes: 10,
    learningObjectives: [
        "Understand what a website is.",
    ],
    prerequisiteLessonIds: [],
    status: "published",
    steps: [
        {
            id: "step-1",
            type: "intro",
            title: "Introduction",
            content: [
                {
                    type: "paragraph",
                    text: "Welcome to this lesson.",
                },
            ],
            completion: "continue",
        },
        {
            id: "step-2",
            type: "single_choice",
            title: "Quick Check",
            prompt: "What does HTML stand for?",
            options: [
                { id: "a", text: "HyperText Markup Language" },
                { id: "b", text: "HighText Machine Language" },
            ],
            answerKey: "a",
            feedback: {
                correct: "Correct!",
                incorrect: "Try again.",
            },
            retryPolicy: {
                maxAttempts: 3,
            },
            completion: "correct_answer",
        },
        {
            id: "step-3",
            type: "fill_blank_typed",
            title: "Fill in the Blank",
            prompt: "HTML stands for ____.",
            acceptedAnswers: ["HyperText Markup Language"],
            caseSensitive: false,
            trimWhitespace: true,
            feedback: {
                correct: "Well done!",
                incorrect: "Try again.",
            },
            completion: "correct_answer",
        },
        {
            id: "step-4",
            type: "reorder",
            title: "Arrange the Steps",
            prompt: "Arrange these steps.",
            items: ["First", "Second", "Third"],
            correctOrder: ["First", "Second", "Third"],
            feedback: {
                correct: "Correct order!",
                incorrect: "Try again.",
            },
            completion: "correct_answer",
        },
    ],
    completionRequirements: {
        requiredStepIds: ["step-1", "step-2", "step-3", "step-4"],
        codingChallengeMustPass: false,
    },
};

const mockWorlds = vi.mocked(loadWorldsFromDirectory);
const mockModules = vi.mocked(loadModulesFromDirectory);
const mockLessons = vi.mocked(loadLessonsFromDirectory);

function setupMocks({
    world = mockWorld,
    module = mockModule,
    lesson = mockLesson,
}: {
    world?: Record<string, unknown> | null;
    module?: Record<string, unknown> | null;
    lesson?: Record<string, unknown> | null;
} = {}) {
    mockWorlds.mockResolvedValue(
        (world ? [world] : []) as never,
    );

    mockModules.mockResolvedValue(
        (module ? [module] : []) as never,
    );

    mockLessons.mockResolvedValue(
        (lesson ? [lesson] : []) as never,
    );
}

describe("getLessonDetails", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        setupMocks();
    });

    it("returns published lesson details", async () => {
        const result = await getLessonDetails("how-websites-work");

        expect(result).toMatchObject({
            id: "how-websites-work",
            title: "How Websites Work",
            contentVersion: "1.0.0",
            difficulty: "beginner",
            learningObjectives: [
                "Understand what a website is.",
            ],
        });

        expect(result.steps).toHaveLength(4);
    });

    it("does not expose private answer data", async () => {
        const result = await getLessonDetails("how-websites-work");

        const serializedResult = JSON.stringify(result);

        expect(serializedResult).not.toContain("answerKey");
        expect(serializedResult).not.toContain("acceptedAnswers");
        expect(serializedResult).not.toContain("correctOrder");
        expect(serializedResult).not.toContain("completionRequirements");
    });

    it("preserves learner-facing step information", async () => {
        const result = await getLessonDetails("how-websites-work");

        expect(result.steps[1]).toMatchObject({
            id: "step-2",
            type: "single_choice",
            prompt: "What does HTML stand for?",
            options: [
                { id: "a", text: "HyperText Markup Language" },
                { id: "b", text: "HighText Machine Language" },
            ],
            completion: "correct_answer",
        });
    });

    it("rejects a lesson that does not exist", async () => {
        await expect(
            getLessonDetails("unknown-lesson"),
        ).rejects.toMatchObject({
            statusCode: 404,
            code: "LESSON_NOT_FOUND",
        });
    });

    it("rejects an unpublished lesson", async () => {
        setupMocks({
            lesson: {
                ...mockLesson,
                status: "draft",
            },
        });

        await expect(
            getLessonDetails("how-websites-work"),
        ).rejects.toBeInstanceOf(AppError);
    });

    it("rejects a lesson when its world is unpublished", async () => {
        setupMocks({
            world: {
                ...mockWorld,
                status: "draft",
            },
        });

        await expect(
            getLessonDetails("how-websites-work"),
        ).rejects.toMatchObject({
            statusCode: 404,
            code: "LESSON_NOT_FOUND",
        });
    });

    it("rejects a lesson when its module is unpublished", async () => {
        setupMocks({
            module: {
                ...mockModule,
                status: "draft",
            },
        });

        await expect(
            getLessonDetails("how-websites-work"),
        ).rejects.toMatchObject({
            statusCode: 404,
            code: "LESSON_NOT_FOUND",
        });
    });

    it("rejects a lesson when its module belongs to another world", async () => {
        setupMocks({
            module: {
                ...mockModule,
                worldId: "another-world",
            },
        });

        await expect(
            getLessonDetails("how-websites-work"),
        ).rejects.toMatchObject({
            statusCode: 404,
            code: "LESSON_NOT_FOUND",
        });
    });
});