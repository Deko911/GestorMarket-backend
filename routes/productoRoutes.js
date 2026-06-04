import { Router } from "express";
import ProductoController from "../controllers/ProductoController.js";
import { protect, restrictTo } from "../utils/authMiddleware.js";

const router = Router();

// Todos los endpoints de productos requieren autenticación
router.use(protect);

router.route("/")
    .get(restrictTo("ADMINISTRADOR", "EMPLEADO"), ProductoController.getAll)
    .post(restrictTo("ADMINISTRADOR"), ProductoController.create);

router.route("/:id")
    .get(restrictTo("ADMINISTRADOR", "EMPLEADO"), ProductoController.getById)
    .put(restrictTo("ADMINISTRADOR"), ProductoController.update)
    .delete(restrictTo("ADMINISTRADOR"), ProductoController.delete);

export default router;
