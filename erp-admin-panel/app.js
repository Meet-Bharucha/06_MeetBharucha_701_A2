const express = require('express');
const session = require('express-session');
const mongoose = require('mongoose');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt'); // For future password hashing
require('dotenv').config();

const Employee = require('./models/Employee');
const { sendWelcomeEmail } = require('./email');
const crypto = require('crypto');

const app = express();
app.set('view engine', 'ejs');
app.use(bodyParser.urlencoded({ extended: true }));

app.use(session({
  secret: process.env.SESSION_SECRET || 'supersecret',
  resave: false,
  saveUninitialized: false
}));

// Load admin credentials from env
const ADMIN = {
  username: process.env.ADMIN_USERNAME,
  password: process.env.ADMIN_PASSWORD
};

function requireAdmin(req, res, next) {
  if (req.session && req.session.admin) next();
  else res.redirect('/login');
}

// Connect to MongoDB
mongoose.connect('mongodb://127.0.0.1:27017/erp', { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

// Routes

app.get('/login', (req, res) => res.render('login', { error: null }));

app.post('/login', (req, res) => {
  const { username, password } = req.body;

  // Simple check (in production, hash and compare!)
  if (username === ADMIN.username && password === ADMIN.password) {
    req.session.admin = true;
    res.redirect('/employees');
  } else {
    res.render('login', { error: 'Invalid credentials' });
  }
});

app.get('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) console.error(err);
    res.redirect('/login');
  });
});

// LIST EMPLOYEES
app.get('/employees', requireAdmin, async (req, res) => {
  const employees = await Employee.find();
  res.render('employees', { employees });
});

// SHOW NEW EMPLOYEE FORM
app.get('/employees/new', requireAdmin, (req, res) => res.render('employee_form', { employee: {}, error: null }));

// CREATE EMPLOYEE
app.post('/employees', requireAdmin, async (req, res) => {
  try {
    const { name, email, salary } = req.body;
    const empId = 'EMP' + crypto.randomBytes(3).toString('hex').toUpperCase();
    const rawPassword = crypto.randomBytes(4).toString('hex');

    const employee = new Employee({ empId, name, email, salary, password: rawPassword });
    await employee.save();

    await sendWelcomeEmail(email, empId, rawPassword);

    res.redirect('/employees');
  } catch (error) {
    res.render('employee_form', { employee: req.body, error: error.message });
  }
});

// DELETE EMPLOYEE
app.post('/employees/:id/delete', requireAdmin, async (req, res) => {
  await Employee.findByIdAndDelete(req.params.id);
  res.redirect('/employees');
});

// SHOW EDIT EMPLOYEE FORM
app.get('/employees/:id/edit', requireAdmin, async (req, res) => {
  const employee = await Employee.findById(req.params.id);
  if (!employee) return res.redirect('/employees');
  res.render('employee_form', { employee, error: null });
});

// UPDATE EMPLOYEE
app.post('/employees/:id', requireAdmin, async (req, res) => {
  const { name, email, salary } = req.body;
  await Employee.findByIdAndUpdate(req.params.id, { name, email, salary });
  res.redirect('/employees');
});

// Start server
app.listen(3000, () => {
  console.log('Server running at http://localhost:3000');
});
