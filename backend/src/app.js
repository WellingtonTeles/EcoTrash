const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const env = require("./config/env");
const healthRoutes = require("./routes/health");
const categoriesRoutes = require("./routes/categories");
const pointsRoutes = require("./routes/points");
const authRoutes = require("./routes/auth");
const adminRoutes = require("./routes/admin");
const { notFoundHandler, errorHandler } = require("./middleware/error-handler");

const app = express();

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
});

app.use(helmet());
app.use(limiter);
app.use(express.json({ limit: "1mb" }));
app.use(
  cors({
    origin: env.CORS_ORIGIN_LIST,
    credentials: env.CORS_ORIGIN_LIST !== "*",
  })
);
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.json({
    service: "EcoTrash API",
    status: "running",
    docs: "/api/health",
  });
});

app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/categories", categoriesRoutes);
app.use("/api/points", pointsRoutes);
app.use("/api/admin", adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
