import express from "express";
import { getAll } from "../controllers/secteur.controller.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
const router = express.Router();


router.get('/', authMiddleware, authorize("client"), getAll);

export default router;
