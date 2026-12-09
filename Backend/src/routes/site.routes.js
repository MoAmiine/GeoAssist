import express from "express";
import { getMySites, create, update } from "../controllers/site.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authMiddleware, authorize("client"));

router.get("/", getMySites);
router.post("/", create);
router.patch("/:id", update);

export default router;