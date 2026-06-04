import z from "zod";
import InventarioModel from "../models/InventarioModel.js";
import ProductoModel from "../models/ProductoModel.js";
import db from "../utils/db.js";
import { ApiError } from "../utils/errorHandler.js";

const ajusteSchema = z.object({
    id_producto: z.number().int("ID del producto debe ser un entero"),
    cantidad: z.number().int("La cantidad de ajuste debe ser un entero"), // positivo o negativo
    observacion: z.string().min(1, "La observación es requerida para un ajuste")
});

const InventarioController = {
    async getStockActual(req, res, next) {
        try {
            const stock = await InventarioModel.getStockActual();
            res.status(200).json({
                status: "success",
                data: stock
            });
        } catch (error) {
            next(error);
        }
    },

    async getMovimientos(req, res, next) {
        try {
            const { tipo_movimiento, fecha_inicio, fecha_fin, id_producto } = req.query;
            const movimientos = await InventarioModel.getMovimientos({
                tipo_movimiento,
                fecha_inicio,
                fecha_fin,
                id_producto
            });
            res.status(200).json({
                status: "success",
                data: movimientos
            });
        } catch (error) {
            next(error);
        }
    },

    async registrarAjuste(req, res, next) {
        const connection = await db.getConnection();
        try {
            const { id_producto, cantidad, observacion } = ajusteSchema.parse(req.body);

            await connection.beginTransaction();

            // 1. Obtener producto y bloquear
            const [prodRows] = await connection.query("SELECT stock, nombre FROM productos WHERE id_producto = ? FOR UPDATE;", [id_producto]);
            if (prodRows.length === 0) {
                throw new ApiError(404, `El producto con ID ${id_producto} no existe.`);
            }

            const producto = prodRows[0];
            const stock_anterior = producto.stock;
            const stock_nuevo = stock_anterior + cantidad;

            if (stock_nuevo < 0) {
                throw new ApiError(400, `El ajuste resulta en stock negativo para "${producto.nombre}". Stock actual: ${stock_anterior}, ajuste: ${cantidad}`);
            }

            // 2. Actualizar stock
            await ProductoModel.updateStock(id_producto, stock_nuevo, connection);

            // 3. Crear movimiento de inventario de tipo AJUSTE
            const movimiento = await InventarioModel.createMovimiento({
                id_producto,
                tipo_movimiento: "AJUSTE",
                cantidad: Math.abs(cantidad), // Guardamos la magnitud y registramos observacion detallada
                stock_anterior,
                stock_nuevo,
                observacion: `${observacion} (Ajuste de stock: ${cantidad > 0 ? '+' : ''}${cantidad})`
            }, connection);

            await connection.commit();

            res.status(200).json({
                status: "success",
                message: "Ajuste de inventario registrado con éxito",
                data: {
                    id_producto,
                    stock_anterior,
                    stock_nuevo,
                    ajuste: cantidad,
                    movimiento
                }
            });
        } catch (error) {
            await connection.rollback();
            next(error);
        } finally {
            connection.release();
        }
    }
};

export default InventarioController;
