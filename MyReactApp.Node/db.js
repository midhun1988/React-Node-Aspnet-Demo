import 'dotenv/config';
import sql from 'mssql';

const dbConfig = {
    server: process.env.DB_SERVER || 'localhost',
    database: process.env.DB_DATABASE || 'dbInventory',
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    ...(process.env.DB_PORT ? { port: Number(process.env.DB_PORT) } : {}),
    options: {
        ...(process.env.DB_INSTANCE ? { instanceName: process.env.DB_INSTANCE } : {}),
        encrypt: process.env.DB_ENCRYPT === 'true',
        trustServerCertificate: process.env.DB_TRUST_SERVER_CERTIFICATE !== 'false'
    }
};

let poolPromise;

export const getPool = () => {
    if (!poolPromise) {
        poolPromise = sql.connect(dbConfig).catch(error => {
            poolPromise = undefined;
            throw error;
        });
    }

    return poolPromise;
};

export { sql };
