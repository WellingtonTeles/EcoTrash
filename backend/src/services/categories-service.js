const { query } = require("../db/pool");

async function listCategories() {
  const { rows, durationMs } = await query(
    `
      SELECT id, slug, name, color_hex AS colorHex, icon_emoji AS iconEmoji
      FROM categories
      ORDER BY name ASC
    `
  );

  return { data: rows, durationMs };
}

module.exports = {
  listCategories,
};
