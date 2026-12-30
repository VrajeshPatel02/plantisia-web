import { HomeFooter } from "@/components/home/home-sections";
import { Navigation } from "@/components/home/navigation";
import { LegalDocumentPage } from "@/components/legal/legal-document-page";

export default function TermsPage() { return <><Navigation /><LegalDocumentPage slug="terms-and-condition" fallbackTitle="Terms & Conditions" /><HomeFooter /></>; }
