import type { Metadata } from "next";
import { LegalDocumentPage } from "@/components/legal/LegalDocumentPage";

export const metadata: Metadata = {
  title: "Refund Policy",
  description: "F1 Community Billing and Refund Policy for Toss Payments and Paddle.",
};

export default function RefundPage() {
  return <LegalDocumentPage kind="refund" />;
}
