const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const SALT_WORK_FACTOR = 10;

const EmployeeSchema = new mongoose.Schema({
  empId: { type: String, unique: true },
  name: String,
  email: String,
  salary: Number,
  password: { type: String, select: false }
});

EmployeeSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(SALT_WORK_FACTOR);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

module.exports = mongoose.model('Employee', EmployeeSchema);
