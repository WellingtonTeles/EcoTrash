const nodemailer = require("nodemailer");
const env = require("../config/env");

let cachedTransporter = null;

function canSendEmail() {
  return Boolean(
    env.SMTP_HOST &&
      env.SMTP_PORT &&
      env.SMTP_USER &&
      env.SMTP_PASS &&
      env.ADMIN_NOTIFY_EMAIL
  );
}

function getTransporter() {
  if (!canSendEmail()) return null;
  if (cachedTransporter) return cachedTransporter;

  cachedTransporter = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: Boolean(env.SMTP_SECURE),
    auth: {
      user: env.SMTP_USER,
      pass: env.SMTP_PASS,
    },
  });
  return cachedTransporter;
}

async function notifyAdminNewPendingPoint({ point, actor }) {
  const transporter = getTransporter();
  const message = `Novo ponto pendente: ${point.name} (${point.address})`;

  if (!transporter) {
    console.log("[notify-admin] SMTP nao configurado. Evento registrado:", message);
    return { sent: false, reason: "smtp_not_configured" };
  }

  await transporter.sendMail({
    from: env.SMTP_FROM || env.SMTP_USER,
    to: env.ADMIN_NOTIFY_EMAIL,
    subject: "EcoTrash: novo ponto aguardando aprovacao",
    text: [
      "Um novo ponto foi cadastrado e aguarda aprovacao.",
      "",
      `Nome: ${point.name}`,
      `Endereco: ${point.address}`,
      `Categorias: ${(point.categories || []).join(", ")}`,
      `Criado por: ${actor?.email || actor?.id || "usuario autenticado"}`,
    ].join("\n"),
  });

  return { sent: true };
}

module.exports = {
  notifyAdminNewPendingPoint,
};
