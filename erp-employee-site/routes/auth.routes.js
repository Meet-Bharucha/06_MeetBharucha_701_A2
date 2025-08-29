const router = require("express").Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const Employee = require("../models/employee.model");

// POST /api/login
router.post("/login", async (req, res) => {
  try {
    const { empId, password } = req.body;
    if (!empId || !password) {
      return res.status(400).json({ message: "empId and password required" });
    }

    const emp = await Employee.findOne({ empId });
    if (!emp) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, emp.password);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { id: emp._id, empId: emp.empId, name: emp.name },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES || "1d" }
    );

    res.json({
      token,
      employee: {
        empId: emp.empId,
        name: emp.name,
        email: emp.email,
        designation: emp.designation
      }
    });
  } catch (e) {
    res.status(500).json({ message: "Login error", error: e.message });
  }
});

module.exports = router;
