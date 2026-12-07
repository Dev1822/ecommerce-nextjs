import express from "express";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());

const productsPath = path.join(__dirname, "product.json");
let products = JSON.parse(fs.readFileSync(productsPath, "utf-8"));

function saveProducts() {
  fs.writeFileSync(productsPath, JSON.stringify(products));
}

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

app.post("/products", (req, res) => {
  const { name, description, price, category, stock, imageUrl } = req.body ?? {};
  const maxId = products.reduce(
    (max, item) => Math.max(max, Number.parseInt(item.id, 10) || 0),
    0
  );
  const id = String(maxId + 1);

  const newProduct = {
    id,
    name: String(name),
    description: String(description),
    price: Number(price),
    brand: "NovaMart",
    category: String(category),
    subCategory: "general",
    rating: 4.5,
    images: [String(imageUrl)],
    stock: Number(stock),
    variants: [
      {
        id: `v-${id}-1`,
        name: "Standard",
        color: "Default",
        price: Number(price),
        stock: Number(stock),
      },
    ],
  };

  products.unshift(newProduct);
  saveProducts();

  return res.status(201).json(newProduct);
});

app.put("/products/:id", (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  const { name, description, price, category, stock, imageUrl } = req.body ?? {};
  const existing = products[index];

  const updatedProduct = {
    ...existing,
    name: String(name),
    description: String(description),
    price: Number(price),
    category: String(category),
    stock: Number(stock),
    images: [String(imageUrl)],
  };

  products[index] = updatedProduct;
  saveProducts();

  return res.json(updatedProduct);
});

app.delete("/products/:id", (req, res) => {
  const index = products.findIndex((p) => p.id === req.params.id);

  if (index === -1) {
    return res.status(404).json({ message: "Product not found" });
  }

  const [deleted] = products.splice(index, 1);
  saveProducts();

  return res.json({ deleted });
});

app.listen(PORT, () => {
  console.log(`Express API running on http://localhost:${PORT}`);
});
