import bcrypt from "bcryptjs";
import UsuarioModel from "../models/UsuarioModel.js";
import { generateToken } from "../utils/jwt.js";
import { ApiError } from "../utils/errorHandler.js";

const AuthController = {
    async login(req, res, next) {
        try {
            const { correo, contrasena } = req.body;

            if (!correo || !contrasena) {
                throw new ApiError(400, "Por favor proporcione correo y contraseña.");
            }

            const user = await UsuarioModel.getByEmail(correo);
            if (!user) {
                throw new ApiError(401, "Credenciales incorrectas.");
            }

            const isPasswordCorrect = await bcrypt.compare(contrasena, user.contrasena);
            if (!isPasswordCorrect) {
                throw new ApiError(401, "Credenciales incorrectas.");
            }

            const token = generateToken({
                id_usuario: user.id_usuario,
                nombre: user.nombre,
                correo: user.correo,
                rol: user.rol
            });

            res.status(200).json({
                status: "success",
                message: "Inicio de sesión exitoso",
                token,
                user: {
                    id_usuario: user.id_usuario,
                    nombre: user.nombre,
                    correo: user.correo,
                    rol: user.rol
                }
            });
        } catch (error) {
            next(error);
        }
    },

    async getProfile(req, res, next) {
        try {
            const user = await UsuarioModel.getById(req.user.id_usuario);
            if (!user) {
                throw new ApiError(404, "Usuario no encontrado.");
            }

            res.status(200).json({
                status: "success",
                user
            });
        } catch (error) {
            next(error);
        }
    },

    async logout(req, res, next) {
        res.status(200).json({
            status: "success",
            message: "Cierre de sesión exitoso. Por favor elimine el token en el cliente."
        });
    }
};

export default AuthController;
