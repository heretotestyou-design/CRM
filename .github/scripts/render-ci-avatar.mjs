import { writeFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { AgentAvatar, agentAvatarCss } from "@jamesalmeida/agent-avatars";

const { CHECK_RESULT, DEPLOY_RESULT } = process.env;
const labels = { success: "Passed", failure: "Failed", skipped: "Skipped", cancelled: "Cancelled" };
const check = Object.hasOwn(labels, CHECK_RESULT) ? labels[CHECK_RESULT] : "Unknown";
const deploy = Object.hasOwn(labels, DEPLOY_RESULT) ? labels[DEPLOY_RESULT] : "Unknown";

const status = check === "Passed" && deploy === "Passed"
  ? { title: "Deployment passed", mood: "happy", color: "teal" }
  : check === "Passed" && deploy === "Skipped"
    ? { title: "Checks passed", mood: "focused", color: "ocean" }
    : { title: "Release needs attention", mood: "surprised", color: "clay" };

const avatar = renderToStaticMarkup(createElement(AgentAvatar, {
  mood: status.mood,
  color: status.color,
  shape: "squircle",
  size: 96,
}));

writeFileSync("crm-ci-status.html", `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Ceramica CRM CI/CD status</title>
  <style>
    ${agentAvatarCss}
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #eff5f7; color: #142a40; font: 1rem system-ui, sans-serif; }
    main { width: min(28rem, calc(100% - 4rem)); box-sizing: border-box; padding: 2rem; text-align: center; background: white; border: 1px solid #dce6ed; border-radius: 1rem; }
    h1 { margin: 0.75rem 0; font-size: 1.5rem; }
    p { margin: 0.25rem 0; }
  </style>
</head>
<body>
  <main>
    ${avatar}
    <p>Ceramica CRM</p>
    <h1>${status.title}</h1>
    <p>Checks · ${check}</p>
    <p>Vercel · ${deploy}</p>
  </main>
</body>
</html>
`);

const { GITHUB_STEP_SUMMARY, GITHUB_REPOSITORY, GITHUB_SHA } = process.env;
if (GITHUB_STEP_SUMMARY) {
  const avatarUrl = GITHUB_REPOSITORY && GITHUB_SHA
    ? `https://raw.githubusercontent.com/${GITHUB_REPOSITORY}/${GITHUB_SHA}/.github/assets/ci-avatars/${status.mood}.gif`
    : "";
  const avatarImage = avatarUrl
    ? `<img src="${avatarUrl}" alt="CI avatar" width="144" height="144">\n\n[Open the animated GIF](${avatarUrl})\n\n`
    : "";
  writeFileSync(GITHUB_STEP_SUMMARY,
    `## ${status.title}\n\n${avatarImage}- Checks: ${check}\n- Vercel: ${deploy}\n\nDownload **crm-ci-status** from this run’s artifacts for the standalone HTML card.\n`,
    { flag: "a" },
  );
}
