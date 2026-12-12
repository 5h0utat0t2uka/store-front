import { POLICIES } from "@/constants";
import Link from "@/i18n/client";
import ja from "@/i18n/dictionaries/ja";

export function renderBody() {
  return (
    <>
      <time dateTime="2026-12-01">最終更新日: 2026年12月1日</time>
      <div id="table-wrap">
        <table aria-label={ja.policies.legal}>
          <tbody>
            <tr>
              <th scope="row">販売者</th>
              <td>法人名または個人事業主の場合は事業主名</td>
            </tr>
            <tr>
              <th scope="row">責任代表</th>
              <td>担当者氏名</td>
            </tr>
            <tr>
              <th scope="row">住所</th>
              <td>
                107-0062 東京都港区南青山 2-15-6
                <br />
                ループ青山ビル
              </td>
            </tr>
            <tr>
              <th scope="row">電話番号</th>
              <td>03-0000-0000</td>
            </tr>
            <tr>
              <th scope="row">メールアドレス</th>
              <td>
                <a href="mailto:contact@example.com">contact@example.com</a>
              </td>
            </tr>
            <tr>
              <th scope="row">サポート時間</th>
              <td>
                電話連絡は年末年始を除く平日10:00-18:00
                <br />
                問い合わせフォームからのご連絡は通常3営業日以内に返信します
              </td>
            </tr>
            <tr>
              <th scope="row">販売価格</th>
              <td>税込価格</td>
            </tr>
            <tr>
              <th scope="row">配送手数料</th>
              <td>
                日本国内一律 ¥1,000
                <br />
                一部地域を除く
              </td>
            </tr>
            <tr>
              <th scope="row">追加料金 (商品価格以外)</th>
              <td>上記情報には追加料金はありません</td>
            </tr>
            <tr>
              <th scope="row">商品配達期間</th>
              <td>ご注文から1から7営業日以内に発送します</td>
            </tr>
            <tr>
              <th scope="row">決済方法とタイミング</th>
              <td>クレジットカード決済</td>
            </tr>
            <tr>
              <th scope="row">返品期間</th>
              <td>商品出荷より７日以内にお知らせください</td>
            </tr>
            <tr>
              <th scope="row">返金ポリシー</th>
              <td>
                <Link href={POLICIES.refund}>{ja.policies.refund}</Link>
              </td>
            </tr>
            <tr>
              <th scope="row">返品配送ポリシー</th>
              <td>
                商品不良や誤配送等の場合は弊社負担
                <br />
                それ以外はお客様のご負担となります
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  );
}
