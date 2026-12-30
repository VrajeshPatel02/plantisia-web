import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { LegalDocumentPage } from "@/components/legal/legal-document-page";

export default function PrivacyPolicyPage() { return <><Navigation /><LegalDocumentPage slug="privacy-policy" fallbackTitle="Privacy Policy" /><HomeFooter /></>; }
