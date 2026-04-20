/* eslint-disable no-console */
require("dotenv").config();

async function run() {
  const baseUrl = `http://localhost:${process.env.PORT || 3000}`;
  let failures = 0;

  try {
    const invalidCredentialRes = await fetch(`${baseUrl}/api/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential: "invalid_credential_token" }),
    });
    if (invalidCredentialRes.status !== 401) {
      failures += 1;
      console.error(
        `[auth-flow] esperado 401 para token invalido, recebido ${invalidCredentialRes.status}`
      );
    } else {
      console.log("[auth-flow] validacao token invalido OK (401).");
    }

    const meRes = await fetch(`${baseUrl}/api/auth/me`);
    if (meRes.status !== 401) {
      failures += 1;
      console.error(`[auth-flow] esperado 401 sem token em /me, recebido ${meRes.status}`);
    } else {
      console.log("[auth-flow] validacao /me sem token OK (401).");
    }
  } catch (error) {
    failures += 1;
    console.error("[auth-flow] erro ao executar teste:", error.message);
  }

  if (failures > 0) {
    process.exitCode = 1;
    return;
  }
  console.log("[auth-flow] testes de integracao basicos concluídos.");
}

run();
