import type { Metadata } from "next";
import { LegalDocumentPage } from "@/components/legal/LegalDocumentPage";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "F1 Community Privacy Policy, data retention, and account deletion rights.",
};

export default function PrivacyPage() {
  return <LegalDocumentPage kind="privacy" />;
}
