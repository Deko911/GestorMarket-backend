import ReporteModel from "../models/ReporteModel.js";

const ReporteController = {
    async getVentas(req, res, next) {
        try {
            const { fecha_inicio, fecha_fin, agrupar_por } = req.query;
            const data = await ReporteModel.getVentas({ fecha_inicio, fecha_fin, agrupar_por });
            res.status(200).json({
                status: "success",
                data
            });
        } catch (error) {
            next(error);
        }
    },

    async getInventario(req, res, next) {
        try {
            const { filtro } = req.query; // 'agotados', 'bajo_stock', 'sin_movimiento'
            const data = await ReporteModel.getInventario(filtro);
            res.status(200).json({
                status: "success",
                data
            });
        } catch (error) {
            next(error);
        }
    },

    async getProductos(req, res, next) {
        try {
            const { criterio } = req.query; // 'mas_vendidos', 'menos_vendidos', 'mayor_ganancia'
            const data = await ReporteModel.getProductosAnalisis(criterio);
            res.status(200).json({
                status: "success",
                data
            });
        } catch (error) {
            next(error);
        }
    },

    async getCompras(req, res, next) {
        try {
            const { fecha_inicio, fecha_fin, id_proveedor } = req.query;
            const data = await ReporteModel.getComprasReport({ fecha_inicio, fecha_fin, id_proveedor });
            res.status(200).json({
                status: "success",
                data
            });
        } catch (error) {
            next(error);
        }
    },

    async getUsuarios(req, res, next) {
        try {
            const data = await ReporteModel.getVentasPorEmpleado();
            res.status(200).json({
                status: "success",
                data
            });
        } catch (error) {
            next(error);
        }
    }
};

export default ReporteController;
