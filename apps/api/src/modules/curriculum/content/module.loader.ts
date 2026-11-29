import { readdir, readFile } from "node:fs/promises";
import { resolve } from "node:path";

import {
    moduleSchema,
    type CurriculumModule,
} from "./module.schema.js";

export class ModuleContentError extends Error {
    constructor(
        message: string,
        public readonly filePath: string,
        public readonly cause?: unknown,
    ) {
        super(message);

        this.name = "ModuleContentError";
    }
}

const modulesDirectory = resolve(
    process.cwd(),
    "src/modules/curriculum/content/definitions/modules",
);

export async function loadModulesFromDirectory(
    directoryPath: string = modulesDirectory,
): Promise<CurriculumModule[]> {
    let fileNames: string[];

    // 1. Read directory
    try {
        fileNames = await readdir(directoryPath);
    } catch (error) {
        throw new ModuleContentError(
            `Unable to read modules directory: ${directoryPath}`,
            directoryPath,
            error,
        );
    }

    // 2. Find JSON files
    const jsonFiles = fileNames.filter(
        (fileName) => fileName.endsWith(".json"),
    );

    const modules: CurriculumModule[] = [];

    // 3. Read and validate files
    for (const fileName of jsonFiles) {
        const filePath = resolve(directoryPath, fileName);

        let fileContent: string;

        try {
            fileContent = await readFile(filePath, "utf-8");
        } catch (error) {
            throw new ModuleContentError(
                `Unable to read module file: ${filePath}`,
                filePath,
                error,
            );
        }

        let parsedContent: unknown;

        try {
            parsedContent = JSON.parse(fileContent);
        } catch (error) {
            throw new ModuleContentError(
                `Invalid JSON in module file: ${filePath}`,
                filePath,
                error,
            );
        }

        const result = moduleSchema.safeParse(parsedContent);

        if (!result.success) {
            throw new ModuleContentError(
                `Module validation failed for file: ${filePath}\n${result.error.message}`,
                filePath,
                result.error,
            );
        }

        modules.push(result.data);
    }

    // 4. Sort by module order
    return modules.sort(
        (a, b) => a.order - b.order,
    );
}