import type { ReactNode } from "react";
import { POLICIES } from "@/constants";
import Link from "@/i18n/client";
import en from "@/i18n/dictionaries/en";
import type { toc as japaneseToc } from "./content.ja";

export const toc = {
  "policy-section-1": "1. Access and accounts",
  "policy-section-2": "2. Our products",
  "policy-section-3": "3. Orders",
  "policy-section-4": "4. Prices and billing",
  "policy-section-5": "5. Shipping and delivery",
  "policy-section-6": "6. Intellectual property",
  "policy-section-7": "7. Optional tools",
  "policy-section-8": "8. Third-party links",
  "policy-section-9": "9. Our relationship with Shopify",
  "policy-section-10": "10. Privacy Policy",
  "policy-section-11": "11. Feedback",
  "policy-section-12": "12. Errors, inaccuracies, and omissions",
  "policy-section-13": "13. Prohibited uses",
  "policy-section-14": "14. Agents",
  "policy-section-15": "15. Termination",
  "policy-section-16": "16. Disclaimer of warranties",
  "policy-section-17": "17. Limitation of liability",
  "policy-section-18": "18. Indemnification",
  "policy-section-19": "19. Severability",
  "policy-section-20": "20. Waiver and entire agreement",
  "policy-section-21": "21. Assignment",
  "policy-section-22": "22. Governing law",
  "policy-section-23": "23. Translations",
  "policy-section-24": "24. Headings",
  "policy-section-25": "25. Electronic communications",
  "policy-section-26": "26. Changes to these Terms of Service",
} satisfies typeof japaneseToc;

