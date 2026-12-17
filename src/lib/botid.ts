import "server-only";
import { checkBotId } from "botid/server";

export async function isHumanSubmission(): Promise<boolean> {
  // ローカルの next start でも NODE_ENV は production になる。
  const env = process.env.VERCEL_ENV;
  if (env === "development" || (!env && process.env.VERCEL !== "1")) return true;
  try {
    const result = await checkBotId({ advancedOptions: { checkLevel: "basic" } });
    // 送信操作は人によるものに限り、判定のスキップや不完全な応答も通さない。
    return result.isBot === false && result.isHuman && !result.isVerifiedBot && !result.bypassed;
  } catch {
    console.error("BotID verification failed.");
    return false;
  }
}
