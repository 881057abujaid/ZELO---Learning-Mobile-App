import { AppError } from "../../../common/errors/app-error.js";

import {
    getChallengeSubmissionStatus,
} from "./challenge-submission.repository.js";

export async function getChallengeSubmissionStatusForUser(
    submissionId: string,
    userId: string,
) {
    const submission = await getChallengeSubmissionStatus({
        submissionId,
        userId,
    });

    if (!submission) {
        throw new AppError(
            404,
            "SUBMISSION_NOT_FOUND",
            "The requested submission was not found.",
        );
    }

    return submission;
}