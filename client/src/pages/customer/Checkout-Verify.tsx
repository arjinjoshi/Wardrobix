import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useCustomerCartAndCheckoutStore } from "@/features/customer/cart-and-checkout/store";
import { Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

// Khalti redirects here with ?pidx=...&status=Completed|User canceled|Pending|...
export default function CheckoutVerifyPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const confirmKhaltiPayment = useCustomerCartAndCheckoutStore(
    (state) => state.confirmKhaltiPayment,
  );
  const verifyStarted = useRef(false);

  const pidx = searchParams.get("pidx");
  const khaltiStatus = searchParams.get("status");
  const userCanceled = khaltiStatus === "User canceled";

  const [error, setError] = useState<string | null>(
    !pidx
      ? "No payment identifier found in the URL."
      : userCanceled
        ? "You cancelled the payment. Your cart is still saved."
        : null,
  );

  useEffect(() => {
    if (!pidx || userCanceled || verifyStarted.current) return;

    verifyStarted.current = true;

    // The server always re-checks the status with Khalti before marking paid.
    void confirmKhaltiPayment({
      pidx,
      onSuccess: () => navigate("/order-success", { replace: true }),
      onError: (message) => setError(message),
    });
  }, [pidx, userCanceled, confirmKhaltiPayment, navigate]);

  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4 text-center">
        <XCircle className="h-10 w-10 text-destructive" />
        <h1 className="text-xl font-semibold">
          {userCanceled ? "Payment cancelled" : "Payment not completed"}
        </h1>
        <p className="max-w-md text-muted-foreground">{error}</p>
        <div className="flex gap-3">
          <Button asChild className="rounded-none">
            <Link to="/collections">Back to shopping</Link>
          </Button>
          <Button asChild variant="outline" className="rounded-none">
            <Link to="/">Go to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4 text-center">
      <Loader2 className="h-10 w-10 animate-spin text-primary" />
      <h1 className="text-2xl font-bold">Verifying Payment</h1>
      <p className="max-w-md text-muted-foreground">
        Please wait while we confirm your payment with Khalti. This should only
        take a moment.
      </p>
    </div>
  );
}
