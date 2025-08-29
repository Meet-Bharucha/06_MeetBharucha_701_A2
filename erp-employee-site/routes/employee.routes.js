const router = require("express").Router();
const auth = require("../middleware/auth");
const Employee = require("../models/employee.model");

// GET /api/profile
router.get("/profile", auth, async (req, res) => {
  const emp = await Employee.findOne(
    { empId: req.user.empId },
    "-password -__v"
  );
  if (!emp) return res.status(404).json({ message: "Employee not found" });
  res.json(emp);
});

module.exports = router;
