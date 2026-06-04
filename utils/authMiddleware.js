import { verifyToken } from "./jwt.js";
import { ApiError } from "./errorHandler.js";

/**
 * Middleware para proteger rutas autenticando el JWT.
 */
export function protect(req, res, next) {
    try {
        let token;
        if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
            token = req.headers.authorization.split(" ")[1];
        }

        if (!token) {
            throw new ApiError(401, "No estás autenticado. Por favor inicia sesión.");
        }

        const decoded = verifyToken(token);
        if (!decoded) {
            throw new ApiError(401, "Token inválido o expirado. Por favor inicia sesión nuevamente.");
        }

        req.user = decoded; // { id_usuario, rol, correo, nombre }
        next();
    } catch (error) {
        next(error);
    }
}

/**
 * Middleware para restringir acceso según los roles del usuario.
 * @param {...string} roles - Roles permitidos (ej: 'ADMINISTRADOR', 'EMPLEADO')
 */
export function restrictTo(...roles) {
    return (req, res, next) => {
        if (!req.user || !roles.includes(req.user.rol)) {
            return next(new ApiError(403, "No tienes permisos para realizar esta acción. Acceso denegado."));
        }
        next();
    };
}
