import db from "../utils/db.js";

const ProductoModel = {
    async create({ nombre, descripcion, codigo_barras, precio_compra, precio_venta, stock, stock_minimo, id_categoria, id_proveedor, estado }) {
        const query = `
            INSERT INTO productos (nombre, descripcion, codigo_barras, precio_compra, precio_venta, stock, stock_minimo, id_categoria, id_proveedor, estado) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);
        `;
        const [result] = await db.query(query, [
            nombre,
            descripcion || null,
            codigo_barras || null,
            precio_compra,
            precio_venta,
            stock || 0,
            stock_minimo || 5,
            id_categoria || null,
            id_proveedor || null,
            estado !== undefined ? estado : 1
        ]);
        return { id_producto: result.insertId, nombre, codigo_barras, stock };
    },

    async getAll({ search = "", id_categoria = "", estado = "", limit = 50, offset = 0 } = {}) {
        let query = `
            SELECT p.*, c.nombre as categoria_nombre, pr.nombre as proveedor_nombre 
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            LEFT JOIN proveedores pr ON p.id_proveedor = pr.id_proveedor
            WHERE 1=1
        `;
        let params = [];

        if (search) {
            query += " AND (p.nombre LIKE ? OR p.codigo_barras = ?)";
            params.push(`%${search}%`, search);
        }
        if (id_categoria) {
            query += " AND p.id_categoria = ?";
            params.push(Number(id_categoria));
        }
        if (estado !== "") {
            query += " AND p.estado = ?";
            params.push(Number(estado));
        }

        query += " ORDER BY p.id_producto DESC LIMIT ? OFFSET ?;";
        params.push(Number(limit), Number(offset));

        const [rows] = await db.query(query, params);
        return rows;
    },

    async getById(id) {
        const query = `
            SELECT p.*, c.nombre as categoria_nombre, pr.nombre as proveedor_nombre 
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            LEFT JOIN proveedores pr ON p.id_proveedor = pr.id_proveedor
            WHERE p.id_producto = ?;
        `;
        const [rows] = await db.query(query, [id]);
        return rows[0] || null;
    },

    async getByBarcode(barcode) {
        const query = `
            SELECT p.*, c.nombre as categoria_nombre, pr.nombre as proveedor_nombre 
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            LEFT JOIN proveedores pr ON p.id_proveedor = pr.id_proveedor
            WHERE p.codigo_barras = ?;
        `;
        const [rows] = await db.query(query, [barcode]);
        return rows[0] || null;
    },

    async update(id, data) {
        let fields = [];
        let params = [];

        const allowedFields = [
            "nombre", "descripcion", "codigo_barras", "precio_compra", 
            "precio_venta", "stock", "stock_minimo", "id_categoria", 
            "id_proveedor", "estado"
        ];

        for (const field of allowedFields) {
            if (data[field] !== undefined) {
                fields.push(`${field} = ?`);
                params.push(data[field]);
            }
        }

        if (fields.length === 0) return null;

        params.push(id);
        const query = `
            UPDATE productos 
            SET ${fields.join(", ")} 
            WHERE id_producto = ?;
        `;
        const [result] = await db.query(query, params);
        return result.affectedRows > 0;
    },

    async delete(id) {
        // En lugar de borrar físicamente si hay referencias, podemos desactivarlo, pero el usuario solicita DELETE /api/productos/:id.
        // Haremos un delete físico por defecto pero si falla por FK se maneja.
        const query = `
            DELETE FROM productos 
            WHERE id_producto = ?;
        `;
        const [result] = await db.query(query, [id]);
        return result.affectedRows > 0;
    },

    async updateStock(id, newStock, connection = db) {
        const query = `
            UPDATE productos 
            SET stock = ? 
            WHERE id_producto = ?;
        `;
        const [result] = await connection.query(query, [newStock, id]);
        return result.affectedRows > 0;
    }
};

export default ProductoModel;
