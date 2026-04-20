require("dotenv").config();
const { testConnection, query, pool } = require("../src/db/pool");

async function run() {
  try {
    const info = await testConnection();
    console.log("[ok] Conexao com MySQL estabelecida.");
    console.log(`[ok] Server time: ${info.server_time}`);

    const { rows } = await query("SELECT DATABASE() AS currentDb");
    console.log(`[ok] Database atual: ${rows[0].currentDb}`);

    const categories = await query("SELECT COUNT(*) AS total FROM categories");
    console.log(`[ok] Categorias cadastradas: ${categories.rows[0].total}`);
  } catch (error) {
    console.error("[erro] Falha no teste de conexao.");
    console.error(`[erro] ${error.code || "UNKNOWN"} - ${error.message}`);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

run();
