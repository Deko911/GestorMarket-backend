import z from "zod";
import bcrypt from "bcryptjs";
import UsuarioModel from "../models/UsuarioModel.js";
import { ApiError } from "../utils/errorHandler.js";

const usuarioSchema = z.object({
    nombre: z.string().min(2, "El nombre debe tener al menos 2 caracteres"),
    correo: z.string().email("Debe ser un correo electrónico válido"),
    contrasena: z.string().min(6, "La contraseña debe tener al menos 6 caracteres"),
    rol: z.enum(["ADMINISTRADOR", "EMPLEADO"], {
        errorMap: () => ({ message: "El rol debe ser ADMINISTRADOR o EMPLEADO" })
    })
});

const usuarioUpdateSchema = z.object({
    nombre: z.string().min(2).optional(),
    correo: z.string().email().optional(),
    contrasena: z.string().min(6).optional(),
    rol: z.enum(["ADMINISTRADOR", "EMPLEADO"]).optional()
});

const UsuarioController = {
    async create(req, res, next) {
        try {
            const parsedData = usuarioSchema.parse(req.body);

            // Verificar si el correo ya existe
            const existingUser = await UsuarioModel.getByEmail(parsedData.correo);
            if (existingUser) {
                throw new ApiError(400, "El correo electrónico ya está registrado.");
            }

            // Cifrar contraseña
            parsedData.contrasena = await bcrypt.hash(parsedData.contrasena, 10);

            const newUser = await UsuarioModel.create(parsedData);
            res.status(201).json({
                status: "success",
                message: "Usuario registrado con éxito",
                data: newUser
            });
        } catch (error) {
            next(error);
        }
    },

    async getAll(req, res, next) {
        try {
            const users = await UsuarioModel.getAll();
            res.status(200).json({
                status: "success",
                data: users
            });
        } catch (error) {
            next(error);
        }
    },

    async getById(req, res, next) {
        try {
            const user = await UsuarioModel.getById(req.params.id);
            if (!user) {
                throw new ApiError(404, "Usuario no encontrado.");
            }
            res.status(200).json({
                status: "success",
                data: user
            });
        } catch (error) {
            next(error);
        }
    },

    async update(req, res, next) {
        try {
            const parsedData = usuarioUpdateSchema.parse(req.body);

            // Si está actualizando el correo, verificar que no esté en uso
            if (parsedData.correo) {
                const existingUser = await UsuarioModel.getByEmail(parsedData.correo);
                if (existingUser && existingUser.id_usuario !== Number(req.params.id)) {
                    throw new ApiError(400, "El correo electrónico ya está registrado por otro usuario.");
                }
            }

            // Si incluye contraseña, cifrarla
            if (parsedData.contrasena) {
                parsedData.contrasena = await bcrypt.hash(parsedData.contrasena, 10);
            }

            const updated = await UsuarioModel.update(req.params.id, parsedData);
            if (!updated) {
                throw new ApiError(404, "Usuario no encontrado o sin cambios.");
            }

            const user = await UsuarioModel.getById(req.params.id);
            res.status(200).json({
                status: "success",
                message: "Usuario actualizado con éxito",
                data: user
            });
        } catch (error) {
            next(error);
        }
    },

    async delete(req, res, next) {
        try {
            const deleted = await UsuarioModel.delete(req.params.id);
            if (!deleted) {
                throw new ApiError(404, "Usuario no encontrado.");
            }
            res.status(200).json({
                status: "success",
                message: "Usuario eliminado con éxito"
            });
        } catch (error) {
            next(error);
        }
    }
};

export default UsuarioController;
