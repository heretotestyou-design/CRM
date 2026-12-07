const { VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID } = process.env;

for (const [name, value] of Object.entries({ VERCEL_TOKEN, VERCEL_ORG_ID, VERCEL_PROJECT_ID })) {
  if (!value?.trim()) throw new Error(`Configure ${name} for this GitHub Actions environment.`);
}

const url = new URL(`https://api.vercel.com/v9/projects/${encodeURIComponent(VERCEL_PROJECT_ID)}`);
if (VERCEL_ORG_ID.startsWith("team_")) url.searchParams.set("teamId", VERCEL_ORG_ID);

const response = await fetch(url, {
  headers: { Authorization: `Bearer ${VERCEL_TOKEN}` },
  redirect: "error",
  signal: AbortSignal.timeout(15_000),
});

if (!response.ok) {
  throw new Error(`Vercel project lookup returned HTTP ${response.status}. Check the deployment token and project IDs.`);
}

const project = await response.json();
if (project.id !== VERCEL_PROJECT_ID || project.name !== "tiles-project" || project.accountId !== VERCEL_ORG_ID) {
  throw new Error("Configured Vercel IDs do not identify the tiles-project deployment target.");
}
console.log("Verified Vercel deployment target: tiles-project");
