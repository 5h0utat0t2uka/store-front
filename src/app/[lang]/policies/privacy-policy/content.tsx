import { getPolicyContent, Policy } from "../_components/policy";

export async function PrivacyPolicy({ title }: { title?: string }) {
  const content = await getPolicyContent({
    ja: () => import("./content.ja"),
    en: () => import("./content.en"),
  });
  return <Policy title={title} {...content} />;
}
