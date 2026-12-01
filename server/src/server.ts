import "dotenv/config";
import express from "express";
import { connectDB } from "./db";
import cors from "cors";
import morgan from "morgan";
import { ok } from "./utils/envelope";
import { notFound } from "./middleware/notFound";
import { errorHandler } from "./middleware/errorhandler";
import { clerkMiddleware } from "@clerk/express";
import { authRouter } from "./routes/auth/auth.routes";
import { adminProductRouter } from "./routes/admin/product.routes";
import { customerProductRouter } from "./routes/customer/product.routes";
import { customerAddressRouter } from "./routes/customer/address.routes";
import { adminPromoRouter } from "./routes/admin/promo.routes";
import { customerPromoRouter } from "./routes/customer/promo.routes";
import { customerCartWishlistRouter } from "./routes/customer/cart-wishlist.routes";
import { customerCheckoutRouter } from "./routes/customer/checkout.routes";
import { customerOrderRouter } from "./routes/customer/orders.routes";
import { customerCheckoutWithPointsRouter } from "./routes/customer/checkout-with-points.routes";
import { adminOrderRouter } from "./routes/admin/orders.routes";
import { adminSettingsRouter } from "./routes/admin/settings.routes";
import { adminDashboardRouter } from "./routes/admin/dashboard.routes";
import { customerHomeRouter } from "./routes/customer/home.routes";

async function mainEntryFunction() {
  const app = express();

  // 1. Health check (No middleware, no hangs)
  app.get("/health", (_req, res) => {
    res.status(200).send("OK");
  });

  // 2. Logging
  app.use(morgan("dev"));
  app.use((req, _res, next) => {
    console.log(`[RAW REQUEST] ${req.method} ${req.url}`);
    next();
  });

  const origins = process.env.CORS_ORIGINS
    ? process.env.CORS_ORIGINS.split(",").map((origin) => origin.trim())
    : "http://localhost:5173";

  // 3. Security & Parsing
  app.use(
    cors({
      origin: origins,
      credentials: true,
    })
  );

  app.use(express.json());

  // 4. Auth (Potential Hang Point)
  console.log("Loading Clerk Middleware...");
  app.use(clerkMiddleware());

  // auth routes
  app.use("/auth", authRouter);

  // customer routes
  app.use("/customer", customerHomeRouter);
  app.use("/customer", customerProductRouter);
  app.use("/customer", customerAddressRouter);
  app.use("/customer", customerPromoRouter);
  app.use("/customer", customerCartWishlistRouter);
  app.use("/customer", customerCheckoutRouter);
  app.use("/customer", customerCheckoutWithPointsRouter);
  app.use("/customer", customerOrderRouter);

  // admin routes
  app.use("/admin", adminProductRouter);
  app.use("/admin", adminPromoRouter);
  app.use("/admin", adminOrderRouter);
  app.use("/admin", adminSettingsRouter);
  app.use("/admin", adminDashboardRouter);

  app.use(notFound);
  app.use(errorHandler);

  const port = 8001;

  app.listen(port, () => {
    console.log(`Server is now listening to port ${port}`);
    connectDB().catch(err => {
      console.error("Delayed DB Connection Error:", err);
    });
  });
}

mainEntryFunction().catch((err) => {
  console.error("failed to start", err);
  process.exit(1);
});
