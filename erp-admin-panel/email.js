const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: +process.env.SMTP_PORT,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

async function sendWelcomeEmail(email, empId, password) {
  await transporter.sendMail({
    to: email,
    subject: 'Welcome to ERP System',
    text: `Your login credentials:\nEmployee ID: ${empId}\nPassword: ${password}`
  });
}

module.exports = { sendWelcomeEmail };
