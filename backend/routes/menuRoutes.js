import express from "express";
import { randomUUID } from "crypto";
import { readData, writeData } from "../utils/fileStore.js";

const router = express.Router();
const FILE = "menu.json";
const DEFAULT_IMAGE = "/images/food-placeholder.jpg";

// READ ALL FOOD ITEMS
router.get("/", async (req, res, next) => {
  try {
    let items = await readData(FILE);

    const search = (req.query.search || "").toLowerCase();
    const category = req.query.category || "All";

    if (search) {
      items = items.filter((item) => item.name.toLowerCase().includes(search));
    }

    if (category !== "All") {
      items = items.filter((item) => item.category === category);
    }

    res.json(items);
  } catch (error) {
    next(error);
  }
});

// READ SINGLE FOOD ITEM
router.get("/:id", async (req, res, next) => {
  try {
    const items = await readData(FILE);

    const item = items.find((item) => item.id === req.params.id);

    if (!item) {
      return res.status(404).json({
        message: "Food item not found",
      });
    }

    res.json(item);
  } catch (error) {
    next(error);
  }
});

// CREATE FOOD ITEM
router.post("/", async (req, res, next) => {
  try {
    const { name, category, price, description, image } = req.body;

    if (
      !name?.trim() ||
      !category?.trim() ||
      !description?.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        message: "Enter valid food details and price.",
      });
    }

    const items = await readData(FILE);

    const newItem = {
      id: randomUUID(),
      name: name.trim(),
      category: category.trim(),
      price: Number(price),
      description: description.trim(),
      image: image?.trim() || DEFAULT_IMAGE,
      available: true,
    };

    items.push(newItem);

    await writeData(FILE, items);

    res.status(201).json(newItem);
  } catch (error) {
    next(error);
  }
});

// UPDATE FOOD ITEM
router.put("/:id", async (req, res, next) => {
  try {
    const items = await readData(FILE);

    const index = items.findIndex((item) => item.id === req.params.id);

    if (index === -1) {
      return res.status(404).json({
        message: "Food item not found",
      });
    }

    const { name, category, price, description, image, available } = req.body;

    if (
      !name?.trim() ||
      !category?.trim() ||
      !description?.trim() ||
      !Number.isFinite(Number(price)) ||
      Number(price) <= 0
    ) {
      return res.status(400).json({
        message: "Please provide valid food details.",
      });
    }

    items[index] = {
      ...items[index],
      name: name.trim(),
      category: category.trim(),
      price: Number(price),
      description: description.trim(),
      image: image?.trim() || DEFAULT_IMAGE,
      available: available !== false,
    };

    await writeData(FILE, items);

    res.json(items[index]);
  } catch (error) {
    next(error);
  }
});

// DELETE FOOD ITEM
router.delete("/:id", async (req, res, next) => {
  try {
    const items = await readData(FILE);

    const updatedItems = items.filter((item) => item.id !== req.params.id);

    if (updatedItems.length === items.length) {
      return res.status(404).json({
        message: "Food item not found",
      });
    }

    await writeData(FILE, updatedItems);

    res.json({
      message: "Food item deleted successfully",
    });
  } catch (error) {
    next(error);
  }
});

export default router;
