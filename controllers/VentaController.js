import z from "zod";
import VentaModel from "../models/VentaModel.js";
import { ApiError } from "../utils/errorHandler.js";

const itemVentaSchema = z.object({
    id_producto: z.number().int(),
    cantidad: z.number().int().positive("La cantidad debe ser mayor a 0"),
    precio_unitario: z.number().positive("El precio unitario debe ser mayor a 0").optional()
});

const ventaSchema = z.object({
    metodo_pago: z.enum(["EFECTIVO", "TARJETA_DEBITO", "TARJETA_CREDITO", "NEQUI", "DAVIPLATA", "TRANSFERENCIA"], {
        errorMap: () => ({ message: "Método de pago no válido. Opciones: EFECTIVO, TARJETA_DEBITO, TARJETA_CREDITO, NEQUI, DAVIPLATA, TRANSFERENCIA" })
    }),
    productos: z.array(itemVentaSchema).min(1, "Debe incluir al menos un producto en la venta")
});

const VentaController = {
    async create(req, res, next) {
        try {
            const { metodo_pago, productos } = ventaSchema.parse(req.body);
            const id_usuario = req.user.id_usuario;

            const newVenta = await VentaModel.create({
                id_usuario,
                metodo_pago,
                productos
            });

            res.status(201).json({
                status: "success",
                message: "Venta registrada con éxito y stock descontado",
                data: newVenta
            });
        } catch (error) {
            next(error);
        }
    },

    async getAll(req, res, next) {
        try {
            const { fecha_inicio, fecha_fin, id_usuario } = req.query;
            const ventas = await VentaModel.getAll({ fecha_inicio, fecha_fin, id_usuario });
            res.status(200).json({
                status: "success",
                data: ventas
            });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const venta = await VentaModel.getById(req.params.id);
            if (!venta) {
                throw new ApiError(404, "Venta no encontrada.");
            }
            res.status(200).json({
                status: "success",
                data: venta
            });
        } catch (error) {
            next(error);
        }
    }
};

export default VentaController;
