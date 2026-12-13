import { ContentBody } from "@/components/content";
import { getLocale } from "@/i18n/server";
import { StorePolicy } from "../_components/store-policy";

export async function LegalNotice({ title }: { title?: string }) {
  const locale = await getLocale();
  const { renderBody } = await (locale === "ja" ? import("./content.ja") : import("./content.en"));

  return (
    <StorePolicy title={title}>
      <ContentBody>{renderBody()}</ContentBody>
    </StorePolicy>
  );
}
