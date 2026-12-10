import { createSectionHeading } from "@/app/[lang]/policies/_components/toc";
import { ContentBody } from "@/components/content";

export const toc = {
  "policy-section-1": "注文の処理",
  "policy-section-2": "配送方法と配達所要時間",
  "policy-section-3": "送料",
  "policy-section-4": "注文の追跡",
  "policy-section-5": "配送先",
  "policy-section-6": "住所の正確性",
  "policy-section-7": "パッケージの紛失、破損、または遅延",
  "policy-section-8": "注文の変更とキャンセル",
};

const SectionHeading = createSectionHeading(toc);

export function ShippingPolicy() {
  return (
    <ContentBody>
      <time dateTime="2026-12-01">最終更新日: 2026年12月1日</time>
      <p>
        Store Front
        でお買い物いただきありがとうございます。このポリシーは、私たちがどのようにお客様の注文を発送するか、いくらかかるか、および購入後にお客様が何を期待できるかについて説明するものです。
      </p>
      <SectionHeading heading="policy-section-1" />
      <p>私たちのウェブサイトに別途記載がない限り、注文はできるだけ早く処理されます。</p>
      <p>配送方法が追跡に対応している場合、注文が発送され次第、追跡番号が記載された確認メールがお客様に届きます。</p>
      <SectionHeading heading="policy-section-2" />
      <p>
        利用可能な配送方法と推定配達所要時間はチェックアウト時に表示されます。配達所要時間はあくまで目安であり保証されるものではなく、注文が発送された時点から計算されます。また、配送業者の遅延、天候、その他の私たちの制御の及ばない事象の影響を受ける場合があります。
      </p>
      <SectionHeading heading="policy-section-3" />
      <p>
        配送手数料は、配送先、注文の重量、および選択した配送方法に基づいてチェックアウト時に計算されます。チェックアウト時に表示されているとおり、特定の注文では標準配送が無料になる場合があります。
      </p>
      <p>
        <strong>カナダの税関、税金、およびその他の適用される料金</strong>
      </p>
      <p>
        カナダに発送される注文には、GST、HST、PST、QST、RST、関税、輸入税、配送業者の仲介手数料や手数料が適用される場合があります。チェックアウト時に税金と輸入料金が計算されている場合、それらは配達時に支払う必要はありません。これらの料金がチェックアウト時に徴収されない場合、配達前または配達時に支払う必要が生じる可能性があり、別途記載がない限り、お客様のご負担となります。
      </p>
      <SectionHeading heading="policy-section-4" />
      <p>
        注文が発送されると、追跡番号とリンク (ある場合)
        が記載された確認メールをお送りします。追跡情報を受け取った後、その情報が更新されるまでに時間がかかる場合がありますのであらかじめご了承ください。
      </p>
      <SectionHeading heading="policy-section-5" />
      <p>現在、日本 への発送を承っています。</p>
      <p>
        国際注文には、関税、輸入税、手数料、税関での遅延が適用される場合があります。チェックアウト時に徴収される該当する料金は、購入を完了する前に表示されます。
      </p>
      <SectionHeading heading="policy-section-6" />
      <p>チェックアウト時に配送先住所をご確認ください。修正が必要な場合は、できるだけ早く私たちにご連絡ください。</p>
      <SectionHeading heading="policy-section-7" />
      <p>注文の紛失、破損、または遅延が発生した場合は、私たちにご連絡ください。配送業者との調整をサポートします。</p>
      <SectionHeading heading="policy-section-8" />
      <p>
        注文の変更やキャンセルが必要な場合は、できるだけ早く私たちにご連絡ください。注文が発送される前であれば変更に対応できる場合がありますが、すでに輸送中の場合は変更することができません。キャンセルされた注文や遅延した注文の返金は、可能な限り速やかに、元の決済方法に対して処理されます。
      </p>
    </ContentBody>
  );
}
