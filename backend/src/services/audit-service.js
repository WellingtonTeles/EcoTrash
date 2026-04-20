const { query } = require("../db/pool");

async function createAuditLog({
  actorUserId = null,
  actorEmail = null,
  action,
  resourceType,
  resourceId = null,
  details = null,
}) {
  await query(
    `
      INSERT INTO audit_logs
      (actor_user_id, actor_email, action, resource_type, resource_id, details)
      VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      actorUserId,
      actorEmail,
      action,
      resourceType,
      resourceId == null ? null : String(resourceId),
      details ? JSON.stringify(details) : null,
    ]
  );
}

async function listAuditLogs({ limit = 100, resourceType } = {}) {
  const params = [];
  const where = [];

  if (resourceType) {
    where.push("resource_type = ?");
    params.push(resourceType);
  }
  params.push(limit);

  const { rows, durationMs } = await query(
    `
      SELECT
        id,
        actor_user_id AS actorUserId,
        actor_email AS actorEmail,
        action,
        resource_type AS resourceType,
        resource_id AS resourceId,
        details,
        created_at AS createdAt
      FROM audit_logs
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY created_at DESC
      LIMIT ?
    `,
    params
  );

  return {
    data: rows.map((row) => ({
      ...row,
      details: row.details ? JSON.parse(row.details) : null,
    })),
    durationMs,
  };
}

module.exports = {
  createAuditLog,
  listAuditLogs,
};
