import { PrivacyPolicy } from "@/app/[lang]/policies/privacy-policy/content";
import { ClientForm } from "./form";

export async function NewsletterForm() {
  return (
    <ClientForm>
      <PrivacyPolicy />
    </ClientForm>
  );
}
