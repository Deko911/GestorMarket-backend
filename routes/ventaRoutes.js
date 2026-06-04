import { Router } from "express";
import VentaController from "../controllers/VentaController.js";
import { protect, restrictTo } from "../utils/authMiddleware.js";

const router = Router();

router.use(protect, restrictTo("ADMINISTRADOR", "EMPLEADO"));

router.route("/")
    .get(VentaController.getAll)
    .post(VentaController.create);

router.route("/:id")
    .get(VentaController.getById);

export default router;
