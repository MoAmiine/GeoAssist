import express from "express"
import { getStatsSecteurs } from "../controllers/statistique.controller.js"
import { authMiddleware } from "../middlewares/auth.middleware.js"
import { authorize } from "../middlewares/role.middleware.js"

const router = express.Router()

router.get("/secteurs", authMiddleware, authorize("client"), getStatsSecteurs)

export default router