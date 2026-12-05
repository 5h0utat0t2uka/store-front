import { getShopPoliciesOrEmpty } from "@/lib/shopify";
import { ClientForm } from "./form";

export async function NewsletterForm() {
  const policies = await getShopPoliciesOrEmpty();
  const privacyPolicy = policies.find(({ handle }) => handle === "privacy-policy")?.body.trim() || null;
  return <ClientForm privacyPolicy={privacyPolicy} />;
}
