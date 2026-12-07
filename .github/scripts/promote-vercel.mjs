import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

const { DEPLOYMENT_URL, GITHUB_SHA, VERCEL_ORG_ID, VERCEL_PROJECT_ID, VERCEL_TOKEN } = process.env;
assert.ok(GITHUB_SHA && VERCEL_ORG_ID && VERCEL_PROJECT_ID && VERCEL_TOKEN, "Promotion requires commit and Vercel credentials.");

const deploymentUrl = new URL(DEPLOYMENT_URL);
assert.ok(deploymentUrl.protocol === "https:" && deploymentUrl.hostname.endsWith(".vercel.app")
  && !deploymentUrl.username && !deploymentUrl.password && deploymentUrl.pathname === "/"
  && !deploymentUrl.port && !deploymentUrl.search && !deploymentUrl.hash, "Expected a Vercel deployment URL.");

async function request(path, method = "GET") {
  const url = new URL(path, "https://api.vercel.com");
  if (VERCEL_ORG_ID.startsWith("team_")) url.searchParams.set("teamId", VERCEL_ORG_ID);
  const response = await fetch(url, {
    method,
    headers: { Authorization: `Bearer ${VERCEL_TOKEN}` },
    redirect: "error",
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    const code = payload?.error?.code;
    const suffix = typeof code === "string" && /^[a-z0-9_]+$/i.test(code) ? ` (${code})` : "";
    throw new Error(`Vercel ${method} ${path} returned HTTP ${response.status}${suffix}.`);
  }
  return response;
}

const { id, projectId, target, readyState, url, meta } = await (await request(
  `/v13/deployments/${encodeURIComponent(deploymentUrl.hostname)}`,
)).json();
assert.match(id, /^dpl_[a-zA-Z0-9]+$/);
assert.equal(url, deploymentUrl.hostname);
assert.equal(projectId, VERCEL_PROJECT_ID, "Deployment belongs to a different project.");
assert.equal(target, "production", "Expected a staged production deployment.");
assert.equal(readyState, "READY", "Deployment is not ready.");
assert.equal(meta?.githubCommitSha ?? meta?.gitCommitSha, GITHUB_SHA, "Deployment was built from a different commit.");

const projectPath = `/v9/projects/${encodeURIComponent(VERCEL_PROJECT_ID)}`;
const currentProduction = async () => (await (await request(projectPath)).json()).targets?.production?.id;

if (await currentProduction() !== id) {
  const response = await request(`/v10/projects/${encodeURIComponent(VERCEL_PROJECT_ID)}/promote/${id}`, "POST");
  await response.body?.cancel();
}

for (let attempt = 0; attempt < 24; attempt++) {
  if (await currentProduction() === id) {
    console.log(`Verified production now serves commit ${GITHUB_SHA}.`);
    process.exit(0);
  }
  await delay(5_000);
}
throw new Error("Vercel did not confirm production promotion within two minutes.");
