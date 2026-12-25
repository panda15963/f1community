interface PaddleGlobal {
  Environment: {
    set: (env: "sandbox" | "production") => void;
  };
  Initialize: (options: { token: string }) => void;
  Checkout: {
    open: (options: {
      transactionId: string;
      customer?: { email?: string };
      settings?: {
        displayMode?: "overlay";
        theme?: "light" | "dark";
        successUrl?: string;
        locale?: string;
      };
    }) => void;
  };
}

declare global {
  interface Window {
    Paddle?: PaddleGlobal;
  }
}

const PADDLE_JS_SRC = "https://cdn.paddle.com/paddle/v2/paddle.js";
let paddleLoadPromise: Promise<PaddleGlobal> | null = null;
let initializedToken: string | null = null;

function loadPaddleSdk(): Promise<PaddleGlobal> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Paddle Checkout requires a browser."));
  }
  if (window.Paddle) return Promise.resolve(window.Paddle);
  if (paddleLoadPromise) return paddleLoadPromise;

  paddleLoadPromise = new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${PADDLE_JS_SRC}"]`
    );
    if (existing) {
      existing.addEventListener("load", () => {
        if (window.Paddle) resolve(window.Paddle);
        else reject(new Error("Paddle.js failed to load."));
      });
      existing.addEventListener("error", () => {
        paddleLoadPromise = null;
        reject(new Error("Failed to load Paddle.js script."));
      });
      return;
    }

    const script = document.createElement("script");
    script.src = PADDLE_JS_SRC;
    script.async = true;
    script.onload = () => {
      if (window.Paddle) resolve(window.Paddle);
      else reject(new Error("Paddle.js loaded without window.Paddle."));
    };
    script.onerror = () => {
      paddleLoadPromise = null;
      reject(new Error("Failed to load Paddle.js script."));
    };
    document.head.appendChild(script);
  });

  return paddleLoadPromise;
}

export async function launchPaddleCheckout(params: {
  environment: "sandbox" | "production";
  clientToken: string;
  transactionId: string;
  customerEmail?: string;
  successUrl: string;
  theme?: "light" | "dark";
  locale?: string;
}): Promise<void> {
  const paddle = await loadPaddleSdk();

  if (initializedToken !== params.clientToken) {
    if (params.environment === "sandbox") {
      paddle.Environment.set("sandbox");
    }
    paddle.Initialize({ token: params.clientToken });
    initializedToken = params.clientToken;
  }

  paddle.Checkout.open({
    transactionId: params.transactionId,
    ...(params.customerEmail ? { customer: { email: params.customerEmail } } : {}),
    settings: {
      displayMode: "overlay",
      theme: params.theme ?? "dark",
      successUrl: params.successUrl,
      locale: params.locale === "ko" ? "ko" : "en",
    },
  });
}
