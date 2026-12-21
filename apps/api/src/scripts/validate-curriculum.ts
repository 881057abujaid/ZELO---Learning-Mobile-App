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

import {
    loadChallengesFromDirectory,
} from "../modules/challenges/content/challenge.loader.js";

import {
    validateChallengeIntegrity,
} from "../modules/challenges/content/challenge.integrity.validator.js";

async function validateCurriculumContent(): Promise<void> {
    console.log("Starting curriculum and challenge content validation...\n");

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

    // 2. Load all content definitions
    const [
        worlds,
        modules,
        lessons,
        challenges,
    ] = await Promise.all([
        loadWorldsFromDirectory(),
        loadModulesFromDirectory(),
        loadLessonsFromDirectory(),
        loadChallengesFromDirectory(),
    ]);

    console.log(`Curriculum: ${curriculumResult.data.id}`);
    console.log(`Worlds loaded: ${worlds.length}`);
    console.log(`Modules loaded: ${modules.length}`);
    console.log(`Lessons loaded: ${lessons.length}`);
    console.log(`Challenges loaded: ${challenges.length}\n`);

    // 3. Validate curriculum integrity
    const curriculumIntegrityResult = validateCurriculumIntegrity({
        curriculum: curriculumResult.data,
        worlds,
        modules,
        lessons,
    });

    if (!curriculumIntegrityResult.valid) {
        console.error("Curriculum integrity validation failed.\n");

        for (const issue of curriculumIntegrityResult.issues) {
            console.error(
                `[${issue.code}] ${issue.message}`,
            );
        }

        console.error(
            `\nTotal issues found: ${curriculumIntegrityResult.issues.length}`,
        );

        process.exitCode = 1;
        return;
    }

    // 4. Validate challenge integrity
    const challengeIntegrityResult = validateChallengeIntegrity({
        challenges,
        worlds,
        modules,
        lessons,
    });

    if (!challengeIntegrityResult.valid) {
        console.error("Challenge integrity validation failed.\n");

        for (const issue of challengeIntegrityResult.issues) {
            console.error(
                `[${issue.code}] ${issue.message}`,
            );
        }

        console.error(
            `\nTotal issues found: ${challengeIntegrityResult.issues.length}`,
        );

        process.exitCode = 1;
        return;
    }

    // 5. Validation summary
    console.log("Curriculum schema validation: PASSED");
    console.log("Content schema validation: PASSED");
    console.log("Curriculum integrity validation: PASSED");
    console.log("Challenge integrity validation: PASSED");

    console.log("\nAll curriculum and challenge content is valid.");
}

validateCurriculumContent().catch((error: unknown) => {
    console.error("\nContent validation failed.");

    if (error instanceof Error) {
        console.error(error.message);
    } else {
        console.error(error);
    }

    process.exitCode = 1;
});