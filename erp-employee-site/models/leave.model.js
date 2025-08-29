const mongoose = require("mongoose");

const leaveSchema = new mongoose.Schema(
  {
    empId: { type: String, ref: "Employee", required: true, index: true },
    date: { type: Date, required: true },
    reason: { type: String, required: true, trim: true },
    // Admin from Q4 will set this later; employee sees status here
    grant: { type: String, enum: ["Pending", "Yes", "No"], default: "Pending" }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Leave", leaveSchema);
