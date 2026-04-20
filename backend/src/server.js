require("dotenv").config();
const app = require("./app");
const env = require("./config/env");
const { testConnection } = require("./db/pool");

async function start() {
  try {
    const dbInfo = await testConnection();
    console.log(
      `[startup] MySQL conectado com sucesso. server_time=${dbInfo.server_time}`
    );
  } catch (error) {
    console.error("[startup] Falha ao conectar no MySQL:", error.message);
    process.exit(1);
  }

  app.listen(env.PORT, () => {
    console.log(`[startup] API ativa em http://localhost:${env.PORT}`);
  });
}

start();
