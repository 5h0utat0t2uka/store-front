import { getLocale } from "@/i18n/server";
import { StorePolicyWithToc } from "../_components/store-policy";

export async function ShippingPolicy({ title }: { title?: string }) {
  const locale = await getLocale();
  const { toc, renderBody } = await (locale === "ja" ? import("./content.ja") : import("./content.en"));
  return <StorePolicyWithToc title={title} toc={toc} renderBody={renderBody} />;
}
