import db from "../utils/db.js";

const ReporteModel = {
    // 1. Reportes de Ventas
    async getVentas({ fecha_inicio, fecha_fin, agrupar_por } = {}) {
        let query = "";
        let params = [];

        if (agrupar_por === "diario") {
            query = `
                SELECT DATE(fecha_venta) as fecha, COUNT(id_venta) as total_ventas, SUM(total) as ingresos 
                FROM ventas
                WHERE 1=1
            `;
        } else if (agrupar_por === "semanal") {
            query = `
                SELECT YEAR(fecha_venta) as anio, WEEK(fecha_venta) as semana, COUNT(id_venta) as total_ventas, SUM(total) as ingresos 
                FROM ventas
                WHERE 1=1
            `;
        } else if (agrupar_por === "mensual") {
            query = `
                SELECT YEAR(fecha_venta) as anio, MONTH(fecha_venta) as mes, COUNT(id_venta) as total_ventas, SUM(total) as ingresos 
                FROM ventas
                WHERE 1=1
            `;
        } else {
            query = `
                SELECT id_venta, fecha_venta, total, metodo_pago, id_usuario 
                FROM ventas
                WHERE 1=1
            `;
        }

        if (fecha_inicio) {
            query += " AND fecha_venta >= ?";
            params.push(fecha_inicio);
        }
        if (fecha_fin) {
            query += " AND fecha_venta <= ?";
            params.push(fecha_fin);
        }

        if (agrupar_por === "diario") {
            query += " GROUP BY DATE(fecha_venta) ORDER BY fecha DESC;";
        } else if (agrupar_por === "semanal") {
            query += " GROUP BY YEAR(fecha_venta), WEEK(fecha_venta) ORDER BY anio DESC, semana DESC;";
        } else if (agrupar_por === "mensual") {
            query += " GROUP BY YEAR(fecha_venta), MONTH(fecha_venta) ORDER BY anio DESC, mes DESC;";
        } else {
            query += " ORDER BY fecha_venta DESC;";
        }

        const [rows] = await db.query(query, params);
        return rows;
    },

    // 2. Reportes de Inventario
    async getInventario(filtro) {
        if (filtro === "agotados") {
            const query = `
                SELECT id_producto, nombre, codigo_barras, stock, stock_minimo 
                FROM productos 
                WHERE stock = 0 AND estado = 1;
            `;
            const [rows] = await db.query(query);
            return rows;
        } else if (filtro === "bajo_stock") {
            const query = `
                SELECT id_producto, nombre, codigo_barras, stock, stock_minimo 
                FROM productos 
                WHERE stock <= stock_minimo AND stock > 0 AND estado = 1;
            `;
            const [rows] = await db.query(query);
            return rows;
        } else if (filtro === "sin_movimiento") {
            // Productos sin ventas en los últimos 30 días
            const query = `
                SELECT p.id_producto, p.nombre, p.codigo_barras, p.stock 
                FROM productos p
                WHERE p.id_producto NOT IN (
                    SELECT DISTINCT dv.id_producto 
                    FROM detalle_ventas dv
                    JOIN ventas v ON dv.id_venta = v.id_venta
                    WHERE v.fecha_venta >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                ) AND p.estado = 1;
            `;
            const [rows] = await db.query(query);
            return rows;
        }

        return { message: "Filtro no válido para reporte de inventario. Use 'agotados', 'bajo_stock' o 'sin_movimiento'." };
    },

    // 3. Reportes de Productos
    async getProductosAnalisis(criterio) {
        if (criterio === "mas_vendidos") {
            const query = `
                SELECT p.id_producto, p.nombre, p.codigo_barras, SUM(dv.cantidad) as total_vendido, SUM(dv.subtotal) as ingresos_generados
                FROM detalle_ventas dv
                JOIN productos p ON dv.id_producto = p.id_producto
                GROUP BY p.id_producto
                ORDER BY total_vendido DESC
                LIMIT 10;
            `;
            const [rows] = await db.query(query);
            return rows;
        } else if (criterio === "menos_vendidos") {
            const query = `
                SELECT p.id_producto, p.nombre, p.codigo_barras, COALESCE(SUM(dv.cantidad), 0) as total_vendido
                FROM productos p
                LEFT JOIN detalle_ventas dv ON p.id_producto = dv.id_producto
                GROUP BY p.id_producto
                ORDER BY total_vendido ASC
                LIMIT 10;
            `;
            const [rows] = await db.query(query);
            return rows;
        } else if (criterio === "mayor_ganancia") {
            const query = `
                SELECT p.id_producto, p.nombre, p.codigo_barras, 
                       SUM(dv.cantidad) as total_vendido,
                       SUM(dv.subtotal - (dv.cantidad * p.precio_compra)) as ganancia_total
                FROM detalle_ventas dv
                JOIN productos p ON dv.id_producto = p.id_producto
                GROUP BY p.id_producto
                ORDER BY ganancia_total DESC
                LIMIT 10;
            `;
            const [rows] = await db.query(query);
            return rows;
        }

        return { message: "Criterio no válido. Use 'mas_vendidos', 'menos_vendidos' o 'mayor_ganancia'." };
    },

    // 4. Reportes de Compras
    async getComprasReport({ fecha_inicio, fecha_fin, id_proveedor } = {}) {
        let query = `
            SELECT c.id_compra, c.fecha_compra, c.total, prov.nombre as proveedor_nombre, u.nombre as registrado_por
            FROM compras c
            JOIN proveedores prov ON c.id_proveedor = prov.id_proveedor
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
        if (id_proveedor) {
            query += " AND c.id_proveedor = ?";
            params.push(Number(id_proveedor));
        }

        query += " ORDER BY c.fecha_compra DESC;";
        const [rows] = await db.query(query, params);
        return rows;
    },

    // 5. Reporte de Ventas por Empleado
    async getVentasPorEmpleado() {
        const query = `
            SELECT u.id_usuario, u.nombre, u.correo, u.rol, 
                   COUNT(v.id_venta) as cantidad_ventas, 
                   COALESCE(SUM(v.total), 0) as total_facturado
            FROM usuarios u
            LEFT JOIN ventas v ON u.id_usuario = v.id_usuario
            GROUP BY u.id_usuario
            ORDER BY total_facturado DESC;
        `;
        const [rows] = await db.query(query);
        return rows;
    }
};

export default ReporteModel;
