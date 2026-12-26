import { Capacitor } from "@capacitor/core";

export type TossPaymentMethod = "CARD" | "TRANSFER";

interface TossPaymentRequestParams {
  method: TossPaymentMethod;
  amount: {
    currency: "KRW";
    value: number;
  };
  orderId: string;
  orderName: string;
  successUrl: string;
  failUrl: string;
  windowTarget?: "self" | "iframe";
  customerEmail?: string;
  customerName?: string;
  card?: {
    useEscrow?: boolean;
    flowMode?: "DEFAULT";
    useCardPoint?: boolean;
    useAppCardOnly?: boolean;
  };
}

interface TossPaymentInstance {
  requestPayment: (params: TossPaymentRequestParams) => Promise<void>;
}

interface TossPaymentsV2Instance {
  payment: (options: { customerKey: string }) => TossPaymentInstance;
}

declare global {
  interface Window {
    TossPayments?: (clientKey: string) => TossPaymentsV2Instance;
  }
}

const TOSS_SDK_SRC = "https://js.tosspayments.com/v2/standard";
let sdkLoadPromise: Promise<void> | null = null;

export function loadTossPaymentsSdk(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Toss Payments SDK requires a browser."));
  }
  if (window.TossPayments) {
    return Promise.resolve();
  }
  if (sdkLoadPromise) {
    return sdkLoadPromise;
  }

  sdkLoadPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${TOSS_SDK_SRC}"]`
    );
    if (existing) {
      if (window.TossPayments) {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          sdkLoadPromise = null;
          reject(new Error("Failed to load Toss Payments SDK."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = TOSS_SDK_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      sdkLoadPromise = null;
      reject(new Error("Failed to load Toss Payments SDK."));
    };
    document.head.appendChild(script);
  });

  return sdkLoadPromise;
}

export async function launchTossCheckout(params: {
  clientKey: string;
  customerKey: string;
  method: TossPaymentMethod;
  amount: number;
  orderId: string;
  orderName: string;
  customerEmail?: string;
  customerName?: string;
  successUrl: string;
  failUrl: string;
}): Promise<void> {
  await loadTossPaymentsSdk();
  if (!window.TossPayments) {
    throw new Error("Toss Payments SDK did not initialize.");
  }

  const tossPayments = window.TossPayments(params.clientKey);
  const payment = tossPayments.payment({ customerKey: params.customerKey });

  const isNativeApp =
    typeof window !== "undefined" && Capacitor.isNativePlatform();

  await payment.requestPayment({
    method: params.method,
    amount: {
      currency: "KRW",
      value: params.amount,
    },
    orderId: params.orderId,
    orderName: params.orderName,
    successUrl: params.successUrl,
    failUrl: params.failUrl,
    ...(isNativeApp ? { windowTarget: "self" as const } : {}),
    customerEmail: params.customerEmail,
    customerName: params.customerName,
    ...(params.method === "CARD"
      ? {
          card: {
            useEscrow: false,
            flowMode: "DEFAULT" as const,
            useCardPoint: false,
            useAppCardOnly: false,
          },
        }
      : {}),
  });
}
