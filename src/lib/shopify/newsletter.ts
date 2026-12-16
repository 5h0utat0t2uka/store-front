import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { adminGraphql } from "./admin.ts";

const field = { namespace: "$app:newsletter", key: "verification" };
const resendInterval = 5 * 60_000;
const lifetime = 60 * 60_000;

type Verification = { issuedAt: number; hash: string } | { used: true };
type Customer = {
  id: string;
  defaultEmailAddress: {
    emailAddress: string;
    marketingState: string;
    marketingUpdatedAt: string | null;
  } | null;
  verification: { compareDigest: string; jsonValue: Verification } | null;
};

const addressFields = `id defaultEmailAddress { emailAddress marketingState marketingUpdatedAt }`;
const customerFields = `
  ${addressFields}
  verification: metafield(namespace: "${field.namespace}", key: "${field.key}") { compareDigest jsonValue }
`;

async function findOrCreateCustomer(email: string) {
  const lookup = async () => {
    const { customerByIdentifier } = await adminGraphql<{ customerByIdentifier: Customer | null }>(
      `query NewsletterCustomer($email: String!) {
        customerByIdentifier(identifier: { emailAddress: $email }) { ${customerFields} }
      }`,
      { email },
    );
    return customerByIdentifier;
  };

  // 配信停止中などの既存顧客の意思は、メールでの確認が済むまで変更しない。
  const existing = await lookup();
  if (existing) return existing;
  const { customerCreate } = await adminGraphql<{ customerCreate: { customer: Customer | null } }>(
    `mutation CreateNewsletterCustomer($input: CustomerInput!) {
      customerCreate(input: $input) { customer { ${customerFields} } }
    }`,
    { input: { email, emailMarketingConsent: { marketingState: "PENDING" } } },
  );
  // 同時申込で別のリクエストが先に作成した場合だけ、再取得して続ける。
  const customer = customerCreate.customer ?? (await lookup());
  if (!customer) throw new Error("Could not create newsletter customer.");
  return customer;
}

// 新規作成も compareDigest: null で条件付きにし、同時発行・二重使用を防ぐ。
async function setVerification(customer: Customer, value: Verification) {
  const { metafieldsSet } = await adminGraphql<{
    metafieldsSet: {
      metafields: { owner: Pick<Customer, "id" | "defaultEmailAddress"> }[] | null;
      userErrors: { code: string }[];
    };
  }>(
    `mutation SetNewsletterVerification($input: MetafieldsSetInput!) {
      metafieldsSet(metafields: [$input]) {
        metafields { owner { ... on Customer { ${addressFields} } } }
        userErrors { code }
      }
    }`,
    {
      input: {
        ...field,
        ownerId: customer.id,
        type: "json",
        value: JSON.stringify(value),
        compareDigest: customer.verification?.compareDigest ?? null,
      },
    },
  );
  if (metafieldsSet.userErrors.some(({ code }) => code === "STALE_OBJECT")) return null;
  const owner = metafieldsSet.metafields?.[0]?.owner;
  if (metafieldsSet.userErrors.length || owner?.id !== customer.id) {
    throw new Error("Could not save newsletter verification.");
  }
  return owner;
}

// 宛先や同意状況が変わった後は、変更前に発行したリンクでは確認できない。
function digest(customer: Pick<Customer, "id" | "defaultEmailAddress">, token: string) {
  const { emailAddress, marketingState, marketingUpdatedAt } = customer.defaultEmailAddress ?? {};
  return createHash("sha256")
    .update(JSON.stringify([customer.id, emailAddress, marketingState, marketingUpdatedAt, token]))
    .digest();
}

export async function issueVerification(email: string) {
  const customer = await findOrCreateCustomer(email);
  const address = customer.defaultEmailAddress;
  if (!address || address.emailAddress.toLowerCase() !== email.toLowerCase()) {
    throw new Error("Could not resolve newsletter address.");
  }
  if (!["NOT_SUBSCRIBED", "UNSUBSCRIBED", "PENDING"].includes(address.marketingState)) return null;
  const previous = customer.verification?.jsonValue;
  const issuedAt = Date.now();
  if (previous && "issuedAt" in previous && issuedAt - previous.issuedAt < resendInterval) return null;

  const token = randomBytes(32).toString("base64url");
  const hash = digest(customer, token).toString("hex");
  const owner = await setVerification(customer, { hash, issuedAt });
  if (!owner || digest(owner, token).toString("hex") !== hash) return null;
  return { code: `${customer.id.split("/").at(-1)}.${token}`, hash, email: address.emailAddress };
}

export async function confirmSubscription(code: string) {
  const match = /^([1-9]\d{0,19})\.([\w-]{43})$/.exec(code);
  if (!match) return false;
  const [, id, token] = match;
  const { customer } = await adminGraphql<{ customer: Customer | null }>(
    `query NewsletterVerification($id: ID!) { customer(id: $id) { ${customerFields} } }`,
    { id: `gid://shopify/Customer/${id}` },
  );
  const verification = customer?.verification?.jsonValue;
  if (!customer?.defaultEmailAddress || !verification || !("hash" in verification)) return false;
  const { hash, issuedAt } = verification;
  const now = Date.now();
  if (!Number.isSafeInteger(issuedAt) || now < issuedAt || now - issuedAt >= lifetime) return false;
  if (!/^[0-9a-f]{64}$/.test(hash) || !timingSafeEqual(digest(customer, token), Buffer.from(hash, "hex"))) return false;

  // 先に使用済みにする。購読更新に失敗した場合も、再申込で新しいリンクを発行できる。
  const owner = await setVerification(customer, { used: true });
  if (!owner || digest(owner, token).toString("hex") !== hash) return false;
  const { customerEmailMarketingConsentUpdate: result } = await adminGraphql<{
    customerEmailMarketingConsentUpdate: {
      customer: {
        defaultEmailAddress: { emailAddress: string; marketingState: string; marketingOptInLevel: string } | null;
      } | null;
      userErrors: { field: string[] | null }[];
    };
  }>(
    `mutation ConfirmNewsletter($input: CustomerEmailMarketingConsentUpdateInput!) {
      customerEmailMarketingConsentUpdate(input: $input) {
        customer { defaultEmailAddress { emailAddress marketingState marketingOptInLevel } }
        userErrors { field }
      }
    }`,
    {
      input: {
        customerId: customer.id,
        emailMarketingConsent: {
          marketingState: "SUBSCRIBED",
          marketingOptInLevel: "CONFIRMED_OPT_IN",
          consentUpdatedAt: new Date(now).toISOString(),
        },
      },
    },
  );
  const saved = result.customer?.defaultEmailAddress;
  if (
    result.userErrors.length ||
    saved?.emailAddress !== customer.defaultEmailAddress.emailAddress ||
    saved.marketingState !== "SUBSCRIBED" ||
    saved.marketingOptInLevel !== "CONFIRMED_OPT_IN"
  ) {
    throw new Error("Could not confirm newsletter subscription.");
  }
  return true;
}
