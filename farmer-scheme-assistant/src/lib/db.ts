
import { Pool } from "pg";

const globalForPg = globalThis as unknown as {
    pgPool?: Pool;
};

export const db =
    globalForPg.pgPool ??
    new Pool({
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT || 5432),
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        max: 10,
    });

if (process.env.NODE_ENV !== "production") {
    globalForPg.pgPool = db;
}
