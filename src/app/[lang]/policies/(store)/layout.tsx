import { notFound } from "next/navigation";
import { STORE_ENABLED } from "@/constants";

export default function StorePoliciesLayout({ children }: LayoutProps<"/[lang]/policies">) {
  if (!STORE_ENABLED) notFound();
  return children;
}
