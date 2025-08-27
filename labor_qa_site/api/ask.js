// Vercel / Netlify / 任意 Node Serverless 環境可用的最小後端
// 將此檔案放在：/api/ask.js（Vercel 佈署路徑）
// 需求：環境變數 OPENAI_API_KEY

export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type");
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  try {
    const { question, systemPrompt } = req.body || {};
    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "缺少 question" });
    }
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "後端尚未設定 OPENAI_API_KEY" });
    }

    const payload = {
      model: "gpt-4o-mini",
      temperature: 0.2,
      messages: [
        { role: "system", content: systemPrompt || "你是中立、專業的台灣勞資諮詢助理。" },
        { role: "user", content: question }
      ]
    };

    const r = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + apiKey
      },
      body: JSON.stringify(payload)
    });

    if (!r.ok) {
      const errText = await r.text();
      res.setHeader("Access-Control-Allow-Origin", "*");
      return res.status(r.status).json({ error: "OpenAI API 錯誤", detail: errText });
    }

    const data = await r.json();
    const answer = data?.choices?.[0]?.message?.content?.trim() || "(無回應)";
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.status(200).json({ answer });
  } catch (e) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    return res.status(500).json({ error: e?.message || String(e) });
  }
}
