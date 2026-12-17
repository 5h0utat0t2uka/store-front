import { initBotId } from "botid/client/core";

const env = process.env.NEXT_PUBLIC_VERCEL_ENV;
if (env === "preview" || env === "production") {
  initBotId({
    protect: [
      {
        path: "/*",
        method: "POST",
        advancedOptions: { checkLevel: "basic" },
      },
    ],
  });
}
