import express from "express";
import cors from 'cors';
import helmet from "helmet";
import db from "./utils/db.js";
import config from "./utils/config.js";

const app = express()

app.use(express.json())
app.use(cors())
app.use(helmet())

app.use('/', async (req, res) => {
    const [result, _] = await db.query('SELECT * FROM usuarios;')
    res.json(result)
})

app.listen(config.PORT, () => {
    console.log(`GestorMarket corriendo en http://localhost:${config.PORT}`)
})