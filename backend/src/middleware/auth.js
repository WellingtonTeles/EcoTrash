const asyncHandler = require("./async-handler");
const { verifyToken, getUserById } = require("../services/auth-service");

function getTokenFromHeader(header) {
  if (!header) return null;
  const [scheme, token] = header.split(" ");
  if (scheme !== "Bearer" || !token) return null;
  return token;
}

const requireAuth = asyncHandler(async (req, res, next) => {
  const token = getTokenFromHeader(req.headers.authorization);
  if (!token) {
    return res.status(401).json({ error: "Autenticacao obrigatoria." });
  }

  try {
    const payload = verifyToken(token);
    const user = await getUserById(payload.sub);
    if (!user || !user.isActive) {
      return res.status(401).json({ error: "Sessao invalida." });
    }
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Token invalido ou expirado." });
  }
});

function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ error: "Autenticacao obrigatoria." });
  }
  if (req.user.role !== "admin") {
    return res.status(403).json({ error: "Acesso restrito ao administrador." });
  }
  next();
}

module.exports = {
  requireAuth,
  requireAdmin,
};
