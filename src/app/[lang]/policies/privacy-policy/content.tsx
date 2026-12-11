import { Content, ContentBody } from "@/components/content";
import { getLocale } from "@/i18n/server";
import { TableOfContents } from "../_components/toc";

export async function PrivacyPolicy({ title }: { title?: string }) {
  const locale = await getLocale();
  const { toc, renderBody } = await (locale === "ja" ? import("./content.ja") : import("./content.en"));
  const isPage = title !== undefined;
  const body = (
    <ContentBody>
      {renderBody((id) => (
        <h2 id={isPage ? id : undefined} tabIndex={-1}>
          {toc[id]}
        </h2>
      ))}
    </ContentBody>
  );

  if (!isPage) return body;
  return (
    <Content title={title} navigation={<TableOfContents toc={toc} />}>
      {body}
    </Content>
  );
}
