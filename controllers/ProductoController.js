import z from "zod";
import ProductoModel from "../models/ProductoModel.js";
import { ApiError } from "../utils/errorHandler.js";

const productoSchema = z.object({
    nombre: z.string().min(2, "El nombre del producto es obligatorio"),
    descripcion: z.string().optional(),
    codigo_barras: z.string().min(1, "El código de barras es obligatorio"),
    precio_compra: z.number().nonnegative("El precio de compra no puede ser negativo"),
    precio_venta: z.number().nonnegative("El precio de venta no puede ser negativo"),
    stock: z.number().int().nonnegative("El stock no puede ser negativo").default(0),
    stock_minimo: z.number().int().nonnegative("El stock mínimo no puede ser negativo").default(5),
    id_categoria: z.number().int().optional(),
    id_proveedor: z.number().int().optional(),
    estado: z.number().int().min(0).max(1).default(1)
});

const ProductoController = {
    async create(req, res, next) {
        try {
            const parsedData = productoSchema.parse(req.body);

            // Validar código de barras único
            const existingProduct = await ProductoModel.getByBarcode(parsedData.codigo_barras);
            if (existingProduct) {
                throw new ApiError(400, `El código de barras "${parsedData.codigo_barras}" ya está registrado.`);
            }

            const newProduct = await ProductoModel.create(parsedData);
            res.status(201).json({
                status: "success",
                message: "Producto registrado con éxito",
                data: newProduct
            });
        } catch (error) {
            next(error);
        }
    },

    async getAll(req, res, next) {
        try {
            const { search, id_categoria, estado, page = 1, limit = 50 } = req.query;
            const offset = (Number(page) - 1) * Number(limit);

            const productos = await ProductoModel.getAll({
                search,
                id_categoria,
                estado,
                limit: Number(limit),
                offset
            });

            res.status(200).json({
                status: "success",
                page: Number(page),
                limit: Number(limit),
                data: productos
            });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const producto = await ProductoModel.getById(req.params.id);
            if (!producto) {
                throw new ApiError(404, "Producto no encontrado.");
            }
            res.status(200).json({
                status: "success",
                data: producto
            });
        } catch (error) {
            next(error);
        }
    },

    async update(req, res, next) {
        try {
            const parsedData = productoSchema.partial().parse(req.body);

            // Validar código de barras si viene en el update
            if (parsedData.codigo_barras) {
                const existingProduct = await ProductoModel.getByBarcode(parsedData.codigo_barras);
                if (existingProduct && existingProduct.id_producto !== Number(req.params.id)) {
                    throw new ApiError(400, `El código de barras "${parsedData.codigo_barras}" ya está registrado por otro producto.`);
                }
            }

            const updated = await ProductoModel.update(req.params.id, parsedData);
            if (!updated) {
                throw new ApiError(404, "Producto no encontrado o sin cambios.");
            }

            const producto = await ProductoModel.getById(req.params.id);
            res.status(200).json({
                status: "success",
                message: "Producto actualizado con éxito",
                data: producto
            });
        } catch (error) {
            next(error);
        }
    },

    async delete(req, res, next) {
        try {
            const deleted = await ProductoModel.delete(req.params.id);
            if (!deleted) {
                throw new ApiError(404, "Producto no encontrado.");
            }
            res.status(200).json({
                status: "success",
                message: "Producto eliminado con éxito"
            });
        } catch (error) {
            next(error);
        }
    }
};

export default ProductoController;
