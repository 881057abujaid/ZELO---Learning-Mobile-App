import { Router } from "express";

import {
    requireAccessToken,
} from "../../middleware/require-access-token.js";

import {
    getChallengeController,
} from "./content/challenge-retrieval.controller.js";

import {
    getChallengeSubmissionStatusController,
} from "./submissions/challenge-submission-status.controller.js";

const challengeRouter = Router();

challengeRouter.get(
    "/submissions/:submissionId",
    requireAccessToken,
    getChallengeSubmissionStatusController,
);

challengeRouter.get(
    "/:challengeId",
    getChallengeController,
);

export default challengeRouter;
