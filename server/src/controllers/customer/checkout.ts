import { type Request, type Response } from "express";
import { asyncHandler } from "../../utils/asyncHandler";
import { ok } from "../../utils/envelope";
import { getDbUserFromReq } from "../../middleware/auth";
import { requireText } from "../../utils/helpers";
import * as checkoutService from "../../services/customer/checkout";

export const createSession = asyncHandler(async (req: Request, res: Response) => {
  const dbUser = await getDbUserFromReq(req);
  const addressId = String(req.body.addressId || "").trim();
  const promoCode = String(req.body.promoCode || "").trim().toUpperCase();

  requireText(addressId, "Address is required");

  const data = await checkoutService.createSession(
    String(dbUser._id),
    addressId,
    promoCode
  );

  res.json(ok(data));
});

export const confirmCheckout = asyncHandler(async (req: Request, res: Response) => {
  const dbUser = await getDbUserFromReq(req);
  const pidx = String(req.body.pidx || "").trim();

  requireText(pidx, "pidx is required");

  const data = await checkoutService.confirmCheckout(
    pidx,
    String(dbUser._id)
  );

  res.json(ok(data));
});

// Kept for backwards compatibility: if Khalti ever returns to the backend,
// forward the user (with every query param) to the frontend verify page,
// which confirms the payment with the signed-in user's token.
export const verifyKhalti = asyncHandler(async (req: Request, res: Response) => {
  const frontendUrl = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");
  const query = new URLSearchParams(req.query as Record<string, string>).toString();
  res.redirect(`${frontendUrl}/checkout/verify${query ? `?${query}` : ""}`);
});
