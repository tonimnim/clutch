import axios from "axios";

const WHATSAPP_API_URL = "https://graph.facebook.com/v21.0";

export async function sendTextMessage(params: {
  to: string;
  message: string;
}) {
  const { data } = await axios.post(
    `${WHATSAPP_API_URL}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      to: params.to,
      type: "text",
      text: { body: params.message },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );

  return data;
}

export async function sendTemplateMessage(params: {
  to: string;
  templateName: string;
  languageCode?: string;
  components?: unknown[];
}) {
  const { data } = await axios.post(
    `${WHATSAPP_API_URL}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      to: params.to,
      type: "template",
      template: {
        name: params.templateName,
        language: { code: params.languageCode ?? "en" },
        components: params.components ?? [],
      },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_TOKEN}`,
        "Content-Type": "application/json",
      },
    }
  );

  return data;
}
