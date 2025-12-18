
import { GoogleGenerativeAI } from "@google/generative-ai";

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(500).json({ error: "Missing GEMINI_API_KEY" });

    const { title, authors = [], categories = [], publisher, year, canonicalDescription } = req.body || {};
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
Create a short, fresh book blurb (80–120 words, friendly tone, no spoilers).
Title: ${title}
Authors: ${authors.join(", ")}
Categories: ${categories.join(", ")}
Publisher/Year: ${publisher} ${year}
Base description: ${canonicalDescription}
`;

    const result = await model.generateContent(prompt);
    const text = result?.response?.text?.() || "Description unavailable.";
    res.status(200).json({ description: text.trim() });
  } catch (err) {
    res.status(200).json({ description: "Fallback description: Explore this book's themes and ideas." });
  }
}
