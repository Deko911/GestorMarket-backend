import { config as env } from "dotenv";
import z from "zod";

env()

const ExpectedEnv = z.object({
    USER_DB: z.string(),
    PASSWORD_DB: z.string(),
    HOST_DB: z.string(),
    PORT_DB: z.string(),
    NAME_DB: z.string(),
    PORT: z.string(),
    JWT_SECRET: z.string()
})

const Env = {
    USER_DB: process.env.USER_DB,
    PASSWORD_DB: process.env.PASSWORD_DB,
    HOST_DB: process.env.HOST_DB,
    PORT_DB: process.env.PORT_DB,
    NAME_DB: process.env.NAME_DB,
    PORT: process.env.PORT,
    JWT_SECRET: process.env.JWT_SECRET
}

const result = ExpectedEnv.safeParse(Env)

if (result.error) {
    console.error("There are environment variables missing.")
    process.exit(1)
}

const config = result.data;


export default config
