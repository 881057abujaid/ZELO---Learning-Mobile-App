import { describe, expect, it } from "vitest";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import {
    loadModulesFromDirectory,
    ModuleContentError,
} from "../../src/modules/curriculum/content/module.loader.js";

describe("Module Loader", () => {
    it("loads valid module files", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-modules-"),
        );

        try {
            const moduleData = {
                id: "module-test",
                worldId: "world-test",
                title: "Test Module",
                description: "A test module",
                order: 1,
                status: "published",
            };

            await writeFile(
                join(directory, "module-test.json"),
                JSON.stringify(moduleData),
            );

            const modules = await loadModulesFromDirectory(directory);

            expect(modules).toHaveLength(1);
            expect(modules[0]).toEqual(moduleData);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("sorts modules by order", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-modules-"),
        );

        try {
            const moduleOne = {
                id: "module-one",
                worldId: "world-test",
                title: "Module One",
                description: "First module",
                order: 1,
                status: "published",
            };

            const moduleTwo = {
                id: "module-two",
                worldId: "world-test",
                title: "Module Two",
                description: "Second module",
                order: 2,
                status: "published",
            };

            await writeFile(
                join(directory, "module-two.json"),
                JSON.stringify(moduleTwo),
            );

            await writeFile(
                join(directory, "module-one.json"),
                JSON.stringify(moduleOne),
            );

            const modules = await loadModulesFromDirectory(directory);

            expect(modules.map((module) => module.id)).toEqual([
                "module-one",
                "module-two",
            ]);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("ignores non-JSON files", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-modules-"),
        );

        try {
            const moduleData = {
                id: "module-test",
                worldId: "world-test",
                title: "Test Module",
                description: "A test module",
                order: 1,
                status: "published",
            };

            await writeFile(
                join(directory, "module-test.json"),
                JSON.stringify(moduleData),
            );

            await writeFile(
                join(directory, "notes.txt"),
                "This file should be ignored",
            );

            const modules = await loadModulesFromDirectory(directory);

            expect(modules).toHaveLength(1);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws ModuleContentError for invalid JSON", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-modules-"),
        );

        try {
            await writeFile(
                join(directory, "invalid.json"),
                "{ invalid json }",
            );

            await expect(
                loadModulesFromDirectory(directory),
            ).rejects.toBeInstanceOf(ModuleContentError);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws ModuleContentError for invalid module schema", async () => {
        const directory = await mkdtemp(
            join(tmpdir(), "zelo-modules-"),
        );

        try {
            const invalidModule = {
                id: "module-test",
                worldId: "world-test",
                title: "Test Module",
                description: "A test module",
                order: -1,
                status: "invalid-status",
            };

            await writeFile(
                join(directory, "invalid-module.json"),
                JSON.stringify(invalidModule),
            );

            await expect(
                loadModulesFromDirectory(directory),
            ).rejects.toBeInstanceOf(ModuleContentError);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws ModuleContentError when directory does not exist", async () => {
        await expect(
            loadModulesFromDirectory(
                join(tmpdir(), "zelo-non-existent-modules"),
            ),
        ).rejects.toBeInstanceOf(ModuleContentError);
    });
});