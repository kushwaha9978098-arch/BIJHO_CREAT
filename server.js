import "dotenv/config";
import express from "express";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

const apiKey = process.env.GEMINI_API_KEY;
const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "BIJHO CREATE AI", aiConfigured: Boolean(ai) });
});

app.post("/api/chat", async (req, res) => {
  try {
    if (!ai) {
      return res.status(503).json({
        error: "Gemini API key configured nahi hai. Hosting environment me GEMINI_API_KEY add karein."
      });
    }

    const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
    const history = Array.isArray(req.body?.history) ? req.body.history.slice(-12) : [];

    if (!message) return res.status(400).json({ error: "Pehle apna message likhein." });
    if (message.length > 8000) return res.status(400).json({ error: "Message bahut lamba hai. 8000 characters tak bhejein." });

    const contents = [];
    for (const item of history) {
      if (!item || !["user", "model"].includes(item.role) || typeof item.text !== "string") continue;
      contents.push({ role: item.role, parts: [{ text: item.text.slice(0, 4000) }] });
    }
    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        systemInstruction: "You are BIJHO CREATE AI, a helpful, accurate and friendly assistant. Reply in the language used by the user. Keep answers clear and useful. If unsure, say so."
      }
    });

    const answer = response.text?.trim();
    if (!answer) return res.status(502).json({ error: "AI se khaali response mila. Dobara try karein." });
    res.json({ reply: answer });
  } catch (error) {
    console.error("Gemini request failed:", error?.message || error);
    res.status(500).json({
      error: "AI request abhi complete nahi ho saki. API key, model access aur quota check karke dobara try karein."
    });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log(`BIJHO CREATE AI running on port ${PORT}`));
