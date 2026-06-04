import express from "express";
import cors from 'cors';
import helmet from "helmet";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import swaggerUi from "swagger-ui-express";

import config from "./utils/config.js";
import { errorHandler } from "./utils/errorHandler.js";

// Importar rutas
import authRoutes from "./routes/authRoutes.js";
import usuarioRoutes from "./routes/usuarioRoutes.js";
import categoriaRoutes from "./routes/categoriaRoutes.js";
import productoRoutes from "./routes/productoRoutes.js";
import proveedorRoutes from "./routes/proveedorRoutes.js";
import inventarioRoutes from "./routes/inventarioRoutes.js";
import compraRoutes from "./routes/compraRoutes.js";
import ventaRoutes from "./routes/ventaRoutes.js";
import reporteRoutes from "./routes/reporteRoutes.js";

const app = express();

app.use(express.json());
app.use(cors());
app.use(helmet());

// Leer JSON de Swagger de manera compatible
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const swaggerDocument = JSON.parse(fs.readFileSync(path.join(__dirname, "./swagger.json"), "utf8"));

// Documentación de Swagger
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocument));

// Registrar endpoints
app.use("/api/auth", authRoutes);
app.use("/api/usuarios", usuarioRoutes);
app.use("/api/categorias", categoriaRoutes);
app.use("/api/productos", productoRoutes);
app.use("/api/proveedores", proveedorRoutes);
app.use("/api/inventario", inventarioRoutes);
app.use("/api/compras", compraRoutes);
app.use("/api/ventas", ventaRoutes);
app.use("/api/reportes", reporteRoutes);

// Ruta base
app.get("/", (req, res) => {
    res.json({
        name: "GESTORMARKET Backend API",
        status: "running",
        docs: "/api-docs"
    });
});

// Middleware de manejo de errores centralizado (Debe ser el último)
app.use(errorHandler);

app.listen(config.PORT, () => {
    console.log(`GestorMarket corriendo en http://localhost:${config.PORT}`);
    console.log(`Documentación de Swagger disponible en http://localhost:${config.PORT}/api-docs`);
});