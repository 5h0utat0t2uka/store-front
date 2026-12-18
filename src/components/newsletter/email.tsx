import {
  Body,
  Img,
  Button,
  Column,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  render,
  Row,
  Section,
  Text,
} from "react-email";
import { META } from "@/constants";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

type Props = { locale: Locale; link: string };

const messages = {
  ja: {
    title: "メールマガジン登録の確認",
    greeting: `${META.name} のメールマガジンにお申し込みいただき、ありがとうございます。`,
    instruction: "1時間以内に確認ページを開き、「購読する」を押して登録を完了してください。",
    button: "確認ページを開く",
    notice: "お申し込みに心当たりがない場合は、このメールを破棄してください。",
  },
  en: {
    title: "Confirm your newsletter subscription",
    greeting: `Thank you for signing up for the ${META.name} newsletter.`,
    instruction: "Please open the confirmation page and confirm your subscription within one hour.",
    button: "Open confirmation page",
    notice: "If you didn’t request this subscription, you can ignore this email.",
  },
};

export default function ConfirmationEmail({ locale, link }: Props) {
  const { title, greeting, instruction, button, notice } = messages[locale];
  return (
    <Html lang={locale}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <style>{`
          @media (min-width: 601px) {
            .outer { padding: 32px 0 !important; }
            .frame { padding: 16px 24px !important; }
            .content { padding: 80px 40px !important; }
            h1 { font-size: 28px !important; }
          }
        `}</style>
      </Head>
      <Body
        lang={locale}
        style={{ margin: 0, backgroundColor: "#f3f4f6", fontFamily: 'Arial, "Hiragino Sans", Meiryo, sans-serif' }}
      >
        <Preview>{instruction}</Preview>
        <Section tdClassName="outer" style={{ padding: 0 }}>
          <Container tdClassName="frame" style={{ maxWidth: 640, padding: "16px 8px", backgroundColor: "#ffffff" }}>
            <Section style={{ padding: "32px 16px" }}>
              <Row>
                <Column width={32}>
                  <Img
                    src={`https://${META.domain}/logo.png`}
                    width={24}
                    height={24}
                    alt=""
                    style={{ borderRadius: "50%" }}
                  />
                </Column>
                <Column style={{ fontSize: 16, fontWeight: 600 }}>{META.name}</Column>
              </Row>
            </Section>

            <Section
              tdClassName="content"
              style={{ padding: "48px 24px", backgroundColor: "#f3f4f6", borderRadius: 8 }}
            >
              <Heading style={{ margin: "0 0 32px", fontSize: 24, lineHeight: 1.3, color: "#14171e" }}>{title}</Heading>
              <Text style={paragraph}>{greeting}</Text>
              <Text style={paragraph}>{instruction}</Text>
              <Button
                href={link}
                rel="noopener noreferrer"
                style={{
                  boxSizing: "border-box",
                  padding: "14px 24px",
                  borderRadius: 6,
                  backgroundColor: "#14171e",
                  color: "#ffffff",
                  fontSize: 14,
                  fontWeight: 400,
                  textAlign: "center",
                }}
              >
                {button}
              </Button>
            </Section>
            <Text style={{ margin: "32px 24px 16px", textAlign: "center", color: "#62656b", fontSize: 14 }}>
              {notice}
            </Text>
          </Container>
        </Section>
      </Body>
    </Html>
  );
}

ConfirmationEmail.PreviewProps = {
  locale: DEFAULT_LOCALE,
  link: "#preview-only",
} satisfies Props;

export async function renderConfirmationEmail(locale: Locale, link: string) {
  const { title, greeting, instruction, notice } = messages[locale];
  return {
    subject: `${META.name} — ${title}`,
    text: [greeting, instruction, link, notice].join("\n\n"),
    html: await render(<ConfirmationEmail locale={locale} link={link} />),
  };
}

const paragraph = { margin: "0 0 24px", maxWidth: 420, color: "#43454b", fontSize: 16, lineHeight: 1.6 };
