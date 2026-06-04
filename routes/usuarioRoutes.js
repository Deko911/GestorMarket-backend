import { Router } from "express";
import UsuarioController from "../controllers/UsuarioController.js";
import { protect, restrictTo } from "../utils/authMiddleware.js";

const router = Router();

// Todas las rutas de usuarios requieren estar autenticado y tener rol ADMINISTRADOR
router.use(protect, restrictTo("ADMINISTRADOR"));

router.route("/")
    .get(UsuarioController.getAll)
    .post(UsuarioController.create);

router.route("/:id")
    .get(UsuarioController.getById)
    .put(UsuarioController.update)
    .delete(UsuarioController.delete);

export default router;
