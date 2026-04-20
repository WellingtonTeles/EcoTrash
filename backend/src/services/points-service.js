const { query } = require("../db/pool");

function normalizeCategories(row) {
  return row.categories ? row.categories.split(",") : [];
}

function mapPointRow(row) {
  return {
    id: row.id,
    name: row.name,
    address: row.address,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    openingHours: row.openingHours,
    status: row.status,
    createdBy: row.createdBy,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    categories: normalizeCategories(row),
    distanceKm: row.distanceKm == null ? null : Number(row.distanceKm),
  };
}

async function assertCategoriesExist(categorySlugs) {
  if (!categorySlugs.length) return;
  const { rows } = await query(
    `
      SELECT COUNT(DISTINCT slug) AS total
      FROM categories
      WHERE slug IN (${categorySlugs.map(() => "?").join(",")})
    `,
    categorySlugs
  );

  if (rows[0].total !== categorySlugs.length) {
    const error = new Error("Uma ou mais categorias informadas nao existem.");
    error.status = 400;
    error.publicMessage = "Categorias invalidas no payload.";
    throw error;
  }
}

async function listPoints(filters = {}) {
  const {
    category,
    search,
    status = "approved",
    lat,
    lng,
    radiusKm = 20,
    limit = 100,
  } = filters;

  const params = [];
  const where = ["1=1"];

  if (status) {
    where.push("cp.status = ?");
    params.push(status);
  }

  if (search) {
    where.push("(cp.name LIKE ? OR cp.address LIKE ?)");
    params.push(`%${search}%`, `%${search}%`);
  }

  if (category) {
    where.push(
      "EXISTS (SELECT 1 FROM point_categories pc2 INNER JOIN categories c2 ON c2.id = pc2.category_id WHERE pc2.point_id = cp.id AND c2.slug = ?)"
    );
    params.push(category);
  }

  let distanceSelect = "NULL AS distanceKm";
  if (lat != null && lng != null) {
    distanceSelect = `
      (
        6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(cp.latitude)) *
          COS(RADIANS(cp.longitude) - RADIANS(?)) +
          SIN(RADIANS(?)) * SIN(RADIANS(cp.latitude))
        )
      ) AS distanceKm
    `;
    params.unshift(lat, lng, lat);
    where.push(
      `
      (
        6371 * ACOS(
          COS(RADIANS(?)) * COS(RADIANS(cp.latitude)) *
          COS(RADIANS(cp.longitude) - RADIANS(?)) +
          SIN(RADIANS(?)) * SIN(RADIANS(cp.latitude))
        )
      ) <= ?
    `
    );
    params.push(lat, lng, lat, radiusKm);
  }

  params.push(Number(limit));

  const sql = `
    SELECT
      cp.id,
      cp.name,
      cp.address,
      cp.latitude,
      cp.longitude,
      cp.opening_hours AS openingHours,
      cp.status,
      cp.created_by AS createdBy,
      cp.created_at AS createdAt,
      cp.updated_at AS updatedAt,
      GROUP_CONCAT(c.slug ORDER BY c.slug SEPARATOR ',') AS categories,
      ${distanceSelect}
    FROM collection_points cp
    LEFT JOIN point_categories pc ON pc.point_id = cp.id
    LEFT JOIN categories c ON c.id = pc.category_id
    WHERE ${where.join(" AND ")}
    GROUP BY cp.id
    ORDER BY distanceKm IS NULL, distanceKm ASC, cp.updated_at DESC
    LIMIT ?
  `;

  const { rows, durationMs } = await query(sql, params);
  return {
    data: rows.map(mapPointRow),
    durationMs,
  };
}

async function getPointById(id) {
  const { rows, durationMs } = await query(
    `
      SELECT
        cp.id,
        cp.name,
        cp.address,
        cp.latitude,
        cp.longitude,
        cp.opening_hours AS openingHours,
        cp.status,
        cp.created_by AS createdBy,
        cp.created_at AS createdAt,
        cp.updated_at AS updatedAt,
        GROUP_CONCAT(c.slug ORDER BY c.slug SEPARATOR ',') AS categories
      FROM collection_points cp
      LEFT JOIN point_categories pc ON pc.point_id = cp.id
      LEFT JOIN categories c ON c.id = pc.category_id
      WHERE cp.id = ?
      GROUP BY cp.id
    `,
    [id]
  );

  if (!rows.length) return { data: null, durationMs };
  return { data: mapPointRow(rows[0]), durationMs };
}

