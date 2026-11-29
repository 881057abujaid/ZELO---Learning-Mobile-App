import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
    worldSchema,
    type World,
} from "./world.schema.js";

export class WorldContentError extends Error {
    constructor(
        message: string,
        public readonly filePath: string,
        public readonly cause?: unknown,
    ) {
        super(message);

        this.name = "WorldContentError";
    }
}

const worldsDirectory = resolve(
    process.cwd(),
    "src/modules/curriculum/content/definitions/worlds",
);

export async function loadWorldsFromDirectory(
    directoryPath: string = worldsDirectory,
): Promise<World[]> {
    let fileNames: string[];

    try {
        fileNames = await readdir(directoryPath);
    } catch (error) {
        throw new WorldContentError(
            `Unable to read worlds directory: ${directoryPath}`,
            directoryPath,
            error,
        );
    }

    const jsonFiles = fileNames.filter(
        (fileName) => fileName.endsWith(".json"),
    );

    const worlds: World[] = [];

    for (const fileName of jsonFiles) {
        const filePath = resolve(directoryPath, fileName);

        let fileContent: string;

        try {
            fileContent = await readFile(filePath, "utf-8");
        } catch (error) {
            throw new WorldContentError(
                `Unable to read world file: ${filePath}`,
                filePath,
                error,
            );
        }

        let parsedContent: unknown;

        try {
            parsedContent = JSON.parse(fileContent);
        } catch (error) {
            throw new WorldContentError(
                `Invalid JSON in world file: ${filePath}`,
                filePath,
                error,
            );
        }

        const result = worldSchema.safeParse(parsedContent);

        if (!result.success) {
            throw new WorldContentError(
                `World validation failed for file: ${filePath}\n${result.error.message}`,
                filePath,
                result.error,
            );
        }

        worlds.push(result.data);
    }

    return worlds.sort((a, b) => a.order - b.order);
}