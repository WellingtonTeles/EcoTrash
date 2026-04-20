const express = require("express");
const { z } = require("zod");
const asyncHandler = require("../middleware/async-handler");
const { requireAuth } = require("../middleware/auth");
const { loginOrRegisterWithGoogleCredential } = require("../services/auth-service");
const { createAuditLog } = require("../services/audit-service");

const router = express.Router();

const googleSchema = z.object({
  credential: z.string().min(10),
  googleAccessToken: z.string().optional(),
  googleRefreshToken: z.string().optional(),
  googleTokenExpiresAt: z.string().optional(),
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

router.post("/register", (req, res) => {
  res.status(405).json({
    error: "Cadastro por senha desativado. Utilize cadastro via Google.",
  });
});

router.post("/login", (req, res) => {
  res.status(405).json({
    error: "Login por senha desativado. Utilize login via Google.",
  });
});

router.post(
  "/google",
  asyncHandler(async (req, res) => {
    const payload = parseOrThrow(googleSchema, req.body);
    console.info("[auth-route] recebendo autenticacao google", {
      hasCredential: Boolean(payload.credential),
      hasAccessToken: Boolean(payload.googleAccessToken),
      hasRefreshToken: Boolean(payload.googleRefreshToken),
    });
    const { user, accessToken, isNewUser } =
      await loginOrRegisterWithGoogleCredential(payload.credential, {
        googleAccessToken: payload.googleAccessToken || null,
        googleRefreshToken: payload.googleRefreshToken || null,
        googleTokenExpiresAt: payload.googleTokenExpiresAt || null,
      });
    await createAuditLog({
      actorUserId: user.id,
      actorEmail: user.email,
      action: isNewUser ? "USER_REGISTERED_GOOGLE" : "USER_LOGIN_GOOGLE",
      resourceType: "user",
      resourceId: user.id,
      details: { role: user.role, provider: "google" },
    });
    res.json({ data: { user, accessToken, isNewUser } });
  })
);

router.get(
  "/me",
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ data: { user: req.user } });
  })
);

module.exports = router;
