import { Router } from "express";
import fs from "node:fs/promises";
import path from "node:path";
import { withLock } from "../utils/fileLock";

const router = Router();
const ordersPath = path.resolve(process.cwd(), "src/data/orders.json");
const productsPath = path.resolve(process.cwd(), "src/data/products.json");
const MAX_STOCK_PER_ITEM = 5;

class HttpError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

interface OrderItemInput {
  productId: string;
  name: string;
  price: number;
  unit: string;
  quantity: number;
  image?: string;
}

interface ProductRecord {
  id: string;
  name?: string;
  stock: number;
  inStock: boolean;
  [key: string]: unknown;
}

export interface OrderRecord {
  id: string;
  userId: string;
  createdAt: string;
  status: string;
  items: OrderItemInput[];
  shipping: {
    address: string;
    phone: string;
    pinCode: string;
  };
  paymentMethod: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
}

async function readOrders(): Promise<OrderRecord[]> {
  try {
    const raw = await fs.readFile(ordersPath, "utf-8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

async function readProducts(): Promise<ProductRecord[]> {
  const raw = await fs.readFile(productsPath, "utf-8");
  const parsed = JSON.parse(raw);
  return Array.isArray(parsed) ? parsed : [];
}

router.get("/", async (req, res) => {
  try {
    const orders = await readOrders();
    const userId =
      typeof req.query.userId === "string" ? req.query.userId.trim() : "";

    const filtered = userId
      ? orders.filter((order) => String(order.userId) === userId)
      : orders;

    return res.json({ orders: filtered });
  } catch (error) {
    console.error("Failed to fetch orders:", error);
    return res.status(500).json({ message: "Unable to load orders." });
  }
});

router.post("/", async (req, res) => {
  try {
    const {
      userId,
      items,
      address,
      phone,
      pinCode,
      paymentMethod,
      subtotal,
      deliveryFee,
      total,
    } = req.body as {
      userId?: string | null;
      items?: OrderItemInput[];
      address?: string;
      phone?: string;
      pinCode?: string;
      paymentMethod?: string;
      subtotal?: number;
      deliveryFee?: number;
      total?: number;
    };

    const cleanAddress = (address ?? "").trim();
    const cleanPhone = (phone ?? "").trim();
    const cleanPin = (pinCode ?? "").trim();
    const cleanPayment = (paymentMethod ?? "").trim();

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: "Your cart is empty." });
    }
    if (!cleanAddress || !cleanPhone || !cleanPin || !cleanPayment) {
      return res.status(400).json({
        message: "Please fill address, phone, pin code, and payment method.",
      });
    }

    const newOrder = await withLock(async () => {
      const products = await readProducts();

      // Validate stock for all items before mutating anything
      for (const item of items) {
        const qty = Math.floor(Number(item.quantity));
        if (!item.productId || !Number.isFinite(qty) || qty < 1) {
          throw new HttpError(400, "Invalid item quantity in cart.");
        }
        if (qty > MAX_STOCK_PER_ITEM) {
          throw new HttpError(
            400,
            `Maximum ${MAX_STOCK_PER_ITEM} units allowed per item.`
          );
        }

        const product = products.find((p) => p.id === item.productId);
        if (!product) {
          throw new HttpError(
            404,
            `Product not found: ${item.name || item.productId}`
          );
        }

        const availableStock = Math.min(
          MAX_STOCK_PER_ITEM,
          Math.max(0, Number(product.stock ?? 0))
        );

        if (!product.inStock || availableStock < qty) {
          throw new HttpError(
            400,
            `Only ${availableStock} left for ${product.name || item.name}.`
          );
        }
      }

      // Deduct ordered quantities from products.json
      for (const item of items) {
        const qty = Math.floor(Number(item.quantity));
        const product = products.find((p) => p.id === item.productId)!;
        const currentStock = Math.min(
          MAX_STOCK_PER_ITEM,
          Math.max(0, Number(product.stock ?? 0))
        );
        const nextStock = Math.max(0, currentStock - qty);
        product.stock = nextStock;
        product.inStock = nextStock > 0;
      }

      const normalizedItems: OrderItemInput[] = items.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: Number(item.price),
        unit: item.unit,
        quantity: Math.floor(Number(item.quantity)),
        image: item.image,
      }));

      const calculatedSubtotal = normalizedItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
      );
      const calculatedDelivery =
        calculatedSubtotal === 0 || calculatedSubtotal >= 999 ? 0 : 79;
      const calculatedTotal = calculatedSubtotal + calculatedDelivery;

      const createdOrder: OrderRecord = {
        id: `FW-${Date.now().toString().slice(-6)}-${Math.floor(
          100 + Math.random() * 900
        )}`,
        userId: userId && String(userId).trim() ? String(userId).trim() : "guest",
        createdAt: new Date().toISOString(),
        status: "Confirmed",
        items: normalizedItems,
        shipping: {
          address: cleanAddress,
          phone: cleanPhone,
          pinCode: cleanPin,
        },
        paymentMethod: cleanPayment,
        subtotal: Number.isFinite(Number(subtotal))
          ? Number(subtotal)
          : calculatedSubtotal,
        deliveryFee: Number.isFinite(Number(deliveryFee))
          ? Number(deliveryFee)
          : calculatedDelivery,
        total: Number.isFinite(Number(total))
          ? Number(total)
          : calculatedTotal,
      };

      const existingOrders = await readOrders();
      existingOrders.unshift(createdOrder);

      await fs.writeFile(
        productsPath,
        JSON.stringify(products, null, 2),
        "utf-8"
      );
      await fs.writeFile(
        ordersPath,
        JSON.stringify(existingOrders, null, 2),
        "utf-8"
      );

      return createdOrder;
    });

    return res.status(201).json({ order: newOrder });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Order creation failed:", error);
    return res.status(500).json({ message: "Could not complete your order." });
  }
});

