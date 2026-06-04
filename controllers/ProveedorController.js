import z from "zod";
import ProveedorModel from "../models/ProveedorModel.js";
import { ApiError } from "../utils/errorHandler.js";

const proveedorSchema = z.object({
    nombre: z.string().min(2, "El nombre del proveedor es obligatorio"),
    telefono: z.string().optional(),
    correo: z.string().email("Debe ser un correo electrónico válido").optional().or(z.literal("")),
    direccion: z.string().optional()
});

const ProveedorController = {
    async create(req, res, next) {
        try {
            const parsedData = proveedorSchema.parse(req.body);
            const newProveedor = await ProveedorModel.create(parsedData);
            res.status(201).json({
                status: "success",
                message: "Proveedor registrado con éxito",
                data: newProveedor
            });
        } catch (error) {
            next(error);
        }
    },

    async getAll(req, res, next) {
        try {
            const proveedores = await ProveedorModel.getAll();
            res.status(200).json({
                status: "success",
                data: proveedores
            });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const proveedor = await ProveedorModel.getById(req.params.id);
            if (!proveedor) {
                throw new ApiError(404, "Proveedor no encontrado.");
            }
            res.status(200).json({
                status: "success",
                data: proveedor
            });
        } catch (error) {
            next(error);
        }
    },

    async update(req, res, next) {
        try {
            const parsedData = proveedorSchema.partial().parse(req.body);
            const updated = await ProveedorModel.update(req.params.id, parsedData);
            if (!updated) {
                throw new ApiError(404, "Proveedor no encontrado o sin cambios.");
            }
            const proveedor = await ProveedorModel.getById(req.params.id);
            res.status(200).json({
                status: "success",
                message: "Proveedor actualizado con éxito",
                data: proveedor
            });
        } catch (error) {
            next(error);
        }
    },

    async delete(req, res, next) {
        try {
            const deleted = await ProveedorModel.delete(req.params.id);
            if (!deleted) {
                throw new ApiError(404, "Proveedor no encontrado.");
            }
            res.status(200).json({
                status: "success",
                message: "Proveedor eliminado con éxito"
            });
        } catch (error) {
            next(error);
        }
    },

    async getComprasHistory(req, res, next) {
        try {
            const compras = await ProveedorModel.getComprasHistory(req.params.id);
            res.status(200).json({
                status: "success",
                data: compras
            });
        } catch (error) {
            next(error);
        }
    }
};

export default ProveedorController;
