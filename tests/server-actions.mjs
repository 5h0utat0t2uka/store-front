import { readFileSync } from "node:fs";
import { registerHooks } from "node:module";
import ts from "typescript";

// 実際の Server Actions を読み込み、Vercel 上でのみ使える判定を置き換える。
const hooks = registerHooks({
  resolve(specifier, context, next) {
    if (specifier === "server-only") return { url: "data:text/javascript,export{}", shortCircuit: true };
    if (specifier === "botid/server") {
      const source = `
        import { mock } from "node:test";
        export const checkBotId = mock.fn(async () => ({
          isBot: false, isHuman: true, isVerifiedBot: false, bypassed: false
        }));
      `;
      return { url: "data:text/javascript," + encodeURIComponent(source), shortCircuit: true };
    }
    if (specifier.startsWith("@/")) {
      return next(new URL(`../src/${specifier.slice(2)}.ts`, import.meta.url).href, context);
    }
    if (specifier === "./fields") return next("./fields.ts", context);
    if (specifier === "./email") return next("./email.tsx", context);
    return next(specifier, context);
  },
  // Node.js が直接読み込めない TSX だけを変換し、メール本文は実際の React Email で描画する。
  load(url, context, next) {
    if (!url.endsWith(".tsx")) return next(url, context);
    const { outputText } = ts.transpileModule(readFileSync(new URL(url), "utf8"), {
      fileName: url,
      compilerOptions: { target: ts.ScriptTarget.ESNext, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.ReactJSX },
    });
    return { format: "module", source: outputText, shortCircuit: true };
  },
});
export const { checkBotId } = await import("botid/server");
export const { submitContact } = await import("../src/app/[lang]/contact/_components/form/submit.ts");
export const { subscribeToNewsletter, confirmNewsletter } = await import("../src/components/newsletter/subscribe.ts");
hooks.deregister();
