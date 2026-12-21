import { z } from "zod";

/*
|--------------------------------------------------------------------------
| Shared Primitives
|--------------------------------------------------------------------------
*/

const contentIdSchema = z
    .string()
    .trim()
    .min(1, "ID cannot be empty.");

const contentVersionSchema = z
    .string()
    .regex(
        /^\d+\.\d+\.\d+$/,
        "Content version must follow semantic versioning.",
    );

const difficultySchema = z.enum([
    "beginner",
    "intermediate",
    "advanced",
]);

const challengeStatusSchema = z.enum([
    "draft",
    "review",
    "published",
    "archived",
]);

/*
|--------------------------------------------------------------------------
| Supported Languages
|--------------------------------------------------------------------------
*/

const challengeLanguageSchema = z.enum([
    "html",
    "css",
    "javascript",
    "react",
]);

/*
|--------------------------------------------------------------------------
| Evaluation Mode
|--------------------------------------------------------------------------
*/

const evaluationModeSchema = z.enum([
    "output_comparison",
    "function_tests",
    "html_preview",
    "html_css_visual_checks",
    "react_component_checks",
]);

/*
|--------------------------------------------------------------------------
| Resource Limits
|--------------------------------------------------------------------------
*/

const resourceLimitsSchema = z.object({
    timeoutMs: z.number().int().positive(),

    memoryMb: z.number().int().positive(),

    maxOutputBytes: z.number().int().positive(),
}).strict();

/*
|--------------------------------------------------------------------------
| Completion Criteria
|--------------------------------------------------------------------------
*/

const completionCriteriaSchema = z.object({
    mode: z.literal("all_required_tests_pass"),
}).strict();

/*
|--------------------------------------------------------------------------
| Challenge Schema
|--------------------------------------------------------------------------
*/

export const challengeSchema = z.object({
    id: contentIdSchema,

    order: z
        .number()
        .int()
        .positive("Challenge order must be a positive integer."),

    title: z
        .string()
        .trim()
        .min(1, "Challenge title cannot be empty."),

    instructions: z
        .string()
        .trim()
        .min(1, "Challenge instructions cannot be empty."),

    worldId: contentIdSchema.optional(),

    moduleId: contentIdSchema.optional(),

    lessonId: contentIdSchema.optional(),

    language: challengeLanguageSchema,

    runtime: z
        .string()
        .trim()
        .min(1, "Runtime cannot be empty."),

    difficulty: difficultySchema,

    starterCode: z.string().optional(),

    expectedBehaviour: z
        .string()
        .trim()
        .min(1, "Expected behaviour cannot be empty."),

    evaluationMode: evaluationModeSchema,

    testSuiteRef: contentIdSchema,

    resourceLimits: resourceLimitsSchema,

    completionCriteria: completionCriteriaSchema,

    contentVersion: contentVersionSchema,

    status: challengeStatusSchema,
}).strict();

/*
|--------------------------------------------------------------------------
| Inferred Type
|--------------------------------------------------------------------------
*/

export type Challenge = z.infer<typeof challengeSchema>;