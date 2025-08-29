const mongoose = require("mongoose");

const employeeSchema = new mongoose.Schema(
  {
    empId: { type: String, unique: true, required: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    password: { type: String, required: true }, // hashed in Q4
    salary: { type: Number, default: 0 },
    designation: { type: String, default: "Employee" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Employee", employeeSchema);
