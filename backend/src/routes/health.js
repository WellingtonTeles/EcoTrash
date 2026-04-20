const express = require("express");
const { testConnection } = require("../db/pool");
const asyncHandler = require("../middleware/async-handler");

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const db = await testConnection();
    res.json({
      status: "ok",
      database: "connected",
      serverTime: db.server_time,
      timestamp: new Date().toISOString(),
    });
  })
);

module.exports = router;
