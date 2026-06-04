import mysql from "mysql2/promise"
import config from "./config.js";

const db = mysql.createPool({
    host: config.HOST_DB,
    user: config.USER_DB,
    password: config.PASSWORD_DB,
    database: config.NAME_DB,
    port: config.PORT_DB,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

export default db;
