import { Router } from "express";
import CategoriaController from "../controllers/CategoriaController.js";
import { protect, restrictTo } from "../utils/authMiddleware.js";

const router = Router();

router.use(protect, restrictTo("ADMINISTRADOR"));

router.route("/")
    .get(CategoriaController.getAll)
    .post(CategoriaController.create);

router.route("/:id")
    .get(CategoriaController.getById)
    .put(CategoriaController.update)
    .delete(CategoriaController.delete);

export default router;
