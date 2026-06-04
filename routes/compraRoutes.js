import { Router } from "express";
import CompraController from "../controllers/CompraController.js";
import { protect, restrictTo } from "../utils/authMiddleware.js";

const router = Router();

router.use(protect, restrictTo("ADMINISTRADOR"));

router.route("/")
    .get(CompraController.getAll)
    .post(CompraController.create);

router.route("/:id")
    .get(CompraController.getById);

export default router;
