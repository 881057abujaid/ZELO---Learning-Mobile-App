import { beforeEach, describe, expect, it, vi } from "vitest";
import request from "supertest";

import { AppError } from "../../src/common/errors/app-error.js";
import { getLessonDetails } from "../../src/modules/curriculum/lesson-detail.service.js";
import app from "../../src/app.js";
import type { LessonDetail } from "../../src/modules/curriculum/lesson-detail.service.js";

vi.mock("../../src/modules/curriculum/lesson-detail.service.js", () => ({
    getLessonDetails: vi.fn(),
}));

const mockGetLessonDetails = vi.mocked(getLessonDetails);

const mockLesson: LessonDetail = {
    id: "how-websites-work",
    slug: "how-websites-work",
    title: "How Websites Work",
    summary: "Understand how websites work.",
    contentVersion: "1.0.0",
    difficulty: "beginner",
    estimatedMinutes: 10,
    learningObjectives: [
        "Understand what a website is.",
    ],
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
            feedback: {
                correct: "Correct!",
                incorrect: "Try again.",
            },
            completion: "correct_answer",
        },
    ],
};

describe("GET /api/v1/lessons/:lessonId", () => {
    beforeEach(() => {
        vi.clearAllMocks();
        mockGetLessonDetails.mockResolvedValue(mockLesson);
    });

    it("returns lesson details successfully", async () => {
        const response = await request(app)
            .get("/api/v1/lessons/how-websites-work")
            .expect(200);

        expect(response.body).toMatchObject({
            success: true,
            data: {
                id: "how-websites-work",
                title: "How Websites Work",
                contentVersion: "1.0.0",
                steps: expect.any(Array),
            },
        });

        expect(mockGetLessonDetails).toHaveBeenCalledWith(
            "how-websites-work",
        );
    });

    it("returns the learner-facing lesson content", async () => {
        const response = await request(app)
            .get("/api/v1/lessons/how-websites-work")
            .expect(200);

        expect(response.body.data.steps).toHaveLength(2);

        expect(response.body.data.steps[1]).toMatchObject({
            id: "step-2",
            type: "single_choice",
            prompt: "What does HTML stand for?",
            options: expect.any(Array),
        });
    });

    it("does not expose private answer data", async () => {
        const response = await request(app)
            .get("/api/v1/lessons/how-websites-work")
            .expect(200);

        const serializedResponse = JSON.stringify(response.body);

        expect(serializedResponse).not.toContain("answerKey");
        expect(serializedResponse).not.toContain("acceptedAnswers");
        expect(serializedResponse).not.toContain("correctOrder");
        expect(serializedResponse).not.toContain("completionRequirements");
    });

    it("returns 404 when the lesson does not exist", async () => {
        mockGetLessonDetails.mockRejectedValue(
            new AppError(
                404,
                "LESSON_NOT_FOUND",
                "Lesson not found.",
            ),
        );

        const response = await request(app)
            .get("/api/v1/lessons/unknown-lesson")
            .expect(404);

        expect(response.body.success).toBe(false);
        expect(response.body.error.code).toBe("LESSON_NOT_FOUND");
    });
});