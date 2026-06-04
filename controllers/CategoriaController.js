import z from "zod";
import CategoriaModel from "../models/CategoriaModel.js";
import { ApiError } from "../utils/errorHandler.js";

const categoriaSchema = z.object({
    nombre: z.string().min(2, "El nombre de la categoría es obligatorio y debe tener al menos 2 caracteres"),
    descripcion: z.string().optional()
});

const CategoriaController = {
    async create(req, res, next) {
        try {
            const parsedData = categoriaSchema.parse(req.body);
            const newCategoria = await CategoriaModel.create(parsedData);
            res.status(201).json({
                status: "success",
                message: "Categoría creada con éxito",
                data: newCategoria
            });
        } catch (error) {
            next(error);
        }
    },

    async getAll(req, res, next) {
        try {
            const { search } = req.query;
            const categorias = await CategoriaModel.getAll(search);
            res.status(200).json({
                status: "success",
                data: categorias
            });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const categoria = await CategoriaModel.getById(req.params.id);
            if (!categoria) {
                throw new ApiError(404, "Categoría no encontrada.");
            }
            res.status(200).json({
                status: "success",
                data: categoria
            });
        } catch (error) {
            next(error);
        }
    },

    async update(req, res, next) {
        try {
            const parsedData = categoriaSchema.partial().parse(req.body);
            const updated = await CategoriaModel.update(req.params.id, parsedData);
            if (!updated) {
                throw new ApiError(404, "Categoría no encontrada o sin cambios.");
            }
            const categoria = await CategoriaModel.getById(req.params.id);
            res.status(200).json({
                status: "success",
                message: "Categoría actualizada con éxito",
                data: categoria
            });
        } catch (error) {
            next(error);
        }
    },

    async delete(req, res, next) {
        try {
            const deleted = await CategoriaModel.delete(req.params.id);
            if (!deleted) {
                throw new ApiError(404, "Categoría no encontrada.");
            }
            res.status(200).json({
                status: "success",
                message: "Categoría eliminada con éxito"
            });
        } catch (error) {
            next(error);
        }
    }
};

export default CategoriaController;
