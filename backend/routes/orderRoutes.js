import express from "express";
import { randomUUID } from "crypto";
import { readData, writeData } from "../utils/fileStore.js";

const router = express.Router();

const FILE = "orders.json";
const MENU = "menu.json";

const statuses = [
  "Received",
  "Preparing",
  "Out for delivery",
  "Delivered",
  "Cancelled",
];

// READ ALL ORDERS
router.get("/", async (req, res, next) => {
  try {
    const orders = await readData(FILE);

    orders.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

    res.json(orders);
  } catch (error) {
    next(error);
  }
});

// READ SINGLE ORDER
router.get("/:id", async (req, res, next) => {
  try {
    const orders = await readData(FILE);

    const order = orders.find((item) => item.id === req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    res.json(order);
  } catch (error) {
    next(error);
  }
});

// CREATE ORDER
router.post("/", async (req, res, next) => {
  try {
    const { customerName, address, phone, items } = req.body;

    if (
      !customerName?.trim() ||
      !address?.trim() ||
      !/^[0-9]{10}$/.test(phone || "") ||
      !Array.isArray(items) ||
      items.length === 0
    ) {
      return res.status(400).json({
        message: "Enter valid customer details and cart items.",
      });
    }

    const menu = await readData(MENU);

    const orderItems = [];

    for (const cartItem of items) {
      const food = menu.find(
        (item) => item.id === cartItem.foodId && item.available,
      );

      const quantity = Number(cartItem.quantity);

      if (
        !food ||
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > 20
      ) {
        return res.status(400).json({
          message: "Invalid cart items.",
        });
      }

      orderItems.push({
        foodId: food.id,
        name: food.name,
        price: food.price,
        quantity,
        image: food.image || "/images/food-placeholder.jpg",
      });
    }

    const newOrder = {
      id: randomUUID(),
      customerName: customerName.trim(),
      address: address.trim(),
      phone,
      items: orderItems,
      total: orderItems.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0,
      ),
      status: "Received",
      createdAt: new Date().toISOString(),
    };

    const orders = await readData(FILE);

    orders.push(newOrder);

    await writeData(FILE, orders);

    res.status(201).json(newOrder);
  } catch (error) {
    next(error);
  }
});

// UPDATE ORDER STATUS
router.patch("/:id/status", async (req, res, next) => {
  try {
    const orders = await readData(FILE);

    const order = orders.find((item) => item.id === req.params.id);

    if (!order) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    if (!statuses.includes(req.body.status)) {
      return res.status(400).json({
        message: "Invalid order status",
      });
    }

    order.status = req.body.status;

    await writeData(FILE, orders);

    res.json(order);
  } catch (error) {
    next(error);
  }
});

// DELETE ORDER
router.delete("/:id", async (req, res, next) => {
  try {
    const orders = await readData(FILE);

    const updatedOrders = orders.filter((item) => item.id !== req.params.id);

    if (updatedOrders.length === orders.length) {
      return res.status(404).json({
        message: "Order not found",
      });
    }

    await writeData(FILE, updatedOrders);

    res.json({
      message: "Order deleted successfully",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
