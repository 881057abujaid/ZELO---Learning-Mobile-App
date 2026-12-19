import { Router } from "express";

import {
    getLessonDetailsController,
} from "./lesson.controller.js";

const lessonRouter = Router();

lessonRouter.get("/:lessonId", getLessonDetailsController);

export default lessonRouter;