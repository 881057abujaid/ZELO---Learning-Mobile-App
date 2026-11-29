import { describe, expect, it } from "vitest";

import { getPublishedWorlds } from "../../src/modules/curriculum/worlds.service";

describe("getPublishedWorlds", () => {
    it("returns only published worlds", async () => {
        const worlds = await getPublishedWorlds();

        expect(
            worlds.every(
                (world) =>
                    world.status === "available" ||
                    world.status === "locked",
            ),
        ).toBe(true);
    });

    it("marks worlds without prerequisites as available", async () => {
        const worlds = await getPublishedWorlds();

        expect(
            worlds
                .filter((world) => world.order === 1)
                .every((world) => world.status === "available"),
        ).toBe(true);
    });

    it("returns worlds in correct order", async () => {
        const worlds = await getPublishedWorlds();

        const orders = worlds.map((world) => world.order);

        expect(orders).toEqual(
            [...orders].sort((a, b) => a - b),
        );
    });

    it("returns the expected response fields", async () => {
        const worlds = await getPublishedWorlds();

        if (worlds.length === 0) {
            return;
        }

        const world = worlds[0];

        expect(world).toHaveProperty("id");
        expect(world).toHaveProperty("slug");
        expect(world).toHaveProperty("title");
        expect(world).toHaveProperty("description");
        expect(world).toHaveProperty("order");
        expect(world).toHaveProperty("status");
        expect(world).toHaveProperty("progressPercent");
    });

    it("sets progressPercent to zero", async () => {
        const worlds = await getPublishedWorlds();

        expect(
            worlds.every((world) => world.progressPercent === 0),
        ).toBe(true);
    });
});