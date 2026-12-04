const {
  WHATSAPP_ACCESS_TOKEN,
  WHATSAPP_PHONE_NUMBER_ID,
  WHATSAPP_GROUP_ID,
  CHECK_RESULT,
  DEPLOY_RESULT,
  GITHUB_REPOSITORY,
  GITHUB_RUN_ID,
  GITHUB_RUN_ATTEMPT,
  GITHUB_SERVER_URL,
} = process.env;

if (!WHATSAPP_ACCESS_TOKEN || !/^\d+$/.test(WHATSAPP_PHONE_NUMBER_ID ?? "") || !WHATSAPP_GROUP_ID?.trim()) {
  throw new Error("Configure the WhatsApp access token, business phone number ID, and API group ID in GitHub Actions secrets.");
}

const runUrl = `${GITHUB_SERVER_URL}/${GITHUB_REPOSITORY}/actions/runs/${GITHUB_RUN_ID}/attempts/${GITHUB_RUN_ATTEMPT}`;
const response = await fetch(`https://graph.facebook.com/v27.0/${WHATSAPP_PHONE_NUMBER_ID}/messages`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${WHATSAPP_ACCESS_TOKEN}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    messaging_product: "whatsapp",
    recipient_type: "group",
    to: WHATSAPP_GROUP_ID.trim(),
    type: "text",
    text: {
      preview_url: false,
      body: `Ceramica CRM CI/CD · main\nChecks: ${CHECK_RESULT}\nVercel: ${DEPLOY_RESULT}\n${runUrl}`,
    },
  }),
  signal: AbortSignal.timeout(15_000),
});

const result = await response.json().catch(() => null);
if (!response.ok || !result?.messages?.[0]?.id) {
  const code = Number.isInteger(result?.error?.code) ? `, Meta code ${result.error.code}` : "";
  throw new Error(`WhatsApp did not accept the status message (HTTP ${response.status}${code}).`);
}
console.log("WhatsApp accepted the status message.");
