import { Router } from "express";
import authRouter from "../modules/auth/auth.routes.js";
import usersRouter from "../modules/users/users.routes.js";
import worldRouter from "../modules/curriculum/worlds.routes.js";
import lessonRouter from "../modules/curriculum/lesson.routes.js";

const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/users", usersRouter);
apiRouter.use("/curriculum/worlds", worldRouter);
apiRouter.use("/lessons", lessonRouter);

export default apiRouter;
