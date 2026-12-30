import express from "express";
import cors from "cors";
import menuRoutes from "./routes/menuRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";

const app = express();
app.use(cors({ origin: ["https://crave-cart-iqgm-eta.vercel.app/api"], methods: ["GET","POST","PUT","PATCH","DELETE"] }));
app.use(express.json());

app.get("/", (req, res) => res.send("CraveCart API is running 🍔"));
app.use("/api/menu", menuRoutes);
app.use("/api/orders", orderRoutes);
app.use("/images", express.static("public/images"));

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ message: "Something went wrong on the server." });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`CraveCart API running at http://localhost:${PORT}`));
