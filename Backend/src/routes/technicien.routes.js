import express from "express";
import { updatePosition, updateDisponibilite } from "../controllers/technicien.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authMiddleware, authorize("technicien"));

router.patch("/me/position", updatePosition);
router.patch("/me/disponibilite", updateDisponibilite);

export default router;