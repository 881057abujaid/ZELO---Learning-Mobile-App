import { loadWorldsFromDirectory } from "./content/world.loader.js";

export type WorldAvailability = "available" | "locked";

export interface WorldListItem {
    id: string;
    slug: string;
    title: string;
    description: string;
    order: number;
    imageRef?: string;
    status: WorldAvailability;
    progressPercent: number;
}

export async function getPublishedWorlds(): Promise<WorldListItem[]> {
    const worlds = await loadWorldsFromDirectory();

    const publishedWorlds = worlds.filter(
        (world) => world.status === "published",
    );

    return publishedWorlds.map((world) => ({
        id: world.id,
        slug: world.slug,
        title: world.title,
        description: world.description,
        order: world.order,
        imageRef: world.imageRef,
        status:
            world.prerequisiteWorldIds.length === 0
                ? "available"
                : "locked",
        progressPercent: 0,
    }));
}