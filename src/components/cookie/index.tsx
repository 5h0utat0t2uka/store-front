import styles from "./index.module.css";

export function CookieConsent() {
  return (
    <div className={styles.consent}>
      <h4>クッキーの利用について</h4>
      <p>
        当サイトでは、同意を得られた場合のみクッキーを利用します。
        <br />
        詳細はプライバシーポリシーをご確認ください。
      </p>
      <div>
        <button type="button">拒否</button>
        <button type="button">許可</button>
        <button type="button">設定</button>
      </div>
    </div>
  );
}
