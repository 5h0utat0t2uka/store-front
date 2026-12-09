import { PrivacyPolicy } from "@/app/policies/privacy-policy/content";
import { ClientForm } from "./form";

export function NewsletterForm() {
  return (
    <ClientForm>
      <PrivacyPolicy />
    </ClientForm>
  );
}
