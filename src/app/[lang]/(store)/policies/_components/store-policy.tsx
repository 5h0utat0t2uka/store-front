import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { TableOfContents, type Toc } from "@/app/[lang]/policies/_components/toc";
import { Content, ContentBody } from "@/components/content";
import { STORE_ENABLED } from "@/constants";

type Props = { title?: string; toc?: Toc; children: ReactNode };

export function StorePolicy({ title, toc, children }: Props) {
  if (!STORE_ENABLED) notFound();
  if (title === undefined) return children;

  return (
    <Content title={title} navigation={toc && <TableOfContents toc={toc} />}>
      {children}
    </Content>
  );
}

type WithTocProps<Id extends string> = {
  title?: string;
  toc: Toc<Id>;
  renderBody: (heading: (id: Id) => ReactNode) => ReactNode;
};

export function StorePolicyWithToc<Id extends string>({ title, toc, renderBody }: WithTocProps<Id>) {
  return (
    <StorePolicy title={title} toc={toc}>
      <ContentBody>
        {renderBody((id) => (
          <h2 id={title === undefined ? undefined : id} tabIndex={-1}>
            {toc[id]}
          </h2>
        ))}
      </ContentBody>
    </StorePolicy>
  );
}
