const router = require("express").Router();
const auth = require("../middleware/auth");
const Leave = require("../models/leave.model");

// POST /api/leave
router.post("/leave", auth, async (req, res) => {
  const { date, reason } = req.body;
  if (!date || !reason)
    return res.status(400).json({ message: "date and reason required" });

  const leave = await Leave.create({
    empId: req.user.empId,
    date: new Date(date),
    reason
  });

  res.status(201).json(leave);
});

// GET /api/leave
router.get("/leave", auth, async (req, res) => {
  const leaves = await Leave.find({ empId: req.user.empId }).sort({ createdAt: -1 });
  res.json(leaves);
});

module.exports = router;
