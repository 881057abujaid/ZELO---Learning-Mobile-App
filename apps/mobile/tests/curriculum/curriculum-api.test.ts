import {
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import {
    getCurriculumWorlds,
    getWorldDetails,
} from "../../src/features/curriculum/api/curriculum-api";

import { apiRequest } from "../../src/lib/api/api-client";

vi.mock("../../src/lib/api/api-client", () => ({
    apiRequest: vi.fn(),
}));

const mockedApiRequest = vi.mocked(apiRequest);

describe("Curriculum API", () => {
    beforeEach(() => {
        mockedApiRequest.mockReset();
    });

    describe("getCurriculumWorlds", () => {
        it("should request all curriculum worlds", async () => {
            const mockWorlds = [
                {
                    id: "world-frontend-foundations",
                    slug: "frontend-foundations",
                    title: "Frontend Foundations",
                    description: "Learn HTML fundamentals.",
                    order: 1,
                    status: "available",
                    progressPercent: 0,
                },
            ];

            mockedApiRequest.mockResolvedValue(
                mockWorlds as never,
            );

            const result = await getCurriculumWorlds();

            expect(mockedApiRequest).toHaveBeenCalledWith(
                "/curriculum/worlds",
            );

            expect(result).toEqual(mockWorlds);
        });

        it("should propagate API errors", async () => {
            const error = new Error("Network error");

            mockedApiRequest.mockRejectedValue(error);

            await expect(
                getCurriculumWorlds(),
            ).rejects.toThrow("Network error");
        });
    });

    describe("getWorldDetails", () => {
        it("should request details for the specified world", async () => {
            const mockWorld = {
                id: "world-frontend-foundations",
                slug: "frontend-foundations",
                title: "Frontend Foundations",
                description: "Learn HTML fundamentals.",
                order: 1,
                status: "available",
                progressPercent: 0,
                prerequisiteWorldIds: [],
                modules: [],
            };

            mockedApiRequest.mockResolvedValue(
                mockWorld as never,
            );

            const result = await getWorldDetails(
                "world-frontend-foundations",
            );

            expect(mockedApiRequest).toHaveBeenCalledWith(
                "/curriculum/worlds/world-frontend-foundations",
            );

            expect(result).toEqual(mockWorld);
        });

        it("should encode special characters in world ID", async () => {
            mockedApiRequest.mockResolvedValue({} as never);

            await getWorldDetails("world/a b");

            expect(mockedApiRequest).toHaveBeenCalledWith(
                "/curriculum/worlds/world%2Fa%20b",
            );
        });

        it("should reject an empty world ID", async () => {
            await expect(
                getWorldDetails(""),
            ).rejects.toThrow(
                "A valid world ID is required.",
            );

            expect(mockedApiRequest).not.toHaveBeenCalled();
        });

        it("should reject a whitespace-only world ID", async () => {
            await expect(
                getWorldDetails("   "),
            ).rejects.toThrow(
                "A valid world ID is required.",
            );

            expect(mockedApiRequest).not.toHaveBeenCalled();
        });

        it("should propagate API errors", async () => {
            const error = new Error("World not found");

            mockedApiRequest.mockRejectedValue(error);

            await expect(
                getWorldDetails("unknown-world"),
            ).rejects.toThrow("World not found");
        });
    });
});