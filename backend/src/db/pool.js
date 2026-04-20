const mysql = require("mysql2/promise");
const env = require("../config/env");

const pool = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  database: env.DB_NAME,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  connectionLimit: env.DB_CONNECTION_LIMIT,
  waitForConnections: true,
  queueLimit: 0,
  ssl: env.DB_SSL ? { rejectUnauthorized: true } : undefined,
});

async function testConnection() {
  const connection = await pool.getConnection();
  try {
    await connection.ping();
    const [rows] = await connection.query("SELECT NOW() AS server_time");
    return rows[0];
  } finally {
    connection.release();
  }
}

async function query(sql, params = []) {
  const start = Date.now();
  try {
    const [rows] = await pool.query(sql, params);
    return { rows, durationMs: Date.now() - start };
  } catch (error) {
    error.query = sql;
    error.params = params;
    throw error;
  }
}

module.exports = {
  pool,
  query,
  testConnection,
};
