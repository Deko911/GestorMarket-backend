/**
 * Clase personalizada para errores de la API.
 */
export class ApiError extends Error {
    constructor(statusCode, message) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith("4") ? "fail" : "error";
        Error.captureStackTrace(this, this.constructor);
    }
}

/**
 * Middleware centralizado de Express para manejo de errores.
 */
export function errorHandler(err, req, res, next) {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || "error";

    // Manejo de errores de validación de Zod
    if (err.name === "ZodError" || err.issues) {
        return res.status(400).json({
            status: "fail",
            message: "Datos de entrada inválidos",
            errors: err.errors || err.issues
        });
    }

    // Manejo de claves duplicadas de MySQL (ej. correo duplicado o codigo_barras duplicado)
    if (err.code === "ER_DUP_ENTRY") {
        return res.status(400).json({
            status: "fail",
            message: "El registro ya existe. Un valor único está duplicado.",
            details: err.sqlMessage
        });
    }

    // Manejo de fallos en llaves foráneas de MySQL
    if (err.code === "ER_NO_REFERENCED_ROW_2" || err.code === "ER_ROW_IS_REFERENCED_2") {
        return res.status(400).json({
            status: "fail",
            message: "Operación de base de datos inválida debido a restricciones de integridad referencial.",
            details: err.sqlMessage
        });
    }

    // En desarrollo, enviar el stack trace para depurar fácilmente
    res.status(err.statusCode).json({
        status: err.status,
        message: err.message,
        ...(process.env.NODE_ENV === "development" && { stack: err.stack })
    });
}
