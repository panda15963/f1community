import type { Metadata } from "next";
import { LegalDocumentPage } from "@/components/legal/LegalDocumentPage";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "F1 Community Terms of Service and community rules.",
};

export default function TermsPage() {
  return <LegalDocumentPage kind="terms" />;
}
