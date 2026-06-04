import db from "../utils/db.js";

const UsuarioModel = {
    async create({ nombre, correo, contrasena, rol }) {
        const query = `
            INSERT INTO usuarios (nombre, correo, contrasena, rol) 
            VALUES (?, ?, ?, ?);
        `;
        const [result] = await db.query(query, [nombre, correo, contrasena, rol || "EMPLEADO"]);
        return { id_usuario: result.insertId, nombre, correo, rol: rol || "EMPLEADO" };
    },

    async getAll() {
        const query = `
            SELECT id_usuario, nombre, correo, rol, fecha_registro 
            FROM usuarios 
            ORDER BY id_usuario DESC;
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    async getById(id) {
        const query = `
            SELECT id_usuario, nombre, correo, rol, fecha_registro 
            FROM usuarios 
            WHERE id_usuario = ?;
        `;
        const [rows] = await db.query(query, [id]);
        return rows[0] || null;
    },

    async getByEmail(correo) {
        const query = `
            SELECT id_usuario, nombre, correo, contrasena, rol, fecha_registro 
            FROM usuarios 
            WHERE correo = ?;
        `;
        const [rows] = await db.query(query, [correo]);
        return rows[0] || null;
    },

    async update(id, { nombre, correo, contrasena, rol }) {
        let fields = [];
        let params = [];

        if (nombre !== undefined) {
            fields.push("nombre = ?");
            params.push(nombre);
        }
        if (correo !== undefined) {
            fields.push("correo = ?");
            params.push(correo);
        }
        if (contrasena !== undefined) {
            fields.push("contrasena = ?");
            params.push(contrasena);
        }
        if (rol !== undefined) {
            fields.push("rol = ?");
            params.push(rol);
        }

        if (fields.length === 0) return null;

        params.push(id);
        const query = `
            UPDATE usuarios 
            SET ${fields.join(", ")} 
            WHERE id_usuario = ?;
        `;
        const [result] = await db.query(query, params);
        return result.affectedRows > 0;
    },

    async delete(id) {
        const query = `
            DELETE FROM usuarios 
            WHERE id_usuario = ?;
        `;
        const [result] = await db.query(query, [id]);
        return result.affectedRows > 0;
    }
};

export default UsuarioModel;
