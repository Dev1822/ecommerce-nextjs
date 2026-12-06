import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

const productsPath = path.join(__dirname, "product.json");
const products = JSON.parse(fs.readFileSync(productsPath, "utf-8"));

app.get("/products", (req, res) => {
  const { category, subCategory, search, sort } = req.query;
  const page = Math.max(1, Number.parseInt(String(req.query.page || "1"), 10) || 1);
  const limit = Math.max(
    1,
    Math.min(50, Number.parseInt(String(req.query.limit || "12"), 10) || 12)
  );

  let filtered = products;

  if (category) {
    const cat = String(category).toLowerCase();
    filtered = filtered.filter((p) => p.category.toLowerCase() === cat);
  }

  if (subCategory) {
    const sub = String(subCategory).toLowerCase();
    filtered = filtered.filter((p) => p.subCategory.toLowerCase() === sub);
  }

  if (search) {
    const q = String(search).toLowerCase();
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.subCategory.toLowerCase().includes(q)
    );
  }

  if (sort === "price") {
    filtered = [...filtered].sort((a, b) => a.price - b.price);
  }

  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));
  const currentPage = Math.min(page, totalPages);
  const start = (currentPage - 1) * limit;
  const items = filtered.slice(start, start + limit);

  res.json({
    products: items,
    pagination: {
      page: currentPage,
      limit,
      totalItems,
      totalPages,
      hasNextPage: currentPage < totalPages,
      hasPrevPage: currentPage > 1,
    },
  });
});

app.get("/products/:id", (req, res) => {
  const product = products.find((p) => p.id === req.params.id);

  if (!product) {
    return res.status(404).json({ message: "Product not found" });
  }

  return res.json(product);
});

app.listen(PORT, () => {
  console.log(`Express API running on http://localhost:${PORT}`);
});
