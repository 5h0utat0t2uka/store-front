import { POLICIES } from "@/constants";
import Link from "@/i18n/client";
import en from "@/i18n/dictionaries/en";

export function renderBody() {
  return (
    <>
      <time dateTime="2026-12-01">Last updated December 1, 2026</time>
      <div id="table-wrap">
        <table aria-label={en.policies.legal}>
          <tbody>
            <tr>
              <th scope="row">Seller</th>
              <td>Company name or, for a sole proprietorship, the owner’s name</td>
            </tr>
            <tr>
              <th scope="row">Responsible representative</th>
              <td>Name of the person in charge</td>
            </tr>
            <tr>
              <th scope="row">Address</th>
              <td>
                Loop Aoyama Building, 2-15-6 Minami-Aoyama
                <br />
                Minato-ku, Tokyo 107-0062, Japan
              </td>
            </tr>
            <tr>
              <th scope="row">Phone number</th>
              <td>03-0000-0000</td>
            </tr>
            <tr>
              <th scope="row">Email address</th>
              <td>
                <a href="mailto:contact@example.com">contact@example.com</a>
              </td>
            </tr>
            <tr>
              <th scope="row">Support hours</th>
              <td>
                Phone support is available on weekdays from 10:00 to 18:00, except during the New Year holidays.
                <br />
                We usually reply to inquiries submitted through our contact form within 3 business days.
              </td>
            </tr>
            <tr>
              <th scope="row">Prices</th>
              <td>Prices include tax.</td>
            </tr>
            <tr>
              <th scope="row">Shipping fees</th>
              <td>
                Flat rate of ¥1,000 within Japan
                <br />
                Some regions are excluded.
              </td>
            </tr>
            <tr>
              <th scope="row">Additional charges beyond the product price</th>
              <td>There are no additional charges beyond those listed above.</td>
            </tr>
            <tr>
              <th scope="row">Delivery time</th>
              <td>We ship orders 1 to 7 business days after you place them.</td>
            </tr>
            <tr>
              <th scope="row">Payment method and timing</th>
              <td>Credit card</td>
            </tr>
            <tr>
              <th scope="row">Return period</th>
              <td>Please notify us within 7 days of shipment.</td>
            </tr>
            <tr>
              <th scope="row">Refund policy</th>
              <td>
                <Link href={POLICIES.refund}>{en.policies.refund}</Link>
              </td>
            </tr>
            <tr>
              <th scope="row">Return shipping costs</th>
              <td>
                We cover return shipping if an item is defective, sent in error, or affected by a similar issue.
                <br />
                In all other cases, you are responsible for return shipping.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
