import db from "../utils/db.js";
import ProductoModel from "./ProductoModel.js";
import InventarioModel from "./InventarioModel.js";

const VentaModel = {
    async create({ id_usuario, metodo_pago, productos }) {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();

            // 1. Validar existencias y calcular total
            let total = 0;
            for (let item of productos) {
                // Obtener stock actual con bloqueo de fila
                const [prodRows] = await connection.query("SELECT stock, precio_venta, nombre FROM productos WHERE id_producto = ? FOR UPDATE;", [item.id_producto]);
                if (prodRows.length === 0) {
                    throw new Error(`El producto con ID ${item.id_producto} no existe.`);
                }
                
                const product = prodRows[0];
                if (product.stock < item.cantidad) {
                    throw new Error(`Stock insuficiente para el producto "${product.nombre}". Disponible: ${product.stock}, solicitado: ${item.cantidad}`);
                }

                // Usar precio unitario enviado, o por defecto el precio de venta del producto
                const precio_unitario = item.precio_unitario || product.precio_venta;
                total += item.cantidad * precio_unitario;
                item.precio_unitario = precio_unitario; // actualizar en el item
            }

            // 2. Insertar Venta
            const queryVenta = `
                INSERT INTO ventas (id_usuario, metodo_pago, total) 
                VALUES (?, ?, ?);
            `;
            const [ventaResult] = await connection.query(queryVenta, [id_usuario, metodo_pago, total]);
            const id_venta = ventaResult.insertId;

            // 3. Crear detalles, reducir stock e insertar movimientos de inventario
            for (let item of productos) {
                const subtotal = item.cantidad * item.precio_unitario;

                // Insertar detalle
                const queryDetalle = `
                    INSERT INTO detalle_ventas (id_venta, id_producto, cantidad, precio_unitario, subtotal) 
                    VALUES (?, ?, ?, ?, ?);
                `;
                await connection.query(queryDetalle, [id_venta, item.id_producto, item.cantidad, item.precio_unitario, subtotal]);

                // Recargar stock (ya bloqueado anteriormente)
                const [prodRows] = await connection.query("SELECT stock FROM productos WHERE id_producto = ?;", [item.id_producto]);
                const stock_anterior = prodRows[0].stock;
                const stock_nuevo = stock_anterior - item.cantidad;

                // Actualizar stock de producto
                await ProductoModel.updateStock(item.id_producto, stock_nuevo, connection);

                // Crear movimiento de salida
                await InventarioModel.createMovimiento({
                    id_producto: item.id_producto,
                    tipo_movimiento: "SALIDA",
                    cantidad: item.cantidad,
                    stock_anterior,
                    stock_nuevo,
                    observacion: `Venta registrada #${id_venta}`
                }, connection);
            }

            await connection.commit();
            return { id_venta, total };
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    async getAll({ fecha_inicio, fecha_fin, id_usuario } = {}) {
        let query = `
            SELECT v.*, u.nombre as usuario_nombre 
            FROM ventas v
            JOIN usuarios u ON v.id_usuario = u.id_usuario
            WHERE 1=1
        `;
        let params = [];
        if (fecha_inicio) {
            query += " AND v.fecha_venta >= ?";
            params.push(fecha_inicio);
        }
        if (fecha_fin) {
            query += " AND v.fecha_venta <= ?";
            params.push(fecha_fin);
        }
        if (id_usuario) {
            query += " AND v.id_usuario = ?";
            params.push(Number(id_usuario));
        }
        query += " ORDER BY v.fecha_venta DESC;";
        const [rows] = await db.query(query, params);
        return rows;
    },

    async getById(id) {
        const queryVenta = `
            SELECT v.*, u.nombre as usuario_nombre 
            FROM ventas v
            JOIN usuarios u ON v.id_usuario = u.id_usuario
            WHERE v.id_venta = ?;
        `;
        const [ventaRows] = await db.query(queryVenta, [id]);
        if (ventaRows.length === 0) return null;

        const queryDetalles = `
            SELECT dv.*, p.nombre as producto_nombre, p.codigo_barras
            FROM detalle_ventas dv
            JOIN productos p ON dv.id_producto = p.id_producto
            WHERE dv.id_venta = ?;
        `;
        const [detalleRows] = await db.query(queryDetalles, [id]);

        return {
            ...ventaRows[0],
            detalles: detalleRows
        };
    }
};

export default VentaModel;
