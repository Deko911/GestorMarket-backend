import db from "../utils/db.js";

const CategoriaModel = {
    async create({ nombre, descripcion }) {
        const query = `
            INSERT INTO categorias (nombre, descripcion) 
            VALUES (?, ?);
        `;
        const [result] = await db.query(query, [nombre, descripcion || null]);
        return { id_categoria: result.insertId, nombre, descripcion };
    },

    async getAll(search = "") {
        let query = `
            SELECT id_categoria, nombre, descripcion 
            FROM categorias
        `;
        let params = [];
        if (search) {
            query += " WHERE nombre LIKE ? OR descripcion LIKE ?";
            params.push(`%${search}%`, `%${search}%`);
        }
        query += " ORDER BY id_categoria DESC;";
        const [rows] = await db.query(query, params);
        return rows;
    },

    async getById(id) {
        const query = `
            SELECT id_categoria, nombre, descripcion 
            FROM categorias 
            WHERE id_categoria = ?;
        `;
        const [rows] = await db.query(query, [id]);
        return rows[0] || null;
    },

    async update(id, { nombre, descripcion }) {
        let fields = [];
        let params = [];

        if (nombre !== undefined) {
            fields.push("nombre = ?");
            params.push(nombre);
        }
        if (descripcion !== undefined) {
            fields.push("descripcion = ?");
            params.push(descripcion);
        }

        if (fields.length === 0) return null;

        params.push(id);
        const query = `
            UPDATE categorias 
            SET ${fields.join(", ")} 
            WHERE id_categoria = ?;
        `;
        const [result] = await db.query(query, params);
        return result.affectedRows > 0;
    },

    async delete(id) {
        const query = `
            DELETE FROM categorias 
            WHERE id_categoria = ?;
        `;
        const [result] = await db.query(query, [id]);
        return result.affectedRows > 0;
    }
};

export default CategoriaModel;
