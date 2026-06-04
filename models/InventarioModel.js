import db from "../utils/db.js";

const InventarioModel = {
    async getStockActual() {
        const query = `
            SELECT p.id_producto, p.nombre, p.codigo_barras, p.stock, p.stock_minimo, 
                   c.nombre as categoria_nombre, pr.nombre as proveedor_nombre
            FROM productos p
            LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
            LEFT JOIN proveedores pr ON p.id_proveedor = pr.id_proveedor
            ORDER BY p.stock ASC;
        `;
        const [rows] = await db.query(query);
        return rows;
    },

    async getMovimientos({ tipo_movimiento, fecha_inicio, fecha_fin, id_producto } = {}) {
        let query = `
            SELECT m.*, p.nombre as producto_nombre, p.codigo_barras
            FROM movimientos_inventario m
            JOIN productos p ON m.id_producto = p.id_producto
            WHERE 1=1
        `;
        let params = [];

        if (tipo_movimiento) {
            query += " AND m.tipo_movimiento = ?";
            params.push(tipo_movimiento);
        }
        if (fecha_inicio) {
            query += " AND m.fecha_movimiento >= ?";
            params.push(fecha_inicio);
        }
        if (fecha_fin) {
            query += " AND m.fecha_movimiento <= ?";
            params.push(fecha_fin);
        }
        if (id_producto) {
            query += " AND m.id_producto = ?";
            params.push(Number(id_producto));
        }

        query += " ORDER BY m.fecha_movimiento DESC;";
        const [rows] = await db.query(query, params);
        return rows;
    },

    async createMovimiento({ id_producto, tipo_movimiento, cantidad, stock_anterior, stock_nuevo, observacion }, connection = db) {
        const query = `
            INSERT INTO movimientos_inventario (id_producto, tipo_movimiento, cantidad, stock_anterior, stock_nuevo, observacion) 
            VALUES (?, ?, ?, ?, ?, ?);
        `;
        const [result] = await connection.query(query, [
            id_producto,
            tipo_movimiento,
            cantidad,
            stock_anterior,
            stock_nuevo,
            observacion || null
        ]);
        return { id_movimiento: result.insertId, id_producto, tipo_movimiento, cantidad };
    }
};

export default InventarioModel;
