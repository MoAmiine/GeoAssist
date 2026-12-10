import express from "express"
import * as interventionController from "../controllers/intervention.controller.js"
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = express.Router();

router.use(authMiddleware);

router.get("/", interventionController.getAll);
router.get("/proches", authorize("technicien"), interventionController.getProches);
router.post("/", authorize("client"), interventionController.create);
router.get("/:id", interventionController.getById);
router.patch("/:id/prise-en-charge", authorize("technicien"), interventionController.priseEnCharge);
router.patch("/:id/statut", authorize("technicien"), interventionController.updateStatut);
router.post("/:id/notes", interventionController.addNote);

export default router;