import db from "../utils/db.js";
import ProductoModel from "./ProductoModel.js";
import InventarioModel from "./InventarioModel.js";

const CompraModel = {
    async create({ id_proveedor, id_usuario, productos }) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Calcular total
            let total = 0;
            for (let item of productos) {
                total += item.cantidad * item.costo_unitario;
            }

            // 2. Insertar Compra
            const queryCompra = `
                INSERT INTO compras (id_proveedor, id_usuario, total) 
                VALUES (?, ?, ?);
            `;
            const [compraResult] = await connection.query(queryCompra, [id_proveedor, id_usuario, total]);
            const id_compra = compraResult.insertId;

            // 3. Crear detalles, incrementar stock e insertar movimientos de inventario
            for (let item of productos) {
                const subtotal = item.cantidad * item.costo_unitario;
                
                // Insertar detalle
                const queryDetalle = `
                    INSERT INTO detalle_compras (id_compra, id_producto, cantidad, costo_unitario, subtotal) 
                    VALUES (?, ?, ?, ?, ?);
                `;
                await connection.query(queryDetalle, [id_compra, item.id_producto, item.cantidad, item.costo_unitario, subtotal]);

                // Obtener stock actual para el movimiento
                const [prodRows] = await connection.query("SELECT stock FROM productos WHERE id_producto = ? FOR UPDATE;", [item.id_producto]);
                if (prodRows.length === 0) {
                    throw new Error(`Producto con ID ${item.id_producto} no existe.`);
                }
                const stock_anterior = prodRows[0].stock;
                const stock_nuevo = stock_anterior + item.cantidad;

                // Actualizar stock de producto
                await ProductoModel.updateStock(item.id_producto, stock_nuevo, connection);

                // Crear movimiento de entrada
                await InventarioModel.createMovimiento({
                    id_producto: item.id_producto,
                    tipo_movimiento: "ENTRADA",
                    cantidad: item.cantidad,
                    stock_anterior,
                    stock_nuevo,
                    observacion: `Compra registrada #${id_compra}`
                }, connection);
            }

            await connection.commit();
            return { id_compra, total };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    async getAll({ fecha_inicio, fecha_fin } = {}) {
        let query = `
            SELECT c.*, p.nombre as proveedor_nombre, u.nombre as usuario_nombre 
            FROM compras c
            JOIN proveedores p ON c.id_proveedor = p.id_proveedor
            JOIN usuarios u ON c.id_usuario = u.id_usuario
            WHERE 1=1
        `;
        let params = [];
        if (fecha_inicio) {
            query += " AND c.fecha_compra >= ?";
            params.push(fecha_inicio);
        }
        if (fecha_fin) {
            query += " AND c.fecha_compra <= ?";
            params.push(fecha_fin);
        }
        query += " ORDER BY c.fecha_compra DESC;";
        const [rows] = await db.query(query, params);
        return rows;
    },

    async getById(id) {
        const queryCompra = `
            SELECT c.*, p.nombre as proveedor_nombre, u.nombre as usuario_nombre 
            FROM compras c
            JOIN proveedores p ON c.id_proveedor = p.id_proveedor
            JOIN usuarios u ON c.id_usuario = u.id_usuario
            WHERE c.id_compra = ?;
        `;
        const [compraRows] = await db.query(queryCompra, [id]);
        if (compraRows.length === 0) return null;

        const queryDetalles = `
            SELECT dc.*, p.nombre as producto_nombre, p.codigo_barras
            FROM detalle_compras dc
            JOIN productos p ON dc.id_producto = p.id_producto
            WHERE dc.id_compra = ?;
        `;
        const [detalleRows] = await db.query(queryDetalles, [id]);

        return {
            ...compraRows[0],
            detalles: detalleRows
        };
    }
};

export default CompraModel;
