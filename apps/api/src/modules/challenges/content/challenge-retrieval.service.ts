import { AppError } from "../../../common/errors/app-error.js";

import {
    loadChallengesFromDirectory,
} from "./challenge.loader.js";

interface GetPublishedChallengeInput {
    challengeId: string;
}

export async function getPublishedChallenge(
    input: GetPublishedChallengeInput,
) {
    const challengeId = input.challengeId.trim();

    if (!challengeId) {
        throw new AppError(
            400,
            "INVALID_CHALLENGE_ID",
            "Challenge ID cannot be empty.",
        );
    }

    const challenges = await loadChallengesFromDirectory();

    const challenge = challenges.find(
        (item) =>
            item.id === challengeId &&
            item.status === "published",
    );

    if (!challenge) {
        throw new AppError(
            404,
            "CHALLENGE_NOT_FOUND",
            "The requested challenge was not found.",
        );
    }

    // Explicit allowlist: never expose internal evaluation data.
    return {
        id: challenge.id,
        title: challenge.title,
        instructions: challenge.instructions,
        language: challenge.language,
        difficulty: challenge.difficulty,
        starterCode: challenge.starterCode ?? null,
        contentVersion: challenge.contentVersion,
    };
}
