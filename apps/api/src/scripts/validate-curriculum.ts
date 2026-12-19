import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { curriculumSchema } from "../modules/curriculum/content/curriculum.schema.js";

import {
    loadWorldsFromDirectory,
} from "../modules/curriculum/content/world.loader.js";

import {
    loadModulesFromDirectory,
} from "../modules/curriculum/content/module.loader.js";

import {
    loadLessonsFromDirectory,
} from "../modules/curriculum/content/lesson.directory.loader.js";

import {
    validateCurriculumIntegrity,
} from "../modules/curriculum/content/curriculum.integrity.validator.js";

async function validateCurriculumContent(): Promise<void> {
    console.log("Starting curriculum content validation...\n");

    const definitionsDirectory = resolve(
        process.cwd(),
        "src/modules/curriculum/content/definitions",
    );

    // 1. Load and validate curriculum definition
    const curriculumPath = resolve(
        definitionsDirectory,
        "curriculum.json",
    );

    const curriculumContent = await readFile(
        curriculumPath,
        "utf-8",
    );

    const parsedCurriculum: unknown = JSON.parse(
        curriculumContent,
    );

    const curriculumResult = curriculumSchema.safeParse(
        parsedCurriculum,
    );

    if (!curriculumResult.success) {
        console.error("Curriculum schema validation failed.");
        console.error(curriculumResult.error.format());

        process.exitCode = 1;
        return;
    }

    // 2. Load and validate all content definitions
    const [worlds, modules, lessons] = await Promise.all([
        loadWorldsFromDirectory(),
        loadModulesFromDirectory(),
        loadLessonsFromDirectory(),
    ]);

    console.log(`Curriculum: ${curriculumResult.data.id}`);
    console.log(`Worlds loaded: ${worlds.length}`);
    console.log(`Modules loaded: ${modules.length}`);
    console.log(`Lessons loaded: ${lessons.length}\n`);

    // 3. Validate curriculum integrity
    const integrityResult = validateCurriculumIntegrity({
        curriculum: curriculumResult.data,
        worlds,
        modules,
        lessons,
    });

    if (!integrityResult.valid) {
        console.error("Curriculum integrity validation failed.\n");

        for (const issue of integrityResult.issues) {
            console.error(
                `[${issue.code}] ${issue.message}`,
            );
        }

        console.error(
            `\nTotal issues found: ${integrityResult.issues.length}`,
        );

        process.exitCode = 1;
        return;
    }

    console.log("Curriculum schema validation: PASSED");
    console.log("Content schema validation: PASSED");
    console.log("Curriculum integrity validation: PASSED");

    console.log("\nAll curriculum content is valid.");
}

validateCurriculumContent().catch((error: unknown) => {
    console.error("\nCurriculum validation failed.");

    if (error instanceof Error) {
        console.error(error.message);
    } else {
        console.error(error);
    }

    process.exitCode = 1;
});