import { Router } from "express";

import {
    getWorldsController,
    getWorldDetailsController,
} from "./worlds.controller.js";

const worldRouter = Router();

worldRouter.get("/", getWorldsController);

worldRouter.get("/:worldId", getWorldDetailsController);

export default worldRouter;