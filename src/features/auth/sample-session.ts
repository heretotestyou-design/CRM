import { cookies } from "next/headers";
import { salesSampleRoute } from "./sample-account";

const cookieName = "ceramica_sales_sample";
const sessionValue = "sales-person";
const sessionSeconds = 8 * 60 * 60;

// This cookie opens only the public sample workspace. Live CRM access uses a separate identity.
export async function hasSalesSampleSession() {
  return (await cookies()).get(cookieName)?.value === sessionValue;
}

export async function setSalesSampleSession(active: boolean) {
  (await cookies()).set(cookieName, active ? sessionValue : "", {
    path: salesSampleRoute,
    maxAge: active ? sessionSeconds : 0,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
}
