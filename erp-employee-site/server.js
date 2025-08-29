require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const path = require("path");
const cors = require("cors");
const morgan = require("morgan");

const app = express();

// DB
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("Mongo connected"))
  .catch((e) => {
    console.error("Mongo error", e.message);
    process.exit(1);
  });

// Middleware
app.use(morgan("dev"));
app.use(cors()); // front-end files served by same server; OK to keep
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static (JAM stack)
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.use("/api", require("./routes/auth.routes"));
app.use("/api", require("./routes/employee.routes"));
app.use("/api", require("./routes/leave.routes"));

// Fallback to login
app.use((req, res) => {
  res.sendFile(path.join(__dirname, "public", "login.html"));
});


const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
