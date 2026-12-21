import type { Challenge } from "./challenge.schema.js";
import type { World } from "../../curriculum/content/world.schema.js";
import type { CurriculumModule } from "../../curriculum/content/module.schema.js";
import type { Lesson } from "../../curriculum/content/lesson.schema.js";

export interface ChallengeIntegrityIssue {
    code: string;
    message: string;
    entityId?: string;
}

export interface ChallengeIntegrityResult {
    valid: boolean;
    issues: ChallengeIntegrityIssue[];
}

export interface ChallengeContent {
    challenges: Challenge[];
    worlds: World[];
    modules: CurriculumModule[];
    lessons: Lesson[];
}

export function validateChallengeIntegrity(
    content: ChallengeContent,
): ChallengeIntegrityResult {
    const issues: ChallengeIntegrityIssue[] = [];

    const {
        challenges,
        worlds,
        modules,
        lessons,
    } = content;

    /*
    |--------------------------------------------------------------------------
    | 1. Duplicate challenge IDs
    |--------------------------------------------------------------------------
    */

    const challengeIds = new Set<string>();

    for (const challenge of challenges) {
        if (challengeIds.has(challenge.id)) {
            issues.push({
                code: "DUPLICATE_CHALLENGE_ID",
                message: `Duplicate challenge ID: "${challenge.id}".`,
                entityId: challenge.id,
            });
        }

        challengeIds.add(challenge.id);
    }

    const worldIds = new Set(
        worlds.map((world) => world.id),
    );

    const moduleMap = new Map(
        modules.map((module) => [module.id, module]),
    );

    const lessonMap = new Map(
        lessons.map((lesson) => [lesson.id, lesson]),
    );

    const challengeMap = new Map(
        challenges.map((challenge) => [challenge.id, challenge]),
    );

    /*
    |--------------------------------------------------------------------------
    | 2. Challenge world references
    |--------------------------------------------------------------------------
    */

    for (const challenge of challenges) {
        if (
            challenge.worldId &&
            !worldIds.has(challenge.worldId)
        ) {
            issues.push({
                code: "INVALID_CHALLENGE_WORLD_REFERENCE",
                message:
                    `Challenge "${challenge.id}" references unknown world "${challenge.worldId}".`,
                entityId: challenge.id,
            });
        }
    }

    /*
    |--------------------------------------------------------------------------
    | 3. Challenge module references
    |--------------------------------------------------------------------------
    */

    for (const challenge of challenges) {
        if (
            challenge.moduleId &&
            !moduleMap.has(challenge.moduleId)
        ) {
            issues.push({
                code: "INVALID_CHALLENGE_MODULE_REFERENCE",
                message:
                    `Challenge "${challenge.id}" references unknown module "${challenge.moduleId}".`,
                entityId: challenge.id,
            });
        }
    }

    /*
    |--------------------------------------------------------------------------
    | 4. Challenge lesson references
    |--------------------------------------------------------------------------
    */

    for (const challenge of challenges) {
        if (
            challenge.lessonId &&
            !lessonMap.has(challenge.lessonId)
        ) {
            issues.push({
                code: "INVALID_CHALLENGE_LESSON_REFERENCE",
                message:
                    `Challenge "${challenge.id}" references unknown lesson "${challenge.lessonId}".`,
                entityId: challenge.id,
            });
        }
    }

    /*
    |--------------------------------------------------------------------------
    | 5. Challenge module and world consistency
    |--------------------------------------------------------------------------
    */

    for (const challenge of challenges) {
        if (!challenge.moduleId) {
            continue;
        }

        const referencedModule = moduleMap.get(
            challenge.moduleId,
        );

        if (
            referencedModule &&
            challenge.worldId &&
            referencedModule.worldId !== challenge.worldId
        ) {
            issues.push({
                code: "CHALLENGE_MODULE_WORLD_MISMATCH",
                message:
                    `Challenge "${challenge.id}" belongs to world "${challenge.worldId}", but module "${challenge.moduleId}" belongs to world "${referencedModule.worldId}".`,
                entityId: challenge.id,
            });
        }
    }

    /*
    |--------------------------------------------------------------------------
    | 6. Challenge and lesson consistency
    |--------------------------------------------------------------------------
    */

    for (const challenge of challenges) {
        if (!challenge.lessonId) {
            continue;
        }

        const referencedLesson = lessonMap.get(
            challenge.lessonId,
        );

        if (!referencedLesson) {
            continue;
        }

        if (
            challenge.worldId &&
            challenge.worldId !== referencedLesson.worldId
        ) {
            issues.push({
                code: "CHALLENGE_LESSON_WORLD_MISMATCH",
                message:
                    `Challenge "${challenge.id}" and lesson "${referencedLesson.id}" belong to different worlds.`,
                entityId: challenge.id,
            });
        }

        if (
            challenge.moduleId &&
            challenge.moduleId !== referencedLesson.moduleId
        ) {
            issues.push({
                code: "CHALLENGE_LESSON_MODULE_MISMATCH",
                message:
                    `Challenge "${challenge.id}" and lesson "${referencedLesson.id}" belong to different modules.`,
                entityId: challenge.id,
            });
        }
    }

    /*
    |--------------------------------------------------------------------------
    | 7. Lesson coding challenge references
    |--------------------------------------------------------------------------
    */

    for (const lesson of lessons) {
        for (const step of lesson.steps) {
            if (step.type !== "coding_challenge") {
                continue;
            }

            const referencedChallenge = challengeMap.get(
                step.challengeId,
            );

            if (!referencedChallenge) {
                issues.push({
                    code: "INVALID_LESSON_CHALLENGE_REFERENCE",
                    message:
                        `Lesson "${lesson.id}" references unknown challenge "${step.challengeId}".`,
                    entityId: lesson.id,
                });

                continue;
            }

            if (
                referencedChallenge.lessonId &&
                referencedChallenge.lessonId !== lesson.id
            ) {
                issues.push({
                    code: "LESSON_CHALLENGE_MISMATCH",
                    message:
                        `Lesson "${lesson.id}" references challenge "${step.challengeId}", but that challenge belongs to lesson "${referencedChallenge.lessonId}".`,
                    entityId: lesson.id,
                });
            }
        }
    }

    /*
    |--------------------------------------------------------------------------
    | 8. Duplicate challenge ordering within modules
    |--------------------------------------------------------------------------
    */

    const challengeOrdersByModule = new Map<
        string,
        Set<number>
    >();

    for (const challenge of challenges) {
        if (!challenge.moduleId) {
            continue;
        }

        const existingOrders =
            challengeOrdersByModule.get(challenge.moduleId) ??
            new Set<number>();

        if (existingOrders.has(challenge.order)) {
            issues.push({
                code: "DUPLICATE_CHALLENGE_ORDER",
                message:
                    `Duplicate challenge order "${challenge.order}" in module "${challenge.moduleId}".`,
                entityId: challenge.id,
            });
        }

        existingOrders.add(challenge.order);

        challengeOrdersByModule.set(
            challenge.moduleId,
            existingOrders,
        );
    }

    return {
        valid: issues.length === 0,
        issues,
    };
}
