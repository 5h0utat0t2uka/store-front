import type { ReactNode } from "react";
import { POLICIES } from "@/constants";
import Link from "@/i18n/client";
import en from "@/i18n/dictionaries/en";
import type { toc as japaneseToc } from "./content.ja";

export const toc = {
  "contact-form": "How we handle inquiries",
  "cookie-preferences": "How we use cookies",
  "online-store": "Personal information in our online store",
  "policy-section-1": "Personal information we collect or process",
  "policy-section-2": "Sources of personal information",
  "policy-section-3": "How we use personal information",
  "policy-section-4": "How we disclose personal information",
  "policy-section-5": "Our relationship with Shopify",
  "policy-section-6": "Third-party websites and links",
  "policy-section-7": "Children’s data",
  "policy-section-8": "Security and retention of your information",
  "policy-section-9": "Your rights and choices",
  "policy-section-10": "Complaints",
  "policy-section-11": "International transfers",
  "policy-section-12": "Changes to this Privacy Policy",
  "policy-section-13": "Contact us",
} satisfies typeof japaneseToc;

export function renderBody(heading: (id: keyof typeof toc) => ReactNode) {
  return (
    <>
      <time dateTime="2026-12-17">Last updated December 17, 2026</time>

      {heading("contact-form")}
      <p>
        We use the email address, subject, and message you enter in our contact form to receive, review, and respond to
        your inquiry. Resend, our email delivery service, delivers this information to the person handling your inquiry.
      </p>
      <p>
        If you have questions about how we handle your personal information, or would like to request access,
        correction, or deletion, please use our <Link href="/contact">contact form</Link>.
      </p>

      {heading("cookie-preferences")}
      <p>
        This site remembers your choices about the use of cookies. You can learn what we use them for and change your
        settings in our <Link href={POLICIES.cookie}>{en.policies.cookie}</Link>.
      </p>

      {heading("online-store")}
      <p>
        Store Front operates this store and website, including all related information, content, features, tools,
        products, and services, to provide you with a curated shopping experience (the “Services”). We use Shopify to
        provide the Services. This Privacy Policy explains how we collect, use, and disclose your personal information
        when you visit or use the Services, make a purchase or other transaction, or communicate with us. If our Terms
        of Service and this Privacy Policy conflict, this Privacy Policy governs the collection, processing, and
        disclosure of your personal information.
      </p>
      <p>
        Please read this Privacy Policy carefully. By using or accessing any of the Services, you acknowledge that you
        have read this Privacy Policy and understand how we collect, use, and disclose your information as described
        here.
      </p>
      <p>
        When you sign up for our newsletter, we use Shopify to manage your email address and subscription consent. We
        send a confirmation email through Resend. We send the newsletter only after you confirm your subscription on the
        page linked in that email.
      </p>

      {heading("policy-section-1")}
      <p>
        “Personal information” means information that identifies you or another person, or that can reasonably be linked
        to you or another person. It excludes information collected anonymously or de-identified so that it cannot
        identify or reasonably be linked to you. Depending on how you interact with the Services, where you live, and
        what applicable law permits or requires, we may collect or process the following categories of personal
        information, including inferences drawn from them.
      </p>
      <ul>
        <li>
          <strong>Contact details.</strong> Your name, address, billing address, shipping address, telephone number, and
          email address.
        </li>
        <li>
          <strong>Financial information.</strong> Credit and debit card details, financial account numbers, payment card
          and account information, transaction details, payment methods, payment confirmations, and other payment
          details.
        </li>
        <li>
          <strong>Account information.</strong> Your username, password, security questions, preferences, and settings.
        </li>
        <li>
          <strong>Transaction information.</strong> Items you view, add to your cart or wishlist, purchase, return,
          exchange, or cancel, and your past transactions.
        </li>
        <li>
          <strong>Communications with us.</strong> Information you include when you contact us, for example when you
          send a customer support inquiry.
        </li>
        <li>
          <strong>Device information.</strong> Details about your device, browser, and network connection, your IP
          address, and other unique identifiers.
        </li>
        <li>
          <strong>Usage information.</strong> Information about your interactions with the Services, including how and
          when you use them.
        </li>
      </ul>

      {heading("policy-section-2")}
      <p>We may collect personal information from the following sources.</p>
      <ul>
        <li>
          <strong>Directly from you.</strong> For example, when you create an account, access or use the Services,
          communicate with us, or otherwise provide personal information to us.
        </li>
        <li>
          <strong>Automatically through the Services.</strong> For example, from your device when you use our products
          or services or visit our website, and through cookies and similar technologies.
        </li>
        <li>
          <strong>From our service providers.</strong> For example, when we engage them to provide a particular
          technology or when they collect or process personal information on our behalf.
        </li>
        <li>
          <strong>From our partners or other third parties.</strong>
        </li>
      </ul>

      {heading("policy-section-3")}
      <p>
        Depending on how you interact with us and which Services you use, we may use your personal information for the
        following purposes.
      </p>
      <ul>
        <li>
          <strong>Providing, personalizing, and improving the Services.</strong> We use personal information to provide
          the Services to you. This includes performing our contract with you, processing payments, fulfilling orders,
          remembering your preferences and items of interest, sending account notifications, and handling purchases,
          returns, exchanges, and other transactions. We also use it to create, maintain, and manage your account,
          arrange shipping, facilitate returns and exchanges, enable reviews, and personalize your shopping experience,
          for example by recommending products related to your purchases. We may also use this information to better
          tailor and improve the Services.
        </li>
        <li>
          <strong>Marketing and advertising.</strong> We use personal information to send marketing, advertising, and
          promotional communications by email, text message, or post. We also use it to show online advertisements for
          products or services on the Services and other websites, based on items you previously purchased or added to
          your cart and other activity on the Services.
        </li>
        <li>
          <strong>Security and fraud prevention.</strong> We use personal information to authenticate accounts, provide
          a secure payment and shopping experience, detect, investigate, and address potentially fraudulent, illegal,
          unsafe, or malicious activity, protect public safety, and secure our services. If you register an account, you
          are responsible for keeping your credentials safe. We strongly recommend keeping your username, password, and
          other access information private.
        </li>
        <li>
          <strong>Communicating with you.</strong> We use personal information to provide customer support, respond to
          you, deliver effective service, and maintain our business relationship with you.
        </li>
        <li>
          <strong>Legal purposes.</strong> We use personal information to comply with applicable law and respond to
          valid legal processes, including requests from law enforcement and government agencies. We also use it to
          investigate or participate in civil discovery, potential or actual litigation, or other adversarial
          proceedings, and to investigate possible violations of our terms or policies and enforce them.
        </li>
      </ul>

      {heading("policy-section-4")}
      <p>
        In certain circumstances, we may disclose personal information to third parties for legitimate purposes in
        accordance with this Privacy Policy. These circumstances include the following.
      </p>
      <ul>
        <li>
          We may share information with Shopify, vendors, and other service providers that perform services on our
          behalf, such as IT management, payment processing, data analysis, customer support, cloud storage,
          fulfillment, and shipping.
        </li>
        <li>
          We may share information with business and marketing partners to provide marketing services and show you
          advertising. For example, we use Shopify to support personalized advertising on third-party services based on
          your activity across merchants and websites. These partners use your information according to their own
          privacy notices. Depending on where you live, you may have the right to direct us not to share your
          information for targeted advertising or marketing based on your online activity across merchants and websites.
        </li>
        <li>
          We may share information when you direct us, ask us, or consent to us disclosing it to a third party, for
          example to ship a product to you or when you use a social media widget or login integration.
        </li>
        <li>We may share information with our affiliates or within our corporate group.</li>
        <li>
          We may disclose information in connection with a business transaction such as a merger or bankruptcy, to
          comply with legal obligations (including responding to subpoenas, search warrants, and similar requests), to
          enforce applicable terms and policies, and to protect or defend the Services, our rights, and the rights of
          our users or others.
        </li>
      </ul>

      {heading("policy-section-5")}
      <p>
        Shopify hosts the Services and collects and processes personal information about how you access and use them to
        provide and improve them. Information you submit through the Services is transmitted to and shared with Shopify
        and third parties that may be in countries other than the one where you live, so they can provide and improve
        the Services. To protect, grow, and improve our business, we use certain enhanced Shopify features that combine
        data from your interactions with our store with data from your interactions with other merchants and Shopify. To
        provide these features, Shopify may use personal information it collects about your interactions with our store,
        other merchants, and Shopify. In these circumstances, Shopify is responsible for processing your personal
        information, including responding to requests to exercise your rights concerning its use for these purposes. To
        learn how Shopify uses your personal information and what rights you may have, read the{" "}
        <a href="https://www.shopify.com/legal/privacy/app-users">Shopify Consumer Privacy Policy</a>. Depending on
        where you live, you may be able to exercise certain rights regarding your personal information through the{" "}
        <a href="https://privacy.shopify.com/en">Shopify Privacy Portal</a>.
      </p>

      {heading("policy-section-6")}
      <p>
        The Services may link to websites or online platforms operated by third parties. If you follow a link to a site
        we do not control or that is unaffiliated with us, please review its privacy and security policies and other
        terms of use. We cannot guarantee and accept no responsibility for the privacy or security of those sites,
        including the accuracy, completeness, or reliability of the information they contain. Information you provide in
        public or semi-public spaces, including on third-party social media platforms, may be visible to other users of
        the Services and those platforms, without restriction on its use by us or by third parties. Unless we say
        otherwise in the Services, including a link does not imply that we endorse the platform’s content or its owners
        or operators.
      </p>

      {heading("policy-section-7")}
      <p>
        The Services are not intended for children. We do not knowingly collect personal information about children
        under the age of majority in your jurisdiction. If you are the parent or guardian of a child who has given us
        personal information, you can use the contact details below to request its deletion. As of the effective date of
        this Privacy Policy, we have no actual knowledge that we “share” or “sell” the personal information of anyone
        under 16, as those terms are defined by applicable law.
      </p>

      {heading("policy-section-8")}
      <p>
        No security measures are perfect or impenetrable, and we cannot guarantee perfect security. Information you send
        us may also be insecure in transit. We recommend using secure channels when sending sensitive information to us.
      </p>
      <p>
        How long we retain personal information depends on several factors, including whether we need it to maintain
        your account, provide the Services, meet our legal obligations, resolve disputes, or enforce other applicable
        contracts and policies.
      </p>

      {heading("policy-section-9")}
      <p>
        Depending on where you live, you may have some or all of the following rights regarding your personal
        information. These rights may apply only in certain circumstances, and we may decline a request to the extent
        permitted by law.
      </p>
      <ul>
        <li>
          <strong>Access and right to know.</strong> You may have the right to request access to the personal
          information we hold about you.
        </li>
        <li>
          <strong>Deletion.</strong> You may have the right to ask us to delete the personal information we hold about
          you.
        </li>
        <li>
          <strong>Correction.</strong> You may have the right to ask us to correct inaccurate personal information we
          hold about you.
        </li>
        <li>
          <strong>Portability.</strong> In certain circumstances and subject to certain exceptions, you may have the
          right to receive a copy of the personal information we hold and ask us to transfer it to a third party.
        </li>
        <li>
          <strong>Communication preferences.</strong> We may send you promotional emails. You can opt out at any time
          using the unsubscribe option in those emails. After you opt out, we may still send non-promotional emails,
          such as messages about your account or orders you have placed.
        </li>
      </ul>
      <p>
        You can exercise these rights where indicated in the Services or by contacting us using the details below. For
        more information about how Shopify uses personal information and the rights you may have, including rights
        relating to data Shopify processes, visit the{" "}
        <a href="https://privacy.shopify.com/en">Shopify Privacy Portal</a>.
      </p>
      <p>
        We will not discriminate against you for exercising your rights. We may need to verify your identity before
        processing a request, as permitted or required by applicable law. Where applicable law allows, you may appoint
        an authorized agent to make a request on your behalf. Before accepting the request, we will ask the agent for
        evidence that you authorized them to act for you. We may also ask you to verify your identity directly with us.
        We will respond within the time required by applicable law.
      </p>

      {heading("policy-section-10")}
      <p>
        If you have a complaint about how we process your personal information, please contact us using the details
        below. Depending on where you live, you may also have the right to appeal our decision by contacting us using
        those details, or to lodge a complaint with your local data protection authority.
      </p>

      {heading("policy-section-11")}
      <p>We may transfer, store, and process your personal information outside the country where you live.</p>
      <p>
        When we transfer personal information out of the European Economic Area or the United Kingdom, we rely on
        recognized transfer mechanisms, such as the European Commission’s Standard Contractual Clauses or equivalent
        contracts issued by the relevant UK authority, unless the transfer is to a country deemed to provide an adequate
        level of protection.
      </p>

      {heading("policy-section-12")}
      <p>
        We may update this Privacy Policy from time to time to reflect changes in our practices or for operational,
        legal, or regulatory reasons. We will post the revised policy on this website, update the date shown at the top,
        and provide any notice required by applicable law.
      </p>

      {heading("policy-section-13")}
      <p>
        If you have questions about our privacy practices or this Privacy Policy, or wish to exercise a right available
        to you, please email us at 5h0utat0t2uka@gmail.com. For other contact details, see our Contact Information
        policy.
      </p>
    </>
  );
}
