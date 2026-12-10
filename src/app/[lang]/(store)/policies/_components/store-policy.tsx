import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { TableOfContents, type Toc } from "@/app/[lang]/policies/_components/toc";
import { Content } from "@/components/content";
import { STORE_ENABLED } from "@/constants";

type Props = { title: string; toc?: Toc; children: ReactNode };

export function StorePolicy({ title, toc, children }: Props) {
  if (!STORE_ENABLED) notFound();

  return (
    <Content title={title} navigation={toc && <TableOfContents toc={toc} />}>
      {children}
    </Content>
  );
}
