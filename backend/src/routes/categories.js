const express = require("express");
const asyncHandler = require("../middleware/async-handler");
const { listCategories } = require("../services/categories-service");

const router = express.Router();

router.get(
  "/",
  asyncHandler(async (req, res) => {
    const { data, durationMs } = await listCategories();
    res.json({
      data,
      meta: { durationMs, total: data.length },
    });
  })
);

module.exports = router;
