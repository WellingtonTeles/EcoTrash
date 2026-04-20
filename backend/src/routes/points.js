const express = require("express");
const { z } = require("zod");
const asyncHandler = require("../middleware/async-handler");
const { requireAuth, requireAdmin } = require("../middleware/auth");
const { createAuditLog } = require("../services/audit-service");
const { notifyAdminNewPendingPoint } = require("../services/notification-service");
const { verifyToken, getUserById } = require("../services/auth-service");
const {
  listPoints,
  getPointById,
  createPoint,
  listPointsByCreator,
  moderatePointStatus,
  updatePoint,
  deletePoint,
} = require("../services/points-service");

const router = express.Router();

const statusEnum = z.enum(["pending", "approved", "rejected"]);

const listSchema = z.object({
  category: z.string().trim().optional(),
  search: z.string().trim().optional(),
  status: statusEnum.optional(),
  lat: z.coerce.number().optional(),
  lng: z.coerce.number().optional(),
  radiusKm: z.coerce.number().positive().max(100).optional(),
  limit: z.coerce.number().int().positive().max(500).optional(),
});

const createSchema = z.object({
  name: z.string().trim().min(3).max(120),
  address: z.string().trim().min(5).max(255),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  openingHours: z.string().trim().max(120).optional().nullable(),
  categorySlugs: z.array(z.string().trim().min(2).max(50)).min(1),
});

const updateSchema = z
  .object({
    name: z.string().trim().min(3).max(120).optional(),
    address: z.string().trim().min(5).max(255).optional(),
    latitude: z.number().min(-90).max(90).optional(),
    longitude: z.number().min(-180).max(180).optional(),
    openingHours: z.string().trim().max(120).optional().nullable(),
    status: statusEnum.optional(),
    categorySlugs: z.array(z.string().trim().min(2).max(50)).optional(),
  })
  .refine((obj) => Object.keys(obj).length > 0, {
    message: "Informe ao menos um campo para atualizar.",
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

async function hasAdminToken(req) {
  const header = req.headers.authorization || "";
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return false;
  try {
    const payload = verifyToken(token);
    const user = await getUserById(payload.sub);
    return user?.role === "admin";
  } catch {
    return false;
  }
}

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const filters = parseOrThrow(listSchema, req.query);
    if (filters.status && filters.status !== "approved") {
      const allowed = await hasAdminToken(req);
      if (!allowed) {
        return res.status(403).json({
          error: "Somente admin pode consultar pontos com status diferente de aprovado.",
        });
      }
    }
    const { data, durationMs } = await listPoints(filters);
    res.json({ data, meta: { durationMs, total: data.length } });
  })
);

router.get(
  "/me/list",
  requireAuth,
  asyncHandler(async (req, res) => {
    const { data, durationMs } = await listPointsByCreator(String(req.user.id));
    res.json({ data, meta: { durationMs, total: data.length } });
  })
);

router.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ error: "ID invalido." });
    }

    const { data, durationMs } = await getPointById(id);
    if (!data) return res.status(404).json({ error: "Ponto nao encontrado." });
    res.json({ data, meta: { durationMs } });
  })
);

router.post(
  "/",
  requireAuth,
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(createSchema, req.body);
    const { data, durationMs } = await createPoint({
      ...payload,
      status: "pending",
      createdBy: String(req.user.id),
    });

    await createAuditLog({
      actorUserId: req.user.id,
      actorEmail: req.user.email,
      action: "POINT_CREATED",
      resourceType: "collection_point",
      resourceId: data.id,
      details: { status: data.status, categories: data.categories },
    });

    await notifyAdminNewPendingPoint({
      point: data,
      actor: req.user,
    });

    res.status(201).json({ data, meta: { durationMs } });
  })
);

router.patch(
  "/:id/approve",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ error: "ID invalido." });
    }
    const { data, durationMs } = await moderatePointStatus(id, {
      status: "approved",
      reviewedBy: String(req.user.id),
    });
    if (!data) return res.status(404).json({ error: "Ponto nao encontrado." });
    await createAuditLog({
      actorUserId: req.user.id,
      actorEmail: req.user.email,
      action: "POINT_APPROVED",
      resourceType: "collection_point",
      resourceId: id,
      details: { status: "approved" },
    });
    res.json({ data, meta: { durationMs } });
  })
);

router.patch(
  "/:id/reject",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ error: "ID invalido." });
    }
    const { data, durationMs } = await moderatePointStatus(id, {
      status: "rejected",
      reviewedBy: String(req.user.id),
    });
    if (!data) return res.status(404).json({ error: "Ponto nao encontrado." });
    await createAuditLog({
      actorUserId: req.user.id,
      actorEmail: req.user.email,
      action: "POINT_REJECTED",
      resourceType: "collection_point",
      resourceId: id,
      details: { status: "rejected" },
    });
    res.json({ data, meta: { durationMs } });
  })
);

router.put(
  "/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ error: "ID invalido." });
    }

    const payload = parseOrThrow(updateSchema, req.body);
    const { data, durationMs } = await updatePoint(id, payload);
    if (!data) return res.status(404).json({ error: "Ponto nao encontrado." });
    res.json({ data, meta: { durationMs } });
  })
);

router.delete(
  "/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id) || id <= 0) {
      return res.status(400).json({ error: "ID invalido." });
    }
    const result = await deletePoint(id);
    if (!result.deleted) {
      return res.status(404).json({ error: "Ponto nao encontrado." });
    }
    res.status(204).send();
  })
);

module.exports = router;
