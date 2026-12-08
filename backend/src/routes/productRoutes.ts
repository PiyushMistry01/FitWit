import { Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";

const router = Router();
const productsPath = path.resolve(process.cwd(), "src/data/products.json");

interface ProductRecord {
  id: string;
  stock: number;
  inStock: boolean;
  [key: string]: unknown;
}

router.get("/", async (req, res) => {
  try {
    const raw = await fs.readFile(productsPath, "utf-8");
    let products = JSON.parse(raw);

    const group = typeof req.query.group === "string" ? req.query.group.trim() : "";
    const category =
      typeof req.query.category === "string" ? req.query.category.trim() : "";

    if (group && group !== "All") {
      products = products.filter(
        (item: { group: string }) =>
          item.group.toLowerCase() === group.toLowerCase()
      );
    }

    if (category && category !== "All") {
      products = products.filter(
        (item: { category: string }) =>
          item.category.toLowerCase() === category.toLowerCase()
      );
    }

    return res.json({ products });
  } catch (error) {
    console.error("Failed to read products:", error);
    return res.status(500).json({ message: "Unable to load products." });
  }
});


export default router;