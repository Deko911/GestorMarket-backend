import { Router } from "express";
import ProveedorController from "../controllers/ProveedorController.js";
import { protect, restrictTo } from "../utils/authMiddleware.js";

const router = Router();

router.use(protect, restrictTo("ADMINISTRADOR"));

router.route("/")
    .get(ProveedorController.getAll)
    .post(ProveedorController.create);

router.route("/:id")
    .get(ProveedorController.getById)
    .put(ProveedorController.update)
    .delete(ProveedorController.delete);

router.get("/:id/compras", ProveedorController.getComprasHistory);

export default router;
