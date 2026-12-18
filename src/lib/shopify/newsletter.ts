import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { adminGraphql } from "./admin.ts";

const field = { namespace: "$app:newsletter", key: "verification" };
const resendInterval = 5 * 60_000;
const lifetime = 60 * 60_000;

// status のない旧データは送信済みとして扱う。
type Verification = { issuedAt: number; hash: string; status?: "sending" | "sent" | "failed" } | { used: true };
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
  const { customerCreate } = await adminGraphql<{
    customerCreate: { customer: Customer | null; userErrors: { field: string[] | null }[] };
  }>(
    `mutation CreateNewsletterCustomer($input: CustomerInput!) {
      customerCreate(input: $input) {
        customer { ${customerFields} }
        userErrors { field }
      }
    }`,
    {
      input: {
        email,
        // PENDING には確認方式の指定が必須。購読は確認ボタンを押すまで保留する。
        emailMarketingConsent: { marketingState: "PENDING", marketingOptInLevel: "CONFIRMED_OPT_IN" },
      },
    },
  );
  // 同時申込で別のリクエストが先に作成した場合だけ、再取得して続ける。
  const customer = customerCreate.customer ?? (await lookup());
  if (!customer) {
    // Shopify の message には入力値が含まれ得るため、エラーの対象項目だけを記録する。
    const fields = customerCreate.userErrors.map(({ field }) => field?.join(".") || "unspecified");
    throw new Error(`Could not create newsletter customer. customerCreate: ${fields.join(", ") || "no userErrors"}`);
  }
  return customer;
}

// 新規作成も compareDigest: null で条件付きにし、同時発行・二重使用を防ぐ。
async function setVerification(customerId: string, compareDigest: string | null, value: Verification) {
  const { metafieldsSet } = await adminGraphql<{
    metafieldsSet: {
      metafields: { compareDigest: string; owner: Pick<Customer, "id" | "defaultEmailAddress"> }[] | null;
      userErrors: { code: string }[];
    };
  }>(
    `mutation SetNewsletterVerification($input: MetafieldsSetInput!) {
      metafieldsSet(metafields: [$input]) {
        metafields { compareDigest owner { ... on Customer { ${addressFields} } } }
        userErrors { code }
      }
    }`,
    {
      input: {
        ...field,
        ownerId: customerId,
        type: "json",
        value: JSON.stringify(value),
        compareDigest,
      },
    },
  );
  if (metafieldsSet.userErrors.some(({ code }) => code === "STALE_OBJECT")) return null;
  const saved = metafieldsSet.metafields?.[0];
  if (metafieldsSet.userErrors.length || !saved?.compareDigest || saved.owner?.id !== customerId) {
    throw new Error("Could not save newsletter verification.");
  }
  return saved;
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
  if (
    previous &&
    "issuedAt" in previous &&
    previous.status !== "failed" &&
    issuedAt - previous.issuedAt < resendInterval
  ) {
    return previous.status === "sending" ? "sending" : null;
  }

  const token = randomBytes(32).toString("base64url");
  const hash = digest(customer, token).toString("hex");
  const saved = await setVerification(customer.id, customer.verification?.compareDigest ?? null, {
    hash,
    issuedAt,
    status: "sending",
  });
  if (!saved) return "sending";
  // 発行時の版にだけ結果を書き込む。確認済み・再発行済みなら上書きしない。
  const setStatus = (status: "sent" | "failed") =>
    setVerification(customer.id, saved.compareDigest, { hash, issuedAt, status });
  if (digest(saved.owner, token).toString("hex") !== hash) {
    await setStatus("failed");
    return null;
  }
  return {
    code: `${customer.id.split("/").at(-1)}.${token}`,
    hash,
    email: address.emailAddress,
    setStatus,
  };
}

async function consumeVerification(id: string, token: string, retry = true): Promise<Customer | null> {
  const { customer } = await adminGraphql<{ customer: Customer | null }>(
    `query NewsletterVerification($id: ID!) { customer(id: $id) { ${customerFields} } }`,
    { id: `gid://shopify/Customer/${id}` },
  );
  if (!customer?.defaultEmailAddress || !customer.verification) return null;
  const verification = customer.verification.jsonValue;
  if (!("hash" in verification) || verification.status === "failed") return null;
  const { hash, issuedAt } = verification;
  const now = Date.now();
  if (!Number.isSafeInteger(issuedAt) || now < issuedAt || now - issuedAt >= lifetime) return null;
  if (!/^[0-9a-f]{64}$/.test(hash) || !timingSafeEqual(digest(customer, token), Buffer.from(hash, "hex"))) return null;

  // 先に使用済みにする。購読更新に失敗した場合も、再申込で新しいリンクを発行できる。
  const saved = await setVerification(customer.id, customer.verification.compareDigest, { used: true });
  // 読み取り直後に sending → sent になった場合は、最新のコードを一度だけ検証し直す。
  if (!saved && verification.status === "sending" && retry) return consumeVerification(id, token, false);
  return saved && digest(saved.owner, token).toString("hex") === hash ? customer : null;
}

export async function confirmSubscription(id: string, token: string) {
  const customer = await consumeVerification(id, token);
  if (!customer?.defaultEmailAddress) return false;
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
          consentUpdatedAt: new Date().toISOString(),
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
