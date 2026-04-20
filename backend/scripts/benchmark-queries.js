require("dotenv").config();
const { query, pool } = require("../src/db/pool");

async function timed(label, sql, params = []) {
  const start = Date.now();
  const result = await query(sql, params);
  const elapsed = Date.now() - start;
  console.log(`[benchmark] ${label}: ${elapsed}ms (db=${result.durationMs}ms)`);
  return result;
}

async function run() {
  try {
    await timed("categories.list", "SELECT * FROM categories ORDER BY name ASC");

    await timed(
      "points.byStatus",
      `
      SELECT id, name, address, latitude, longitude
      FROM collection_points
      WHERE status = ?
      ORDER BY updated_at DESC
      LIMIT 50
    `,
      ["approved"]
    );

    await timed(
      "points.nearby",
      `
      SELECT
        id,
        name,
        (
          6371 * ACOS(
            COS(RADIANS(?)) * COS(RADIANS(latitude)) *
            COS(RADIANS(longitude) - RADIANS(?)) +
            SIN(RADIANS(?)) * SIN(RADIANS(latitude))
          )
        ) AS distanceKm
      FROM collection_points
      WHERE status = 'approved'
      ORDER BY distanceKm ASC
      LIMIT 50
    `,
      [-23.55052, -46.633308, -23.55052]
    );

    const explain = await query(
      `
      EXPLAIN SELECT id, name
      FROM collection_points
      WHERE status = 'approved'
      ORDER BY updated_at DESC
      LIMIT 50
    `
    );
    console.log("[benchmark] EXPLAIN points.byStatus:");
    console.table(explain.rows);
  } catch (error) {
    console.error("[erro] Falha ao executar benchmark:", error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

run();