export function renderBody(heading: (id: keyof typeof toc) => ReactNode) {
  return (
    <>
      <time dateTime="2026-12-01">Last updated December 1, 2026</time>
      <p>
        In these Terms of Service, “we,” “us,” and “our” refer to Store Front. Store Front operates this store and
        website, including all related information, content, features, tools, products, and services, to provide you
        with a curated shopping experience (the “Services”). Depending on where Store Front is located, we use the
        systems of Shopify Inc., Shopify Commerce Singapore Pte. Ltd., or Shopify International Limited to provide the
        Services to you.
      </p>
      <p>
        The following terms and conditions, together with the policies they reference (these “Terms of Service” or
        “Terms”), describe your rights and responsibilities when you use the Services. Please read these Terms
        carefully. They contain important information about your legal rights, including disclaimers of warranties and
        limitations of liability.
      </p>
      <p>
        By accessing or using the Services, you agree to be bound by these Terms and our{" "}
        <Link href={POLICIES.privacy}>{en.policies.privacy}</Link>. If you do not agree to these Terms or our Privacy
        Policy, please do not use or access the Services. Nothing in these Terms limits your rights under applicable
        consumer protection laws or any other statutory rights that you cannot waive.
      </p>

      {heading("policy-section-1")}
      <p>
        By agreeing to these Terms, you represent that you are at least the age of majority in your state or province of
        residence and have consented to your minor dependents using the Services on devices you own, purchase, or
        control.
      </p>
      <p>
        To use the Services, including accessing or browsing our online store or purchasing products or services we
        offer, you may be asked to provide information such as your email address and billing, payment, and shipping
        details. You represent and warrant that all information you provide in our store is accurate, current, and
        complete and that you have all the rights necessary to provide it.
      </p>
      <p>
        You are solely responsible for keeping your account credentials secure and for all activity on your account. You
        may not transfer, sell, assign, or license your account to anyone else.
      </p>

      {heading("policy-section-2")}
      <p>
        We make every effort to display our products and services accurately in our online store. Actual colors and the
        appearance of products may differ from what you see on screen depending on the device you use to access the
        store and its settings and configuration. We do not warrant that the appearance or quality of any product or
        service you purchase will meet your expectations or match what our online store depicts or describes.
      </p>
      <p>
        We may change any product description at any time without notice at our sole discretion. We reserve the right to
        discontinue any product at any time and may limit the quantities we offer to any person, geographic region, or
        jurisdiction on a case-by-case basis.
      </p>

      {heading("policy-section-3")}
      <p>
        When you place an order, you make an offer to purchase and authorize us and our payment processors to charge the
        full order amount to your chosen payment method. Subject to applicable law, Store Front reserves the right to
        accept or decline your order for any reason at its discretion. Your order is not accepted until Store Front
        confirms acceptance. We must receive and process payment before accepting your order.
      </p>
      <p>
        Please review your order carefully before submitting it. Once Store Front accepts your order, we may be unable
        to accommodate a cancellation request. If we decline, change, or cancel your order, we may try to notify you
        using the email address, billing address, or phone number you provided when placing the order.
      </p>
      <p>
        Purchases are eligible for return or exchange only in accordance with our{" "}
        <Link href={POLICIES.refund}>{en.policies.refund}</Link>. This does not limit your rights under applicable law.
        You represent and warrant that your purchases are for personal or household use and are not for commercial
        resale or export.
      </p>

      {heading("policy-section-4")}
      <p>
        Prices, discounts, and promotions may change without notice. The price charged for a product or service is the
        price in effect when you place your order and is shown in your order confirmation email. Unless expressly stated
        otherwise, displayed prices exclude taxes, shipping, handling, customs duties, and import fees.
      </p>
      <p>
        Prices in our online store may differ from those in physical stores or online stores operated by third parties.
        From time to time, we may offer promotions on the Services that affect prices and are subject to separate terms
        and conditions. If those terms conflict with these Terms, the promotion terms prevail.
      </p>
      <p>
        You agree to provide current, complete, and accurate purchase, payment, and account information for all
        purchases in our store. You also agree to promptly update your account and other information, including your
        email address, credit card numbers, and expiration dates, so we can complete your transactions and contact you
        as needed.
      </p>
      <p>
        You represent and warrant that (1) you are authorized to use the payment method you provide, (2) the information
        you provide about that payment method is true, accurate, and complete, (3) your payment provider will honor the
        charges you incur, and (4) you will pay the charges you incur at the displayed prices, including shipping and
        handling fees and all applicable taxes, if any.
      </p>

      {heading("policy-section-5")}
      <p>
        Unless otherwise stated, we are not responsible for shipping or delivery delays. All delivery times are
        estimates and are not guaranteed. We are not responsible for delays caused by carriers, customs clearance, or
        events beyond our control. To the fullest extent permitted by applicable law, and unless applicable law provides
        otherwise, title and risk of loss pass to you when we hand the products over to the carrier.
      </p>
      <p>
        We are not responsible for delays or failures caused by events beyond our reasonable control, including carrier
        or customs delays, natural disasters, severe weather, labor disputes, supply shortages, utility or
        communications outages, cyber incidents, government actions, or other similar events. For details, see our{" "}
        <Link href={POLICIES.shipping}>{en.policies.shipping}</Link>.
      </p>

      {heading("policy-section-6")}
      <p>
        Store Front, its affiliates, or its licensors own the Services, including all trademarks, brands, text, images,
        graphics, product reviews, videos, and audio. The Services are protected by trademark, copyright, and other
        intellectual property laws in the United States and elsewhere. Store Front also controls and owns the product
        listings.
      </p>
      <p>
        Neither the purchase nor the delivery of a product grants or transfers any intellectual property rights in that
        product, its design, software, or underlying technology, including patent, copyright, trademark, or other
        proprietary rights. All such rights remain exclusively with Store Front or their original holders.
      </p>
      <p>
        These Terms permit you to use the Services only for personal, noncommercial purposes. Without our prior written
        consent, you may not reproduce, distribute, modify, create derivative works of, communicate to the public,
        publicly perform, republish, download, store, or transmit any material on the Services. Except as expressly
        provided in these Terms, nothing in them grants or may be construed as granting you a license or other rights
        under any patent, trademark, copyright, or other intellectual property of Store Front, Shopify, or any third
        party. Unauthorized use of the Services may violate applicable intellectual property or other laws. Store Front
        reserves all rights not expressly granted here.
      </p>
      <p>
        Store Front’s name, logos, product and service names, designs, and slogans are trademarks of Store Front or its
        affiliates or licensors. You may not use them without Store Front’s prior written permission. Shopify’s name,
        logos, product and service names, designs, and slogans are trademarks of Shopify. All other names, logos,
        product and service names, designs, and slogans on the Services are trademarks of their respective owners.
      </p>

      {heading("policy-section-7")}
      <p>
        As part of the Services, we may give you access to customer tools provided by third parties. We do not monitor
        or control those tools or have any input into them. You acknowledge and agree that we provide access to these
        tools “as is” and “as available,” without any warranties, representations, conditions, or endorsements of any
        kind. We have no liability arising from or related to your use of optional third-party tools.
      </p>
      <p>
        You use any optional tools offered through the site entirely at your own risk and discretion. Before using them,
        make sure you understand and accept the terms under which the relevant third party provides them. In the future,
        we may also offer new features through the Services, including new tools and resources. These features will also
        form part of the Services and will be subject to these Terms.
      </p>

      {heading("policy-section-8")}
      <p>
        The Services may include materials and hyperlinks to websites provided or operated by third parties, including
        embedded third-party features. We are not responsible for examining or evaluating the content or accuracy of
        third-party materials or websites you choose to access. If you leave the Services to access these materials or
        third-party sites, you do so at your own risk.
      </p>
      <p>
        We are not liable for any harm or damage related to visiting third-party websites or purchasing or using
        products, services, resources, or content on those sites. Please review third parties’ policies and practices
        carefully and make sure you understand them before entering into a transaction. Direct any complaints, claims,
        concerns, or questions about third-party products and services to the relevant third party.
      </p>

      {heading("policy-section-9")}
      <p>
        Store Front uses Shopify’s systems to provide the Services to you. When you use the Services, your device
        communicates with Shopify’s systems to deliver the Services. Section 10 explains how Shopify uses and processes
        information from these interactions.
      </p>
      <p>
        All sales and purchases in our store are directly between you and Store Front. By using the Services, you
        acknowledge and agree that Shopify is not responsible for any aspect of sales between you and Store Front,
        including any injury, damage, or loss arising from products or services you purchase. You expressly release
        Shopify and its affiliates from all claims, damages, and liabilities arising from or related to your purchases
        and transactions with Store Front.
      </p>

      {heading("policy-section-10")}
      <p>
        Our <Link href={POLICIES.privacy}>{en.policies.privacy}</Link> explains how we collect, use, and disclose
        certain personal information obtained through your use of the Services. By using the Services, you acknowledge
        that you have read this Privacy Policy.
      </p>
      <p>
        Shopify hosts the Services. As you browse and interact with them, Shopify collects, uses, processes, and stores
        personal information about your access to and use of the Services, including information about your
        transactions. Shopify may use this information for purposes including providing, protecting, and improving the
        Services, processing transactions, and helping prevent fraudulent orders on this website and other websites that
        use Shopify.
      </p>
      <p>
        Information collected when you access or use the Services, including information collected automatically about
        your browsing activity, is transmitted to and shared with Shopify and third parties to provide the Services to
        you. They may be located outside your country of residence. For more information about how we, Shopify, and our
        partners use your personal information, see our <Link href={POLICIES.privacy}>{en.policies.privacy}</Link> and{" "}
        <a href="https://www.shopify.com/legal/privacy/app-users">Shopify’s Privacy Policy</a>.
      </p>

      {heading("policy-section-11")}
      <p>
        If you submit, upload, post, email, or otherwise communicate ideas, suggestions, feedback, reviews, proposals,
        plans, or other content (collectively, “Feedback”), you grant us a perpetual, worldwide, sublicensable,
        royalty-free license to use, reproduce, modify, publish, distribute, and display that Feedback in any medium for
        any purpose, including commercial use. For example, we may exercise these rights to operate, provide, evaluate,
        enhance, improve, and promote the Services and to fulfill our obligations and exercise our rights under these
        Terms.
      </p>
      <p>
        You represent and warrant that (1) you own or have all necessary rights to your Feedback, (2) you have disclosed
        any compensation or incentives you received in connection with submitting it, and (3) your Feedback complies
        with these Terms. We have no obligation now or in the future to (a) keep Feedback confidential, (b) pay
        compensation for it, or (c) respond to it.
      </p>
      <p>
        We may, but are not required to, monitor, edit, or remove Feedback that we determine, in our sole discretion, is
        unlawful, offensive, threatening, libelous, defamatory, pornographic, obscene, or otherwise objectionable, or
        that violates any party’s intellectual property rights or these Terms.
      </p>
      <p>
        You agree that your Feedback will not infringe any third party’s rights, including copyright, trademark,
        privacy, personality, or other personal or proprietary rights. You also agree that your Feedback will contain no
        defamatory, otherwise unlawful, abusive, or obscene material and no computer virus or other malware that could
        affect the operation of the Services or any related website.
      </p>
      <p>
        You may not use a false email address, impersonate someone else, or otherwise mislead us or third parties about
        the origin of any Feedback. You are solely responsible for your Feedback and its accuracy. We assume no
        responsibility or liability for any Feedback posted by you or any third party.
      </p>

      {heading("policy-section-12")}
      <p>
        Information on or within the Services may contain typographical errors, inaccuracies, or omissions relating to
        product descriptions, pricing, promotions, offers, shipping charges, transit times, or availability. We reserve
        the right to correct any errors, inaccuracies, or omissions and, if information is inaccurate, to change or
        update it or cancel orders, even after you submit an order. If we cancel an order after payment, we will issue
        any refund required by applicable law.
      </p>

      {heading("policy-section-13")}
      <p>
        13.1 You may access and use the Services only for lawful purposes. You may not, directly or indirectly, access
        or use the Services (a) for any unlawful or malicious purpose, (b) to violate any international, federal, or
        state regulations, rules, or laws or any local ordinance, (c) to infringe or violate our intellectual property
        rights or those of others, (d) to harass, abuse, insult, harm, defame, slander, disparage, threaten, or
        otherwise injure our employees or any other person, (e) to transmit false or misleading information, (f) to
        send, knowingly receive, upload, download, use, or reuse any material that does not comply with these Terms, (g)
        to transmit or arrange for the transmission of advertising or promotional material, including junk mail, chain
        letters, spam, or similar solicitations, (h) to impersonate or attempt to impersonate any person or entity, or
        (i) to engage in conduct that restricts or inhibits anyone else’s use or enjoyment of the Services or that, in
        our judgment, may harm Store Front, Shopify, or users of the Services or expose any of them to liability.
      </p>
      <p>
        13.2 You also agree not to (a) upload or transmit viruses or any other malicious code that is or could be used
        to affect the functionality or operation of the Services, (b) reproduce, duplicate, copy, extract, sell, resell,
        or exploit any part of the Services, (c) collect or track others’ personal information, (d) use the Services for
        spamming, phishing, pharming, or pretexting, (e) use robots, spiders, scraping, data gathering and extraction
        tools, automated devices or processes, AI tools such as agentic AI, or automated or manual means to access the
        Services, or (f) interfere with, circumvent, or bypass security or authentication features, robot exclusion
        headers, or any other measures we use to restrict access to the Services. We reserve the right to suspend,
        disable, or terminate your account at any time without notice if we determine you have violated any of these
        Terms.
      </p>

      {heading("policy-section-14")}
      <p>
        14.1 This section (the “Agent Terms”) applies if you use, authorize, enable, or deploy an Agent to access, use,
        or interact with any of the Services. An “Agent” is software or a service that can take autonomous or
        semi-autonomous actions on behalf of or at the direction of a person or entity without direct supervision and
        can do so on behalf of or using that person’s device.
      </p>
      <p>
        14.2 An Agent may not access, use, or interact with the Services unless it identifies itself at all times and
        operates in strict compliance with Section 14.4 below. An Agent may not access, use, or interact with any
        Service if we have asked it to refrain from doing so.
      </p>
      <p>
        14.3 We may restrict whether and how an Agent accesses, uses, and interacts with the Services, including by
        technical means.
      </p>
      <p>
        14.4 An Agent must (a) identify every HTTP/HTTPS request as coming from an Agent and disclose its name by
        including “Agent/[agent name]” in the request’s user-agent string, (b) never conceal or obscure that access,
        use, or interaction comes from an Agent, including by (i) mimicking human behavior or interaction patterns or
        (ii) completing or bypassing CAPTCHAs or measures intended to distinguish computer use from human use, (c)
        answer truthfully any question or prompt seeking to determine whether an interaction comes from a human or a
        computer, and (d) never bypass or otherwise evade any measure intended to block, restrict, change, or control
        whether or how an Agent accesses, uses, or interacts with the Services.
      </p>

      {heading("policy-section-15")}
      <p>
        We may terminate this agreement or your access to the Services or any part of them at our sole discretion, at
        any time and without notice. You remain liable for all amounts due up to and including the termination date.
      </p>
      <p>
        The provisions on intellectual property, feedback, termination, disclaimer of warranties, limitation of
        liability, indemnification, severability, waiver, entire agreement, assignment, governing law, and the Privacy
        Policy continue to apply after termination, as do any other provisions that by their nature should survive
        termination.
      </p>

      {heading("policy-section-16")}
      <p>
        Information presented on or through the Services is provided for general information only. We do not warrant its
        accuracy, completeness, or usefulness. You rely on this information entirely at your own risk. We disclaim all
        liability arising from reliance on these materials by you, other visitors to the Services, or anyone who may
        have been informed of their contents.
      </p>
      <p>
        Unless Store Front expressly states otherwise, the Services and all products offered through them are provided
        for your use “as is” and “as available,” without representations, warranties, or conditions of any kind, express
        or implied. This includes all implied warranties or conditions of merchantability, merchantable quality, fitness
        for a particular purpose, durability, title, and noninfringement. We do not guarantee, represent, or warrant
        that your use of the Services will be uninterrupted, timely, secure, or error-free. Some jurisdictions restrict
        or prohibit disclaimers of implied or other warranties, so the disclaimers above may not apply to you.
      </p>

      {heading("policy-section-17")}
      <p>
        To the fullest extent permitted by law, in no event will Store Front, our partners, directors, officers,
        employees, affiliates, agents, contractors, service providers, or licensors, or Shopify or its affiliates, be
        liable for any injury, loss, claim, or direct, indirect, incidental, punitive, special, or consequential
        damages, including lost profits, lost revenue, lost savings, loss of data, replacement costs, or similar
        damages. This applies whether the claim is based on contract, tort (including negligence), strict liability, or
        any other basis and arises from your use of any of the Services or any products obtained through them or
        otherwise relates in any way to your use of the Services or any product.
      </p>
      <p>
        This limitation includes claims involving errors or omissions in any content and losses or damages of any kind
        resulting from use of the Services or any content or product posted, transmitted, or otherwise made available
        through the Services, even if advised of the possibility of such losses or damages. Nothing in these Terms
        excludes or limits liability that applicable law does not allow us to exclude or limit.
      </p>

      {heading("policy-section-18")}
      <p>
        You agree to indemnify, defend, and hold harmless Store Front, Shopify, and our affiliates, partners, officers,
        directors, employees, agents, contractors, licensors, and service providers against any losses, damages,
        liabilities, or claims payable to third parties, including reasonable attorneys’ fees, arising from or related
        to (1) your breach of these Terms or documents incorporated by reference, (2) your violation of any law or the
        rights of a third party, or (3) your access to and use of the Services.
      </p>
      <p>
        We will notify you of any claim subject to indemnification. A delay in giving notice will not relieve you of
        your obligations unless it materially prejudices you. We may control the defense and settlement of the claim at
        your expense, including the choice of counsel. We will not settle any claim that requires a nonmonetary
        obligation from you without your consent, which you may not unreasonably withhold. You agree to cooperate in the
        defense of any indemnified claim, including by providing relevant documents.
      </p>

      {heading("policy-section-19")}
      <p>
        If any provision of these Terms is found to be unlawful, void, or unenforceable, it remains enforceable to the
        fullest extent permitted by applicable law. The unenforceable portion will be deemed severed from these Terms.
        That determination will not affect the validity or enforceability of the remaining provisions.
      </p>
      <p>
        Nothing in these Terms limits your rights under applicable consumer protection laws or other laws that cannot be
        waived by contract. If any part of these Terms conflicts with those rights, those rights prevail.
      </p>

      {heading("policy-section-20")}
      <p>
        Our failure to exercise or enforce any right or provision of these Terms does not constitute a waiver of that
        right or provision. These Terms and any policies or operating rules we post on this site or in connection with
        the Services constitute the entire agreement and understanding between you and us and govern your use of the
        Services. They supersede all prior or contemporaneous agreements, communications, and proposals between you and
        us, whether oral or written, including previous versions of these Terms. Any ambiguity in interpreting these
        Terms will not be construed against the party that drafted them.
      </p>

      {heading("policy-section-21")}
      <p>
        You may not delegate, transfer, or assign this agreement or any of your rights or obligations under these Terms
        without our prior written consent. Any attempt to do so is void. We may transfer, assign, or delegate these
        Terms and our rights and obligations without your consent or prior notice.
      </p>

      {heading("policy-section-22")}
      <p>
        The laws of the jurisdiction where Store Front is headquartered or incorporated govern these Terms, regardless
        of conflict of laws principles. Except where applicable law prohibits it, you and Store Front agree to the
        jurisdiction and venue of the courts in that jurisdiction. You and Store Front consent to venue and personal
        jurisdiction in those courts. Nothing in this section limits your right to bring a claim in your local courts or
        to rely on mandatory laws that apply where you live.
      </p>

      {heading("policy-section-23")}
      <p>
        These Terms may be available in languages other than English. To the extent that the English version and a
        version in another language differ or conflict, the most recent English version of these Terms prevails. Any
        dispute arising from these Terms will be resolved in English unless Store Front decides otherwise at its sole
        discretion or applicable law requires otherwise.
      </p>

      {heading("policy-section-24")}
      <p>
        The headings in this agreement are included for convenience only and do not limit or otherwise affect these
        Terms.
      </p>

      {heading("policy-section-25")}
      <p>
        By using the Services or placing an order, you consent to receiving transaction and service communications from
        us electronically, including by email, through notifications in your account, or through posts on the Services.
        These communications may concern your orders, account, purchases, returns, these Terms, or other matters related
        to the Services. You are responsible for keeping your contact information up to date.
      </p>

      {heading("policy-section-26")}
      <p>You can review the latest version of these Terms on this page at any time.</p>
      <p>
        We reserve the right, at our sole discretion, to update, change, or replace any part of these Terms by posting
        updates and changes on our website. You are responsible for checking the website periodically for changes. We
        will notify you of material changes to these Terms in accordance with applicable law. Those changes will take
        effect on the date specified in the notice. By continuing to use or access the Services after we post changes to
        these Terms, you accept those changes.
      </p>
    </>
  );
}
