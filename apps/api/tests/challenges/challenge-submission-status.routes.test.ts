import {
    afterEach,
    beforeEach,
    describe,
    expect,
    it,
    vi,
} from "vitest";

import request from "supertest";
import { SignJWT } from "jose";

import {
    ACCESS_TOKEN_AUDIENCE,
    ACCESS_TOKEN_ISSUER,
} from "../../src/modules/auth/access-token.service.js";

const {
    getChallengeSubmissionStatusForUserMock,
} = vi.hoisted(() => ({
    getChallengeSubmissionStatusForUserMock: vi.fn(),
}));

vi.mock(
    "../../src/modules/challenges/submissions/challenge-submission-status.service.js",
    () => ({
        getChallengeSubmissionStatusForUser:
            getChallengeSubmissionStatusForUserMock,
    }),
);

const TEST_SECRET = "test-secret-for-access-token-tests-32";

const TEST_USER_ID =
    "11111111-1111-4111-8111-111111111111";

const SUBMISSION_ID =
    "22222222-2222-4222-8222-222222222222";

async function createTestApp() {
    vi.resetModules();

    const { default: app } = await import("../../src/app.js");

    return app;
}

async function createAccessToken(
    userId = TEST_USER_ID,
): Promise<string> {
    return new SignJWT({})
        .setProtectedHeader({
            alg: "HS256",
            typ: "JWT",
        })
        .setSubject(userId)
        .setIssuer(ACCESS_TOKEN_ISSUER)
        .setAudience(ACCESS_TOKEN_AUDIENCE)
        .setIssuedAt()
        .setExpirationTime("5m")
        .sign(new TextEncoder().encode(TEST_SECRET));
}

const mockSubmission = {
    id: SUBMISSION_ID,
    challengeId: "html-first-heading",
    contentVersion: "1.0.0",
    status: "RUNNING",
    failureReason: null,
    createdAt: new Date("2026-12-23T10:00:00.000Z"),
    startedAt: new Date("2026-12-23T10:01:00.000Z"),
    completedAt: null,
};

describe(
    "GET /api/v1/challenges/submissions/:submissionId",
    () => {
        beforeEach(() => {
            vi.clearAllMocks();

            process.env.ACCESS_TOKEN_SECRET = TEST_SECRET;

            getChallengeSubmissionStatusForUserMock.mockResolvedValue(
                mockSubmission,
            );
        });

        afterEach(() => {
            vi.clearAllMocks();
        });

        it("returns submission status for the authenticated owner", async () => {
            const app = await createTestApp();

            const accessToken = await createAccessToken();

            const response = await request(app)
                .get(
                    `/api/v1/challenges/submissions/${SUBMISSION_ID}`,
                )
                .set(
                    "Authorization",
                    `Bearer ${accessToken}`,
                )
                .expect(200);

            expect(response.body).toEqual({
                success: true,
                data: {
                    id: SUBMISSION_ID,
                    challengeId: "html-first-heading",
                    contentVersion: "1.0.0",
                    status: "RUNNING",
                    failureReason: null,
                    createdAt: "2026-12-23T10:00:00.000Z",
                    startedAt: "2026-12-23T10:01:00.000Z",
                    completedAt: null,
                },
            });

            expect(
                getChallengeSubmissionStatusForUserMock,
            ).toHaveBeenCalledWith(
                SUBMISSION_ID,
                TEST_USER_ID,
            );
        });

        it("rejects requests without an access token", async () => {
            const app = await createTestApp();

            const response = await request(app)
                .get(
                    `/api/v1/challenges/submissions/${SUBMISSION_ID}`,
                )
                .expect(401);

            expect(response.body.success).toBe(false);

            expect(response.body.error.code).toBe(
                "UNAUTHENTICATED",
            );

            expect(
                getChallengeSubmissionStatusForUserMock,
            ).not.toHaveBeenCalled();
        });

        it("returns 404 when the submission does not exist or belongs to another user", async () => {
            const app = await createTestApp();

            const { AppError } = await import(
                "../../src/common/errors/app-error.js"
            );

            getChallengeSubmissionStatusForUserMock.mockRejectedValue(
                new AppError(
                    404,
                    "SUBMISSION_NOT_FOUND",
                    "The requested submission was not found.",
                ),
            );

            const accessToken = await createAccessToken();

            const response = await request(app)
                .get(
                    `/api/v1/challenges/submissions/${SUBMISSION_ID}`,
                )
                .set(
                    "Authorization",
                    `Bearer ${accessToken}`,
                )
                .expect(404);

            expect(response.body).toEqual({
                success: false,
                error: {
                    code: "SUBMISSION_NOT_FOUND",
                    message: "The requested submission was not found.",
                },
            });
        });

        it("uses the authenticated user ID instead of a client-supplied user ID", async () => {
            const app = await createTestApp();

            const accessToken = await createAccessToken();

            await request(app)
                .get(
                    `/api/v1/challenges/submissions/${SUBMISSION_ID}?userId=22222222-2222-4222-8222-222222222222`,
                )
                .set(
                    "Authorization",
                    `Bearer ${accessToken}`,
                )
                .expect(200);

            expect(
                getChallengeSubmissionStatusForUserMock,
            ).toHaveBeenCalledWith(
                SUBMISSION_ID,
                TEST_USER_ID,
            );
        });

        it("does not expose internal errors", async () => {
            getChallengeSubmissionStatusForUserMock.mockRejectedValue(
                new Error("Internal database details"),
            );

            const app = await createTestApp();

            const accessToken = await createAccessToken();

            const response = await request(app)
                .get(
                    `/api/v1/challenges/submissions/${SUBMISSION_ID}`,
                )
                .set(
                    "Authorization",
                    `Bearer ${accessToken}`,
                )
                .expect(500);

            expect(response.body.error.code).toBe(
                "INTERNAL_SERVER_ERROR",
            );

            expect(
                JSON.stringify(response.body),
            ).not.toContain("Internal database details");
        });
    },
);
