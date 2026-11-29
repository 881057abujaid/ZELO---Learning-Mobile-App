import { Router } from "express";
import { getWorldsController } from "./worlds.controller.js";

const worldRouter = Router();

worldRouter.get("/", getWorldsController);

export default worldRouter;