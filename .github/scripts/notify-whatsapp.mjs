const {
  WHATSAPP_ACCESS_TOKEN,
  WHATSAPP_PHONE_NUMBER_ID,
  WHATSAPP_GROUP_ID,
  WHATSAPP_TEMPLATE_NAME,
  WHATSAPP_TEMPLATE_LANGUAGE,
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
    type: "template",
    template: {
      name: WHATSAPP_TEMPLATE_NAME || "ceramica_preview_deployment",
      language: { code: WHATSAPP_TEMPLATE_LANGUAGE || "en_US" },
      components: [{ type: "body", parameters: [{ type: "text", text: runUrl }] }],
    },
  }),
  signal: AbortSignal.timeout(15_000),
});

const result = await response.json().catch(() => null);
if (!response.ok || !result?.messages?.[0]?.id) {
  const code = Number.isInteger(result?.error?.code) ? `, Meta code ${result.error.code}` : "";
  throw new Error(`WhatsApp did not accept the preview deployment alert (HTTP ${response.status}${code}).`);
}
console.log("WhatsApp accepted the preview deployment alert.");
