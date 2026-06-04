import jwt from "jsonwebtoken";
import config from "./config.js";

/**
 * Genera un token JWT para un usuario.
 * @param {object} payload - Payload del token (ej. { id_usuario, rol, correo })
 * @returns {string} Token JWT
 */
export function generateToken(payload) {
    return jwt.sign(payload, config.JWT_SECRET, {
        expiresIn: "24h",
    });
}

/**
 * Verifica un token JWT.
 * @param {string} token - Token a verificar
 * @returns {object} Payload decodificado
 */
export function verifyToken(token) {
    try {
        return jwt.verify(token, config.JWT_SECRET);
    } catch (error) {
        return null;
    }
}
