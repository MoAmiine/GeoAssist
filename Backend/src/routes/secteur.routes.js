import express from "express";
import { getAll } from "../controllers/secteur.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorize } from "../middlewares/role.middleware";
const router = express.Router();


router.get('/', authMiddleware, authorize("client"), getAll);
