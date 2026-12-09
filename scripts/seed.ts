import fs from "node:fs";
import path from "node:path";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import { serializeMongoProduct } from "../src/lib/serialize-product";
import Product from "../src/models/Product";
import User from "../src/models/User";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let val = trimmed.slice(eqIndex + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

function readProductsJson(): Record<string, unknown>[] {
  const filePath = path.join(process.cwd(), "products.json");
  const raw = fs.readFileSync(filePath, "utf-8").trim();
  const parsed: Record<string, unknown>[] = raw.startsWith("[")
    ? (JSON.parse(raw) as Record<string, unknown>[])
    : raw
        .split(/\r?\n/)
        .filter((line) => line.trim().length > 0)
        .map((line) => JSON.parse(line) as Record<string, unknown>);

  return parsed.map((doc) => {
    if (
      doc._id &&
      typeof doc._id === "object" &&
      "$oid" in (doc._id as Record<string, unknown>)
    ) {
      return {
        ...doc,
        _id: new mongoose.Types.ObjectId(
          String((doc._id as { $oid: string }).$oid)
        ),
      };
    }
    return doc;
  });
}

async function seed() {
  loadEnvLocal();

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment or .env.local");
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB");

  const docs = readProductsJson();
  for (const doc of docs) {
    const serialized = serializeMongoProduct(doc);
    await Product.findOneAndUpdate(
      { _id: doc._id },
      {
        $set: {
          ...doc,
          category: serialized.category,
          subCategory: serialized.subCategory,
          price: serialized.price,
          stock: serialized.stock,
          brand: serialized.brand,
          images: serialized.images,
          variants: serialized.variants,
          isActive: true,
        },
      },
      { upsert: true, new: true }
    );
  }
  console.log(`Seeded ${docs.length} products from products.json`);

  const adminEmail = "admin@novamart.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const adminPassword = await bcrypt.hash("Admin123!", 10);
    await User.create({
      name: "Store Admin",
      email: adminEmail,
      password: adminPassword,
      role: "ADMIN",
    });
    console.log("Created test admin user:", adminEmail);
  } else {
    console.log("Test admin user already exists:", adminEmail);
  }

  const userEmail = "user@novamart.com";
  const existingUser = await User.findOne({ email: userEmail });
  if (!existingUser) {
    const userPassword = await bcrypt.hash("User123!", 10);
    await User.create({
      name: "Test Customer",
      email: userEmail,
      password: userPassword,
      role: "USER",
    });
    console.log("Created test customer user:", userEmail);
  }

  await mongoose.disconnect();
  console.log("Seeding complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
