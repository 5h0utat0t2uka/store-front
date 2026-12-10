import { createSectionHeading } from "@/app/[lang]/policies/_components/toc";
import { ContentBody } from "@/components/content";

export const toc = {
  "policy-section-1": "Returns",
  "policy-section-2": "How to start a return",
  "policy-section-3": "Damages and issues",
  "policy-section-4": "Exceptions and non-returnable items",
  "policy-section-5": "Exchanges",
  "policy-section-6": "Refunds",
};

const SectionHeading = createSectionHeading(toc);

export function RefundPolicy() {
  return (
    <ContentBody>
      <time dateTime="2026-12-01">最終更新日: 2026年12月1日</time>
      <SectionHeading heading="policy-section-1" />
      <p>Return eligibility depends on the items in your order.</p>
      <p>
        Where returns are accepted, items must be returned in the same condition they were received, unworn or unused,
        with tags, and in their original packaging or as otherwise indicated in the return instructions. We may reduce
        your refund if the item has been used, damaged, or handled more than necessary.
      </p>
      <p>Contact us to ask about return options and how to start a return.</p>
      <SectionHeading heading="policy-section-2" />
      <p>
        Whether return or cancellation requests are accepted depends on the terms above and your rights under applicable
        law.
      </p>
      <p>Contact us before returning an item.</p>
      <p>
        Unless we state otherwise or applicable law requires otherwise, you are responsible for return shipping costs
        for change-of-mind returns.
      </p>
      <SectionHeading heading="policy-section-3" />
      <p>
        Please inspect your order when you receive it and contact us immediately if an item is defective or damaged, or
        if you received the wrong item.
      </p>
      <SectionHeading heading="policy-section-4" />
      <p>
        Some items may not be eligible for return, as stated in the return terms above or on the product listing,
        website, or in-store at the time of purchase.
      </p>
      <p>Contact us if you have questions about whether a specific item can be returned.</p>
      <SectionHeading heading="policy-section-5" />
      <p>Contact us to ask about exchange options before returning your item.</p>
      <SectionHeading heading="policy-section-6" />
      <p>
        We will notify you after we receive and inspect your return and let you know whether the refund was approved. If
        approved, you will be refunded to your original payment method, unless otherwise stated. Your bank or payment
        provider may need additional time to process and post the refund.
      </p>
      <p>
        If you do not see your refund within a reasonable period of time since your refund was approved, contact us.
      </p>
      <p>
        This policy does not limit any rights you may have under applicable consumer protection laws, including rights
        that may apply if goods are defective, not as described, not delivered within the required or agreed timeframe,
        or otherwise do not comply with applicable law.
      </p>
    </ContentBody>
  );
}
