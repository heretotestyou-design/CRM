import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";

const base = new URL(process.argv[2] ?? "http://127.0.0.1:4315");
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET;
const local = base.protocol === "http:" && base.hostname === "127.0.0.1";
const vercel = base.protocol === "https:" && base.hostname.endsWith(".vercel.app");
assert.ok((local || vercel) && !base.username && !base.password && base.pathname === "/" && !base.search && !base.hash,
  "Provide a loopback origin or a Vercel deployment URL.");

async function request(path) {
  const url = new URL(path, base);
  assert.equal(url.origin, base.origin, "CRM smoke requests must remain on the requested deployment.");
  return fetch(url, {
    headers: vercel && bypass ? { "x-vercel-protection-bypass": bypass } : {},
    redirect: "manual",
    signal: AbortSignal.timeout(8_000),
  });
}

async function page(path) {
  const response = await request(path);
  if (vercel && (response.status === 401 || response.status === 403)) {
    throw new Error(`${path} is protected. Verify the environment’s VERCEL_AUTOMATION_BYPASS_SECRET.`);
  }
  assert.equal(response.status, 200, `Expected HTTP 200 for ${path}`);
  assert.match(response.headers.get("content-type") ?? "", /text\/html/i);
  return response.text();
}

async function waitForServer() {
  let failure;
  for (let attempt = 0; attempt < 12; attempt++) {
    try {
      const response = await request("/");
      await response.body?.cancel();
      if (response.status < 500) return;
      failure = new Error(`CRM returned HTTP ${response.status}`);
    } catch (error) {
      failure = error;
    }
    await delay(1_000);
  }
  throw new Error("The CRM did not become ready.", { cause: failure });
}

await waitForServer();
const html = await page("/");
assert.match(html, /<title[^>]*>[^<]*Ceramica/i, "Expected the Ceramica page title.");

const signIn = await page("/sign-in");
for (const [path, markup] of [["/", html], ["/sign-in", signIn]]) {
  assert.match(markup, /<h1\b[^>]*>[\s\S]*?CRM for[\s\S]*?tile empires\.<\/span><\/h1>/i, `Expected the CRM headline on ${path}.`);
  assert.match(markup, /<h2[^>]*>Sign in<\/h2>/i, `Expected sign-in heading on ${path}.`);
  assert.match(markup, /id="work-email"/, `Expected work email field on ${path}.`);
  assert.match(markup, /id="password"/, `Expected password field on ${path}.`);
}

const sales = await request("/sales");
if ([303, 307, 308].includes(sales.status)) {
  assert.equal(new URL(sales.headers.get("location") ?? "/", base).pathname, "/sign-in");
  await sales.body?.cancel();
} else {
  assert.equal(sales.status, 200, "Expected a sign-in redirect for the sample sales workspace.");
  const markup = await sales.text();
  assert.match(markup, /http-equiv="refresh" content="[^"]*url=\/sign-in"/i);
  assert.ok(!markup.includes("Aarav Builders"), "Sample leads should load after sign-in.");
}

const assets = [...html.matchAll(/(?:src|href)="(\/_next\/static\/[^"]+?\.(?:js|css)(?:\?[^"]*)?)"/g)].map((match) => match[1]);
for (const [extension, contentType] of [["js", /javascript/i], ["css", /text\/css/i]]) {
  const asset = assets.find((path) => new URL(path, base).pathname.endsWith(`.${extension}`));
  assert.ok(asset, `Expected a bundled ${extension} asset in the CRM page.`);
  const response = await request(asset.replaceAll("&amp;", "&"));
  assert.equal(response.status, 200, `Could not load the CRM ${extension} bundle.`);
  assert.match(response.headers.get("content-type") ?? "", contentType);
  await response.body?.cancel();
}

if (existsSync(new URL("../../src/app/test/page.tsx", import.meta.url))) {
  const preview = await page("/test");
  assert.match(preview, /Owner Control Center/i, "Expected the sample CRM at /test.");
  assert.match(preview, /<meta name="robots" content="[^"]*noindex/i, "Expected the sample CRM to opt out of search indexing.");
}
console.log("Verified CRM page, JavaScript bundle and stylesheet.");
