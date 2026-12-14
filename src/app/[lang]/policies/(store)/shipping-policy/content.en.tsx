import type { ReactNode } from "react";
import type { toc as japaneseToc } from "./content.ja";

export const toc = {
  "policy-section-1": "Order processing",
  "policy-section-2": "Shipping methods and delivery times",
  "policy-section-3": "Shipping costs",
  "policy-section-4": "Tracking your order",
  "policy-section-5": "Shipping destinations",
  "policy-section-6": "Address accuracy",
  "policy-section-7": "Lost, damaged, or delayed packages",
  "policy-section-8": "Order changes and cancellations",
} satisfies typeof japaneseToc;

export function renderBody(heading: (id: keyof typeof toc) => ReactNode) {
  return (
    <>
      <time dateTime="2026-12-01">Last updated December 1, 2026</time>
      <p>
        Thank you for shopping at Store Front. This policy explains how we ship your order, how much shipping costs, and
        what you can expect after you make a purchase.
      </p>

      {heading("policy-section-1")}
      <p>We process orders as quickly as possible unless otherwise stated on our website.</p>
      <p>If your shipping method includes tracking, we’ll email you a tracking number as soon as your order ships.</p>

      {heading("policy-section-2")}
      <p>
        You’ll see the available shipping methods and estimated delivery times at checkout. Delivery times are estimates
        and are not guaranteed. They start when your order ships. Carrier delays, weather, and other events beyond our
        control may affect delivery times.
      </p>

      {heading("policy-section-3")}
      <p>
        We calculate shipping costs at checkout based on your destination, the weight of your order, and the shipping
        method you select. Some orders may qualify for free standard shipping, as shown at checkout.
      </p>
      <p>
        <strong>Canadian customs duties, taxes, and other applicable fees</strong>
      </p>
      <p>
        Orders shipped to Canada may be subject to GST, HST, PST, QST, RST, customs duties, import taxes, and carrier
        brokerage or handling fees. If taxes and import charges are calculated at checkout, you won’t need to pay them
        on delivery. If these charges are not collected at checkout, you may need to pay them before or upon delivery.
        You are responsible for these charges unless otherwise stated.
      </p>

      {heading("policy-section-4")}
      <p>
        When your order ships, we’ll send you a confirmation email with a tracking number and link, if available. It may
        take some time for tracking information to update after you receive it.
      </p>

      {heading("policy-section-5")}
      <p>We currently ship to Japan.</p>
      <p>
        International orders may be subject to customs duties, import taxes, fees, and customs delays. You’ll see any
        applicable charges collected at checkout before you complete your purchase.
      </p>

      {heading("policy-section-6")}
      <p>Please check your shipping address at checkout. If you need to correct it, contact us as soon as possible.</p>

      {heading("policy-section-7")}
      <p>If your order is lost, damaged, or delayed, please contact us. We’ll help you work with the carrier.</p>

      {heading("policy-section-8")}
      <p>
        If you need to change or cancel your order, please contact us as soon as possible. We may be able to make
        changes before your order ships. Once it’s in transit, we can no longer make changes. We process refunds for
        canceled or delayed orders as quickly as possible using your original payment method.
      </p>
    </>
  );
}
