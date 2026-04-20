const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const { OAuth2Client } = require("google-auth-library");
const env = require("../config/env");
const { query } = require("../db/pool");

const googleClient = new OAuth2Client();

function sanitizeUser(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    googleId: row.google_id || null,
    avatarUrl: row.avatar_url || null,
    role: row.role,
    isActive: Boolean(row.is_active),
    createdAt: row.created_at,
  };
}

function signAccessToken(user) {
  return jwt.sign(
    { sub: String(user.id), role: user.role, email: user.email, name: user.name },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN }
  );
}

async function registerUser({ name, email, password, role = "user" }) {
  const normalizedEmail = email.toLowerCase().trim();
  const existing = await query(`SELECT id FROM users WHERE email = ? LIMIT 1`, [normalizedEmail]);
  if (existing.rows.length) {
    const error = new Error("E-mail ja cadastrado.");
    error.status = 409;
    error.publicMessage = "E-mail ja cadastrado.";
    throw error;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const result = await query(
    `
      INSERT INTO users (name, email, password_hash, role)
      VALUES (?, ?, ?, ?)
    `,
    [name.trim(), normalizedEmail, passwordHash, role]
  );

  const userRow = await query(`SELECT * FROM users WHERE id = ? LIMIT 1`, [result.rows.insertId]);
  const user = sanitizeUser(userRow.rows[0]);
  const accessToken = signAccessToken(user);
  return { user, accessToken };
}

async function loginUser({ email, password }) {
  const normalizedEmail = email.toLowerCase().trim();
  const userResult = await query(
    `
      SELECT *
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [normalizedEmail]
  );
  if (!userResult.rows.length) {
    const error = new Error("Credenciais invalidas.");
    error.status = 401;
    error.publicMessage = "Credenciais invalidas.";
    throw error;
  }

  const row = userResult.rows[0];
  const ok = await bcrypt.compare(password, row.password_hash);
  if (!ok || !row.is_active) {
    const error = new Error("Credenciais invalidas.");
    error.status = 401;
    error.publicMessage = "Credenciais invalidas.";
    throw error;
  }

  const user = sanitizeUser(row);
  const accessToken = signAccessToken(user);
  return { user, accessToken };
}

async function getUserById(id) {
  const result = await query(`SELECT * FROM users WHERE id = ? LIMIT 1`, [id]);
  if (!result.rows.length) return null;
  return sanitizeUser(result.rows[0]);
}

function verifyToken(token) {
  return jwt.verify(token, env.JWT_SECRET);
}

function mapGoogleVerifyError(error) {
  const message = String(error?.message || "");
  const lower = message.toLowerCase();

  if (lower.includes("token used too late") || lower.includes("expired")) {
    const wrapped = new Error("Credencial Google expirada.");
    wrapped.status = 401;
    wrapped.publicMessage = "Sua sessão Google expirou. Tente novamente.";
    return wrapped;
  }
  if (lower.includes("wrong recipient") || lower.includes("audience")) {
    const wrapped = new Error("Credencial Google para outro client ID.");
    wrapped.status = 401;
    wrapped.publicMessage = "Client ID OAuth inconsistente entre frontend e backend.";
    return wrapped;
  }
  const wrapped = new Error("Credencial Google invalida.");
  wrapped.status = 401;
  wrapped.publicMessage = "Nao foi possivel validar sua conta Google.";
  return wrapped;
}

async function loginOrRegisterWithGoogleCredential(
  credential,
  {
    googleAccessToken = null,
    googleRefreshToken = null,
    googleTokenExpiresAt = null,
  } = {}
) {
  if (!env.GOOGLE_CLIENT_ID) {
    const error = new Error("GOOGLE_CLIENT_ID nao configurado no backend.");
    error.status = 500;
    error.publicMessage = "Login Google indisponivel no momento.";
    throw error;
  }

  let ticket;
  try {
    ticket = await googleClient.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
  } catch (error) {
    throw mapGoogleVerifyError(error);
  }

  const payload = ticket.getPayload();
  if (!payload?.email || !payload.email_verified) {
    const error = new Error("Conta Google invalida ou sem e-mail verificado.");
    error.status = 401;
    error.publicMessage = "Nao foi possivel validar sua conta Google.";
    throw error;
  }

  const normalizedEmail = payload.email.toLowerCase().trim();
  const googleId = payload.sub || null;
  const avatarUrl = payload.picture || null;
  const tokenExpiresAt =
    googleTokenExpiresAt ||
    (payload.exp ? new Date(Number(payload.exp) * 1000).toISOString().slice(0, 19).replace("T", " ") : null);

  console.info("[auth-google] token validado", {
    email: normalizedEmail,
    googleId,
    hasPicture: Boolean(avatarUrl),
  });
  const userResult = await query(
    `
      SELECT *
      FROM users
      WHERE email = ?
      LIMIT 1
    `,
    [normalizedEmail]
  );

  let row = userResult.rows[0];
  let isNewUser = false;

  if (!row) {
    isNewUser = true;
    const generatedSecret = crypto.randomBytes(24).toString("hex");
    const passwordHash = await bcrypt.hash(generatedSecret, 10);
    const insert = await query(
      `
        INSERT INTO users (name, email, password_hash, role, is_active)
        VALUES (?, ?, ?, 'user', 1)
      `,
      [payload.name || normalizedEmail.split("@")[0], normalizedEmail, passwordHash]
    );
    const inserted = await query(`SELECT * FROM users WHERE id = ? LIMIT 1`, [
      insert.rows.insertId,
    ]);
    row = inserted.rows[0];
  } else if (!row.is_active) {
    const error = new Error("Usuario inativo.");
    error.status = 401;
    error.publicMessage = "Conta inativa. Contate o suporte.";
    throw error;
  }

  await query(
    `
      UPDATE users
      SET
        name = ?,
        google_id = ?,
        avatar_url = ?,
        access_token = ?,
        refresh_token = COALESCE(?, refresh_token),
        token_expires_at = ?
      WHERE id = ?
    `,
    [
      payload.name || row.name,
      googleId,
      avatarUrl,
      googleAccessToken || credential,
      googleRefreshToken,
      tokenExpiresAt,
      row.id,
    ]
  );

  if (payload.name && payload.name !== row.name) {
    row.name = payload.name;
  }
  row.google_id = googleId;
  row.avatar_url = avatarUrl;

  const user = sanitizeUser(row);
  const accessToken = signAccessToken(user);
  return { user, accessToken, isNewUser };
}

module.exports = {
  registerUser,
  loginUser,
  getUserById,
  verifyToken,
  loginOrRegisterWithGoogleCredential,
};
