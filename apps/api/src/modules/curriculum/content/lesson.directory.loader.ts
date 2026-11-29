import { readdir } from "node:fs/promises";
import { resolve } from "node:path";

import {
    loadLessonFromFile,
    LessonContentError,
} from "./lesson.loader.js";

export class LessonDirectoryError extends Error {
    constructor(
        message: string,
        public readonly directoryPath: string,
        public readonly cause?: unknown,
    ) {
        super(message);
        this.name = "LessonDirectoryError";
    }
}

const lessonsDirectory = resolve(
    process.cwd(),
    "src/modules/curriculum/content/definitions/lessons",
);

export async function loadLessonsFromDirectory(
    directoryPath: string = lessonsDirectory,
) {
    let fileNames: string[];

    // 1. Read directory
    try {
        fileNames = await readdir(directoryPath);
    } catch (error) {
        throw new LessonDirectoryError(
            `Unable to read lessons directory: ${directoryPath}`,
            directoryPath,
            error,
        );
    }

    // 2. Find JSON files
    const jsonFiles = fileNames.filter(
        (fileName) => fileName.endsWith(".json"),
    );

    const lessons = [];

    // 3. Load and validate lessons using existing loader
    for (const fileName of jsonFiles) {
        const filePath = resolve(directoryPath, fileName);

        try {
            const lesson = await loadLessonFromFile(filePath);

            lessons.push(lesson);
        } catch (error) {
            if (error instanceof LessonContentError) {
                throw new LessonDirectoryError(
                    `Failed to load lesson: ${filePath}`,
                    directoryPath,
                    error,
                );
            }

            throw error;
        }
    }

    // 4. Sort lessons by order
    return lessons.sort(
        (a, b) => a.order - b.order,
    );
}