import express from "express"
import * as interventionController from "../controllers/intervention.controller.js"
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", getAll);
router.post("/", authorize("client"), create);
router.get("/:id", getById);
router.post("/:id/notes", addNote);

export default router;