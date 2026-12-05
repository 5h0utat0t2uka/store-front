import { getPrivacyPolicyBody } from "@/lib/shopify";
import { ClientForm } from "./form";

export async function NewsletterForm() {
  const privacyPolicy = await getPrivacyPolicyBody();
  return <ClientForm privacyPolicy={privacyPolicy} />;
}