async function createPoint(payload) {
  const {
    name,
    address,
    latitude,
    longitude,
    openingHours = null,
    status = "pending",
    createdBy = "system",
    categorySlugs = [],
  } = payload;

  const insertResult = await query(
    `
      INSERT INTO collection_points
      (name, address, latitude, longitude, opening_hours, status, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [name, address, latitude, longitude, openingHours, status, createdBy]
  );

  const pointId = insertResult.rows.insertId;
  if (categorySlugs.length) {
    await assertCategoriesExist(categorySlugs);
    await query(
      `
        INSERT INTO point_categories (point_id, category_id)
        SELECT ?, c.id
        FROM categories c
        WHERE c.slug IN (${categorySlugs.map(() => "?").join(",")})
      `,
      [pointId, ...categorySlugs]
    );
  }

  return getPointById(pointId);
}

async function listPointsByCreator(createdBy) {
  const { rows, durationMs } = await query(
    `
      SELECT
        cp.id,
        cp.name,
        cp.address,
        cp.latitude,
        cp.longitude,
        cp.opening_hours AS openingHours,
        cp.status,
        cp.created_by AS createdBy,
        cp.created_at AS createdAt,
        cp.updated_at AS updatedAt,
        GROUP_CONCAT(c.slug ORDER BY c.slug SEPARATOR ',') AS categories
      FROM collection_points cp
      LEFT JOIN point_categories pc ON pc.point_id = cp.id
      LEFT JOIN categories c ON c.id = pc.category_id
      WHERE cp.created_by = ?
      GROUP BY cp.id
      ORDER BY cp.created_at DESC
      LIMIT 300
    `,
    [createdBy]
  );
  return { data: rows.map(mapPointRow), durationMs };
}

async function moderatePointStatus(id, { status, reviewedBy }) {
  await query(
    `
      UPDATE collection_points
      SET status = ?, reviewed_by = ?, reviewed_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `,
    [status, reviewedBy, id]
  );
  return getPointById(id);
}

async function updatePoint(id, payload) {
  const {
    name,
    address,
    latitude,
    longitude,
    openingHours,
    status,
    categorySlugs,
  } = payload;

  const updateFields = [];
  const params = [];

  if (name != null) {
    updateFields.push("name = ?");
    params.push(name);
  }
  if (address != null) {
    updateFields.push("address = ?");
    params.push(address);
  }
  if (latitude != null) {
    updateFields.push("latitude = ?");
    params.push(latitude);
  }
  if (longitude != null) {
    updateFields.push("longitude = ?");
    params.push(longitude);
  }
  if (openingHours !== undefined) {
    updateFields.push("opening_hours = ?");
    params.push(openingHours);
  }
  if (status != null) {
    updateFields.push("status = ?");
    params.push(status);
  }

  if (updateFields.length) {
    params.push(id);
    await query(
      `
        UPDATE collection_points
        SET ${updateFields.join(", ")}
        WHERE id = ?
      `,
      params
    );
  }

  if (Array.isArray(categorySlugs)) {
    await assertCategoriesExist(categorySlugs);
    await query(`DELETE FROM point_categories WHERE point_id = ?`, [id]);
    if (categorySlugs.length) {
      await query(
        `
          INSERT INTO point_categories (point_id, category_id)
          SELECT ?, c.id
          FROM categories c
          WHERE c.slug IN (${categorySlugs.map(() => "?").join(",")})
        `,
        [id, ...categorySlugs]
      );
    }
  }

  return getPointById(id);
}

async function deletePoint(id) {
  await query(`DELETE FROM point_categories WHERE point_id = ?`, [id]);
  const { rows, durationMs } = await query(
    `DELETE FROM collection_points WHERE id = ?`,
    [id]
  );
  return {
    deleted: rows.affectedRows > 0,
    durationMs,
  };
}

module.exports = {
  listPoints,
  getPointById,
  createPoint,
  listPointsByCreator,
  moderatePointStatus,
  updatePoint,
  deletePoint,
};
