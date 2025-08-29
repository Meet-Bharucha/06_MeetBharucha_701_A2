const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bodyParser = require("body-parser");
const path = require("path");

const Category = require("./models/Category");
const Product = require("./models/Product");
const Cart = require("./models/Cart");

const app = express();
app.use(cors());
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname, "public")));

// ✅ Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/shopping_cart", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
}).then(() => console.log("MongoDB connected"))
  .catch(err => console.error(err));

/* ------------------- ADMIN ROUTES ------------------- */

// Add new category
app.post("/admin/category", async (req, res) => {
  const category = new Category(req.body);
  await category.save();
  res.json(category);
});

// Add new product
app.post("/admin/product", async (req, res) => {
  const product = new Product(req.body);
  await product.save();
  res.json(product);
});

/* ------------------- USER ROUTES ------------------- */

// Get all categories
app.get("/categories", async (req, res) => {
  const categories = await Category.find();
  res.json(categories);
});

// Get products by category
app.get("/products/:catId", async (req, res) => {
  const products = await Product.find({ categoryId: req.params.catId });
  res.json(products);
});

// Add to cart
app.post("/cart", async (req, res) => {
  const { productId, quantity } = req.body;

  // Check if already in cart
  let item = await Cart.findOne({ productId });
  if (item) {
    item.quantity += quantity;
    await item.save();
  } else {
    item = new Cart({ productId, quantity });
    await item.save();
  }

  res.json({ message: "Added to cart", item });
});

// View cart
app.get("/cart", async (req, res) => {
  const cart = await Cart.find().populate("productId");
  res.json(cart);
});

// Remove from cart
app.delete("/cart/:id", async (req, res) => {
  await Cart.findByIdAndDelete(req.params.id);
  res.json({ message: "Removed from cart" });
});

app.listen(3000, () => console.log("✅ Server running at http://localhost:3000"));
