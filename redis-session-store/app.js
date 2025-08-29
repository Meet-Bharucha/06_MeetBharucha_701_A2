const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const { createClient } = require("redis");
const connectRedis = require("connect-redis");

const app = express();
app.use(bodyParser.urlencoded({ extended: true }));

const PORT = 3000;

// ---------------- Redis Setup ----------------
let redisClient = createClient({
  legacyMode: true, // Required for connect-redis v6
  socket: {
    host: "127.0.0.1",
    port: 6379,
  },
});

redisClient.on("error", (err) => console.error("❌ Redis Error:", err));
(async () => {
  await redisClient.connect();
  console.log("✅ Redis connected");
})();

// Create Redis Store
const RedisStore = connectRedis(session);

// ---------------- Session Middleware ----------------
app.use(
  session({
    store: new RedisStore({ client: redisClient }),
    secret: "mysecretkey",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 3600000 }, // 1 hour
  })
);

// ---------------- Fake User ----------------
const USER = { username: "admin", password: "1234" };

// ---------------- Routes ----------------
app.get("/", (req, res) => {
  if (req.session.user) return res.redirect("/dashboard");
  res.send(`
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <div class="container mt-5">
    <div class="row justify-content-center">
      <div class="col-md-4">
        <h2 class="text-center">Login</h2>
        <form method="POST" action="/login">
          <div class="mb-3">
            <input class="form-control" name="username" type="text" placeholder="Username" required />
          </div>
          <div class="mb-3">
            <input class="form-control" name="password" type="password" placeholder="Password" required />
          </div>
          <button type="submit" class="btn btn-primary w-100">Login</button>
        </form>
      </div>
    </div>
  </div>
  `);
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;
  if (username === USER.username && password === USER.password) {
    req.session.user = username;
    return res.redirect("/dashboard");
  }
  res.send(`
    <p class="text-danger">Invalid Credentials</p>
    <a href="/">Try Again</a>
  `);
});

// Middleware to protect routes
function authMiddleware(req, res, next) {
  if (req.session.user) return next();
  res.redirect("/");
}

app.get("/dashboard", authMiddleware, (req, res) => {
  res.send(`
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.0/dist/css/bootstrap.min.css" rel="stylesheet">
  <div class="container mt-5 text-center">
    <h2>Welcome, <span class="text-success">${req.session.user}</span></h2>
    <a class="btn btn-danger mt-3" href="/logout">Logout</a>
  </div>
  `);
});

app.get("/logout", (req, res) => {
  req.session.destroy(() => res.redirect("/"));
});

// ---------------- Start Server ----------------
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
