import { AppError } from "./AppError";

function checkEnv(name: string, fallback?: string): string {
  const extractValue = process.env[name] || fallback;

  if (!extractValue) {
    throw new Error(`Missing env: ${name}`);
  }

  return extractValue;
}

export const getKhaltiConfig = () => {
  const env = process.env.KHALTI_ENV === "live" ? "live" : "sandbox";
  const baseUrl = env === "live" 
    ? "https://khalti.com/api/v2" 
    : "https://dev.khalti.com/api/v2";

  return {
    secretKey: checkEnv("KHALTI_SECRET_KEY"),
    baseUrl,
  };
};

export const toSubUnits = (amount: number) => {
  return Math.round(amount * 100);
};

// Khalti rejects anything below Rs 10 (1000 paisa)
export const KHALTI_MIN_AMOUNT_NPR = 10;

export const getFrontendUrl = () =>
  (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/+$/, "");

export type KhaltiProductDetail = {
  identity: string;
  name: string;
  total_price: number; // in paisa
  quantity: number;
  unit_price: number; // in paisa
};

export type KhaltiAmountBreakdown = {
  label: string;
  amount: number; // in paisa
};

export type KhaltiInitiatePayload = {
  return_url: string;
  website_url: string;
  amount: number; // in paisa
  purchase_order_id: string;
  purchase_order_name: string;
  customer_info?: {
    name: string;
    email: string;
    phone?: string;
  };
  amount_breakdown?: KhaltiAmountBreakdown[];
  product_details?: KhaltiProductDetail[];
};

export type KhaltiInitiateResponse = {
  pidx: string;
  payment_url: string;
  expires_at: string;
  expires_in: number;
};

// Khalti's error bodies look like { detail: "...", error_key: "..." } or
// { amount: ["..."], return_url: ["..."] }. Turn them into a readable message.
const readKhaltiError = async (response: Response): Promise<string> => {
  const raw = await response.text();
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    if (typeof data.detail === "string") return data.detail;
    const parts = Object.entries(data)
      .filter(([key]) => key !== "error_key")
      .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : String(value)}`);
    return parts.join("; ") || `HTTP ${response.status}`;
  } catch {
    return `HTTP ${response.status}: ${raw.slice(0, 200)}`;
  }
};

const khaltiPost = async <T>(path: string, body: unknown, action: string): Promise<T> => {
  const { secretKey, baseUrl } = getKhaltiConfig();

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}`, {
      method: "POST",
      headers: {
        Authorization: `Key ${secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });
  } catch (error: any) {
    console.error(`Khalti ${action} network error:`, error);
    throw new AppError(502, `Could not reach Khalti (${baseUrl}). Check your internet connection.`);
  }

  if (!response.ok) {
    const message = await readKhaltiError(response);
    console.error(`Khalti ${action} error [${response.status}]:`, message);

    if (response.status === 401) {
      throw new AppError(
        502,
        `Khalti rejected the secret key (${message}). For KHALTI_ENV=sandbox use the secret key from https://test-admin.khalti.com; for live use the key from the production merchant dashboard.`
      );
    }

    throw new AppError(400, `Khalti ${action} failed: ${message}`);
  }

  return (await response.json()) as T;
};

export const initiateKhaltiPayment = (payload: KhaltiInitiatePayload) =>
  khaltiPost<KhaltiInitiateResponse>("/epayment/initiate/", payload, "initiate");

export type KhaltiVerifyResponse = {
  pidx: string;
  total_amount: number;
  status: "Completed" | "Pending" | "Initiated" | "Refunded" | "Expired" | "User canceled" | "Partially Refunded";
  transaction_id: string;
  fee: number;
  refunded: boolean;
};

export const verifyKhaltiPayment = (pidx: string) =>
  khaltiPost<KhaltiVerifyResponse>("/epayment/lookup/", { pidx }, "lookup");
