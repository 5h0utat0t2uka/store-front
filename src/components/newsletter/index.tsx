import { PrivacyPolicy } from "@/app/[lang]/policies/privacy-policy/content";
import { getDictionary } from "@/i18n/dictionary";
import { ClientForm } from "./form";

export async function NewsletterForm() {
  const { policies, common } = await getDictionary();

  return (
    <ClientForm privacyTitle={policies.privacy} form={common.form}>
      <PrivacyPolicy />
    </ClientForm>
  );
}
