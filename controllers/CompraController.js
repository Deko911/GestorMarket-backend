import z from "zod";
import CompraModel from "../models/CompraModel.js";
import { ApiError } from "../utils/errorHandler.js";

const itemCompraSchema = z.object({
    id_producto: z.number().int(),
    cantidad: z.number().int().positive("La cantidad debe ser mayor a 0"),
    costo_unitario: z.number().positive("El costo unitario debe ser mayor a 0")
});

const compraSchema = z.object({
    id_proveedor: z.number().int(),
    productos: z.array(itemCompraSchema).min(1, "Debe incluir al menos un producto en la compra")
});

const CompraController = {
    async create(req, res, next) {
        try {
            const { id_proveedor, productos } = compraSchema.parse(req.body);
            const id_usuario = req.user.id_usuario;

            const newCompra = await CompraModel.create({
                id_proveedor,
                id_usuario,
                productos
            });

            res.status(201).json({
                status: "success",
                message: "Compra registrada con éxito y stock actualizado",
                data: newCompra
            });
        } catch (error) {
            next(error);
        }
    },

    async getAll(req, res, next) {
        try {
            const { fecha_inicio, fecha_fin } = req.query;
            const compras = await CompraModel.getAll({ fecha_inicio, fecha_fin });
            res.status(200).json({
                status: "success",
                data: compras
            });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const compra = await CompraModel.getById(req.params.id);
            if (!compra) {
                throw new ApiError(404, "Compra no encontrada.");
            }
            res.status(200).json({
                status: "success",
                data: compra
            });
        } catch (error) {
            next(error);
        }
    }
};

export default CompraController;
