import { PrivacyPolicy } from "@/app/policies/privacy-policy/content";
import { getDictionary } from "@/i18n/dictionary";
import { ClientForm } from "./form";

export function NewsletterForm() {
  const { policies, common } = getDictionary();

  return (
    <ClientForm privacyTitle={policies.privacy} form={common.form}>
      <PrivacyPolicy />
    </ClientForm>
  );
}
