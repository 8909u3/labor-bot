
// functions/api/ask.js — Cloudflare Pages Functions 版本
// 需求：在 Cloudflare Pages 專案「環境變數」設定 OPENAI_API_KEY

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json; charset=utf-8",
};

export const onRequestOptions = () =>
  new Response(null, { status: 204, headers: cors });

export const onRequestPost = async ({ request, env }) => {
  try {
    const { question, systemPrompt } = await request.json().catch(() => ({}));
    if (!question || typeof question !== "string") {
      return new Response(JSON.stringify({ error: "缺少 question" }), {
        status: 400,
        headers: cors,
      });
    }

    const apiKey = env.OPENAI_API_KEY;
    if (!apiKey) {
      return new Response(JSON.stringify({ error: "後端尚未設定 OPENAI_API_KEY" }), {
        status: 500,
        headers: cors,
      });
    }

    const payload = {
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        { role: "system", content: systemPrompt || "你是中立、專業的台灣勞資諮詢助理。" },
        { role: "user", content: question },
      ],
    };

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey,
      },
      body: JSON.stringify(payload),
    });

    if (!r.ok) {
      const errText = await r.text();
      return new Response(
        JSON.stringify({ error: "OpenAI API 錯誤", detail: errText }),
        { status: r.status, headers: cors }
      );
    }

    const data = await r.json();
    const answer = data?.choices?.[0]?.message?.content?.trim() || "(無回應)";
    return new Response(JSON.stringify({ answer }), { status: 200, headers: cors });
  } catch (e) {
    return new Response(JSON.stringify({ error: e?.message || String(e) }), {
      status: 500,
      headers: cors,
    });
  }
};
