const express = require("express");
const { z } = require("zod");
const asyncHandler = require("../middleware/async-handler");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { listPoints } = require("../services/points-service");
const { listAuditLogs } = require("../services/audit-service");

const router = express.Router();

const auditQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(500).optional(),
  resourceType: z.string().trim().optional(),
});

function parseOrThrow(schema, data) {
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    const error = new Error(parsed.error.issues.map((i) => i.message).join("; "));
    error.status = 400;
    error.publicMessage = "Payload invalido.";
    throw error;
  }
  return parsed.data;
}

router.get(
  "/pending-points",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const { data, durationMs } = await listPoints({ status: "pending", limit: 500 });
    res.json({ data, meta: { durationMs, total: data.length } });
  })
);

router.get(
  "/audit-logs",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const queryPayload = parseOrThrow(auditQuerySchema, req.query);
    const { data, durationMs } = await listAuditLogs(queryPayload);
    res.json({ data, meta: { durationMs, total: data.length } });
  })
);

module.exports = router;
