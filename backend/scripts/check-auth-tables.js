require("dotenv").config();
const { query, pool } = require("../src/db/pool");

async function run() {
  try {
    const users = await query(
      "SELECT COUNT(*) total FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='users'"
    );
    const logs = await query(
      "SELECT COUNT(*) total FROM information_schema.tables WHERE table_schema=DATABASE() AND table_name='audit_logs'"
    );
    const cnt = await query("SELECT COUNT(*) total FROM users");
    console.log({
      usersTable: Boolean(Number(users.rows[0].total)),
      auditLogsTable: Boolean(Number(logs.rows[0].total)),
      usersCount: Number(cnt.rows[0].total),
    });
  } catch (error) {
    console.error("[check-auth-tables] erro:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

run();
