import { Router } from "express";
import { requireAuth } from "../../middleware/auth";
import * as checkoutController from "../../controllers/customer/checkout";

export const customerCheckoutRouter = Router();

// Public callback from Khalti
customerCheckoutRouter.get("/checkout/verify", checkoutController.verifyKhalti);

customerCheckoutRouter.use(requireAuth);

customerCheckoutRouter.post("/checkout/create-session", checkoutController.createSession);
customerCheckoutRouter.post("/checkout/confirm", checkoutController.confirmCheckout);
