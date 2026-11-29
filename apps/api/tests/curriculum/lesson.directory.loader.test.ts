import { describe, expect, it } from "vitest";
import { mkdtemp, mkdir, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
    loadLessonsFromDirectory,
    LessonDirectoryError,
} from "../../src/modules/curriculum/content/lesson.directory.loader.js";

describe("Lesson Directory Loader", () => {
    it("loads valid lesson files", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-lessons-"),
        );

        try {
            const lessonPath = join(
                process.cwd(),
                "src/modules/curriculum/content/definitions/lessons/how-websites-work.json",
            );

            const lessonContent = await import("node:fs/promises").then(
                ({ readFile }) => readFile(lessonPath, "utf-8"),
            );

            await writeFile(
                join(directory, "lesson-test.json"),
                lessonContent,
            );

            const lessons = await loadLessonsFromDirectory(directory);

            expect(lessons).toHaveLength(1);
            expect(lessons[0].id).toBe("lesson-how-websites-work");
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("sorts lessons by order", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-lessons-"),
        );

        try {
            const sourcePath = join(
                process.cwd(),
                "src/modules/curriculum/content/definitions/lessons/how-websites-work.json",
            );

            const sourceContent = await import("node:fs/promises").then(
                ({ readFile }) => readFile(sourcePath, "utf-8"),
            );

            const baseLesson = JSON.parse(sourceContent);

            const lessonOne = {
                ...baseLesson,
                id: "lesson-one",
                title: "Lesson One",
                order: 1,
            };

            const lessonTwo = {
                ...baseLesson,
                id: "lesson-two",
                title: "Lesson Two",
                order: 2,
            };

            await writeFile(
                join(directory, "lesson-two.json"),
                JSON.stringify(lessonTwo),
            );

            await writeFile(
                join(directory, "lesson-one.json"),
                JSON.stringify(lessonOne),
            );

            const lessons = await loadLessonsFromDirectory(directory);

            expect(lessons.map((lesson) => lesson.id)).toEqual([
                "lesson-one",
                "lesson-two",
            ]);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("ignores non-JSON files", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-lessons-"),
        );

        try {
            const sourcePath = join(
                process.cwd(),
                "src/modules/curriculum/content/definitions/lessons/how-websites-work.json",
            );

            const sourceContent = await import("node:fs/promises").then(
                ({ readFile }) => readFile(sourcePath, "utf-8"),
            );

            await writeFile(
                join(directory, "lesson-test.json"),
                sourceContent,
            );

            await writeFile(
                join(directory, "notes.txt"),
                "This file should be ignored",
            );

            const lessons = await loadLessonsFromDirectory(directory);

            expect(lessons).toHaveLength(1);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws LessonDirectoryError when directory does not exist", async () => {
        await expect(
            loadLessonsFromDirectory(
                join(tmpdir(), "zelo-non-existent-lessons"),
            ),
        ).rejects.toBeInstanceOf(LessonDirectoryError);
    });

    it("throws LessonDirectoryError when a lesson file is invalid", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-lessons-"),
        );

        try {
            await writeFile(
                join(directory, "invalid.json"),
                "{ invalid json }",
            );

            await expect(
                loadLessonsFromDirectory(directory),
            ).rejects.toBeInstanceOf(LessonDirectoryError);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws LessonDirectoryError for invalid lesson schema", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-lessons-"),
        );

        try {
            const invalidLesson = {
                id: "invalid-lesson",
                order: -1,
            };

            await writeFile(
                join(directory, "invalid-lesson.json"),
                JSON.stringify(invalidLesson),
            );

            await expect(
                loadLessonsFromDirectory(directory),
            ).rejects.toBeInstanceOf(LessonDirectoryError);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });
});