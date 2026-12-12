export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Méthode non autorisée" });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Clé GROQ_API_KEY manquante sur Vercel" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const promptText =
      body.prompt ||
      body.text ||
      body.content ||
      body.courseText ||
      (Array.isArray(body.messages)
        ? body.messages.map((m) => `${m.role || "user"}: ${m.content}`).join("\n")
        : JSON.stringify(body));

    if (!promptText || !String(promptText).trim()) {
      return res.status(400).json({ error: "Aucun texte reçu pour la génération" });
    }

    const systemPrompt =
      body.system ||
      "Tu es un assistant pédagogique. À partir du texte de cours fourni, génère des fiches de révision claires, structurées, des points clés et des questions/exercices d'entraînement uniquement à partir du texte fourni, en français.";

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        temperature: 0.4,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: String(promptText) },
        ],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data?.error?.message || "Erreur côté fournisseur IA",
      });
    }

    const output = data?.choices?.[0]?.message?.content || "";

    return res.status(200).json({
      result: output,
      text: output,
      content: output,
      fiche: output,
      data: output,
    });
  } catch (err) {
    return res.status(500).json({
      error: err?.message || "Erreur interne du serveur",
    });
  }
}
