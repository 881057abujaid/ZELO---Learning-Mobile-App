import { describe, expect, it } from "vitest";
import { mkdtemp, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { resolve } from "node:path";

import {
    loadWorldsFromDirectory,
    WorldContentError,
} from "../../src/modules/curriculum/content/world.loader";

describe("loadWorldsFromDirectory", () => {
    it("loads valid world definitions", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-worlds-"),
        );

        try {
            await writeFile(
                resolve(directory, "frontend.json"),
                JSON.stringify({
                    id: "world-frontend-foundations",
                    slug: "frontend-foundations",
                    title: "Frontend Foundations",
                    description: "Learn frontend fundamentals.",
                    order: 1,
                    imageRef: "worlds/frontend-foundations",
                    status: "published",
                    prerequisiteWorldIds: [],
                }),
            );

            const worlds = await loadWorldsFromDirectory(directory);

            expect(worlds).toHaveLength(1);
            expect(worlds[0].id).toBe(
                "world-frontend-foundations",
            );
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("loads multiple worlds in order", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-worlds-"),
        );

        try {
            const worldTwo = {
                id: "world-css",
                slug: "css",
                title: "CSS",
                description: "Learn CSS.",
                order: 2,
                imageRef: "worlds/css",
                status: "draft",
                prerequisiteWorldIds: [],
            };

            const worldOne = {
                id: "world-html",
                slug: "html",
                title: "HTML",
                description: "Learn HTML.",
                order: 1,
                imageRef: "worlds/html",
                status: "published",
                prerequisiteWorldIds: [],
            };

            await writeFile(
                resolve(directory, "world-two.json"),
                JSON.stringify(worldTwo),
            );

            await writeFile(
                resolve(directory, "world-one.json"),
                JSON.stringify(worldOne),
            );

            const worlds = await loadWorldsFromDirectory(directory);

            expect(worlds.map((world) => world.order)).toEqual([
                1,
                2,
            ]);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("ignores non-JSON files", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-worlds-"),
        );

        try {
            await writeFile(
                resolve(directory, "README.md"),
                "This file should be ignored.",
            );

            const worlds = await loadWorldsFromDirectory(directory);

            expect(worlds).toEqual([]);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws WorldContentError for invalid JSON", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-worlds-"),
        );

        try {
            await writeFile(
                resolve(directory, "invalid.json"),
                "{ invalid json }",
            );

            await expect(
                loadWorldsFromDirectory(directory),
            ).rejects.toBeInstanceOf(WorldContentError);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws WorldContentError for schema-invalid content", async () => {
        const directory = await mkdtemp(
            resolve(tmpdir(), "zelo-worlds-"),
        );

        try {
            await writeFile(
                resolve(directory, "invalid-world.json"),
                JSON.stringify({
                    id: "world-invalid",
                    slug: "INVALID SLUG",
                    title: "Invalid World",
                    description: "Invalid world.",
                    order: 1,
                    imageRef: "worlds/invalid",
                    status: "published",
                    prerequisiteWorldIds: [],
                }),
            );

            await expect(
                loadWorldsFromDirectory(directory),
            ).rejects.toBeInstanceOf(WorldContentError);
        } finally {
            await rm(directory, { recursive: true, force: true });
        }
    });

    it("throws WorldContentError when the directory does not exist", async () => {
        const directory = resolve(
            tmpdir(),
            "zelo-non-existent-worlds-directory",
        );

        await expect(
            loadWorldsFromDirectory(directory),
        ).rejects.toBeInstanceOf(WorldContentError);
    });
});