import { Router } from "express";
import InventarioController from "../controllers/InventarioController.js";
import { protect, restrictTo } from "../utils/authMiddleware.js";

const router = Router();

router.use(protect);

router.get("/", restrictTo("ADMINISTRADOR", "EMPLEADO"), InventarioController.getStockActual);
router.get("/movimientos", restrictTo("ADMINISTRADOR", "EMPLEADO"), InventarioController.getMovimientos);
router.post("/ajuste", restrictTo("ADMINISTRADOR"), InventarioController.registrarAjuste);

export default router;
