import { Router } from "express";
import ReporteController from "../controllers/ReporteController.js";
import { protect, restrictTo } from "../utils/authMiddleware.js";

const router = Router();

router.use(protect, restrictTo("ADMINISTRADOR"));

router.get("/ventas", ReporteController.getVentas);
router.get("/compras", ReporteController.getCompras);
router.get("/inventario", ReporteController.getInventario);
router.get("/productos", ReporteController.getProductos);
router.get("/usuarios", ReporteController.getUsuarios);

export default router;
