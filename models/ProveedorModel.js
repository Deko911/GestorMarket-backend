import db from "../utils/db.js";

const ProveedorModel = {
    async create({ nombre, telefono, correo, direccion }) {
        const query = `
            INSERT INTO proveedores (nombre, telefono, correo, direccion) 
            VALUES (?, ?, ?, ?);
        `;
        const [result] = await db.query(query, [nombre, telefono || null, correo || null, direccion || null]);
        return { id_proveedor: result.insertId, nombre, telefono, correo, direccion };
    },

    async getAll() {
        const query = `
            SELECT id_proveedor, nombre, telefono, correo, direccion 
            FROM proveedores 
            ORDER BY id_proveedor DESC;
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    async getById(id) {
        const query = `
            SELECT id_proveedor, nombre, telefono, correo, direccion 
            FROM proveedores 
            WHERE id_proveedor = ?;
        `;
        const [rows] = await db.query(query, [id]);
        return rows[0] || null;
    },

    async update(id, { nombre, telefono, correo, direccion }) {
        let fields = [];
        let params = [];

        if (nombre !== undefined) {
            fields.push("nombre = ?");
            params.push(nombre);
        }
        if (telefono !== undefined) {
            fields.push("telefono = ?");
            params.push(telefono);
        }
        if (correo !== undefined) {
            fields.push("correo = ?");
            params.push(correo);
        }
        if (direccion !== undefined) {
            fields.push("direccion = ?");
            params.push(direccion);
        }

        if (fields.length === 0) return null;

        params.push(id);
        const query = `
            UPDATE proveedores 
            SET ${fields.join(", ")} 
            WHERE id_proveedor = ?;
        `;
        const [result] = await db.query(query, params);
        return result.affectedRows > 0;
    },

    async delete(id) {
        const query = `
            DELETE FROM proveedores 
            WHERE id_proveedor = ?;
        `;
        const [result] = await db.query(query, [id]);
        return result.affectedRows > 0;
    },

    async getComprasHistory(id) {
        const query = `
            SELECT c.id_compra, c.fecha_compra, c.total, u.nombre as comprador_nombre 
            FROM compras c
            JOIN usuarios u ON c.id_usuario = u.id_usuario
            WHERE c.id_proveedor = ?
            ORDER BY c.fecha_compra DESC;
        `;
        const [rows] = await db.query(query, [id]);
        return rows;
    }
};

export default ProveedorModel;
