export function ProviderLinks() {
  return (
    <ul lang="en">
      <li>
        <details open>
          <summary>Shopify</summary>
          <p>
            <a href="https://www.shopify.com/legal/cookies" target="_blank" rel="noopener noreferrer">
              Cookie Policy
            </a>
          </p>
          <p>
            <a href="https://www.shopify.com/legal/privacy" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>
          </p>
        </details>
      </li>
      <li>
        <details open>
          <summary>Vercel</summary>
          <p>
            <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noopener noreferrer">
              Privacy and Compliance
            </a>
          </p>
          <p>
            <a href="https://vercel.com/legal/privacy-notice" target="_blank" rel="noopener noreferrer">
              Privacy Notice
            </a>
          </p>
        </details>
      </li>
    </ul>
  );
}

export function BrowserLinks() {
  return (
    <ul>
      <li>
        <a href="https://support.google.com/chrome/answer/95647" target="_blank" rel="noopener noreferrer">
          Google Chrome
        </a>
      </li>
      <li>
        <a href="https://support.apple.com/guide/safari/sfri11471/mac" target="_blank" rel="noopener noreferrer">
          Safari
        </a>
      </li>
      <li>
        <a
          href="https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox"
          target="_blank"
          rel="noopener noreferrer"
        >
          Firefox
        </a>
      </li>
    </ul>
  );
}
