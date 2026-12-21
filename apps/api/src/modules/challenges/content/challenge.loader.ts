import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
    challengeSchema,
    type Challenge,
} from "./challenge.schema.js";

export class ChallengeContentError extends Error {
    constructor(
        message: string,
        public readonly filePath: string,
        public readonly cause?: unknown,
    ) {
        super(message);

        this.name = "ChallengeContentError";
    }
}

const challengesDirectory = resolve(
    process.cwd(),
    "src/modules/challenges/content/definitions",
);

export async function loadChallengesFromDirectory(
    directoryPath: string = challengesDirectory,
): Promise<Challenge[]> {
    let fileNames: string[];

    try {
        fileNames = await readdir(directoryPath);
    } catch (error) {
        throw new ChallengeContentError(
            `Unable to read challenges directory: ${directoryPath}`,
            directoryPath,
            error,
        );
    }

    const jsonFiles = fileNames.filter(
        (fileName) => fileName.endsWith(".json"),
    );

    const challenges: Challenge[] = [];
    const challengeIds = new Set<string>();

    for (const fileName of jsonFiles) {
        const filePath = resolve(directoryPath, fileName);

        let fileContent: string;

        try {
            fileContent = await readFile(filePath, "utf-8");
        } catch (error) {
            throw new ChallengeContentError(
                `Unable to read challenge file: ${filePath}`,
                filePath,
                error,
            );
        }

        let parsedContent: unknown;

        try {
            parsedContent = JSON.parse(fileContent);
        } catch (error) {
            throw new ChallengeContentError(
                `Invalid JSON in challenge file: ${filePath}`,
                filePath,
                error,
            );
        }

        const result = challengeSchema.safeParse(parsedContent);

        if (!result.success) {
            throw new ChallengeContentError(
                `Challenge validation failed for file: ${filePath}\n${result.error.message}`,
                filePath,
                result.error,
            );
        }

        if (challengeIds.has(result.data.id)) {
            throw new ChallengeContentError(
                `Duplicate challenge ID "${result.data.id}" found in file: ${filePath}`,
                filePath,
            );
        }

        challengeIds.add(result.data.id);
        challenges.push(result.data);
    }

    return challenges.sort((a, b) => a.order - b.order);
}