router.patch("/:orderId/cancel", async (req, res) => {
  try {
    const { orderId } = req.params;
    const cleanOrderId = String(orderId ?? "").trim();

    if (!cleanOrderId) {
      return res.status(400).json({ message: "Order ID is required." });
    }

    const updatedOrder = await withLock(async () => {
      const orders = await readOrders();
      const orderIndex = orders.findIndex((o) => o.id === cleanOrderId);

      if (orderIndex === -1) {
        throw new HttpError(404, "Order not found.");
      }

      const targetOrder = orders[orderIndex];

      if (targetOrder.status === "Cancelled") {
        throw new HttpError(400, "Order is already cancelled.");
      }

      const products = await readProducts();

      // Restore ordered quantities back into products.json (capped at MAX_STOCK_PER_ITEM)
      for (const item of targetOrder.items) {
        const qty = Math.max(0, Math.floor(Number(item.quantity ?? 0)));
        const product = products.find((p) => p.id === item.productId);
        if (product && qty > 0) {
          const currentStock = Math.max(0, Number(product.stock ?? 0));
          const restoredStock = Math.min(
            MAX_STOCK_PER_ITEM,
            currentStock + qty
          );
          product.stock = restoredStock;
          product.inStock = restoredStock > 0;
        }
      }

      const nextOrder: OrderRecord = {
        ...targetOrder,
        status: "Cancelled",
      };
      orders[orderIndex] = nextOrder;

      await fs.writeFile(
        productsPath,
        JSON.stringify(products, null, 2),
        "utf-8"
      );
      await fs.writeFile(
        ordersPath,
        JSON.stringify(orders, null, 2),
        "utf-8"
      );

      return nextOrder;
    });

    return res.json({ order: updatedOrder });
  } catch (error) {
    if (error instanceof HttpError) {
      return res.status(error.status).json({ message: error.message });
    }
    console.error("Failed to cancel order:", error);
    return res.status(500).json({ message: "Could not cancel the order." });
  }
});

export default router;