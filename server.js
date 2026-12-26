
import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

if (!process.env.OPENAI_API_KEY) {
  console.error("ERROR: OPENAI_API_KEY is missing in .env");
  process.exit(1);
}

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json({ limit: "1mb" }));
app.use(express.static(path.join(__dirname, "public")));

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", message: "AI Agent server is running!" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Please provide a message."
      });
    }

    if (messages.length > 30) {
      return res.status(400).json({
        error: "Too many messages. Start a new chat."
      });
    }

    const validMessages = messages.every((message) =>
      message &&
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string" &&
      message.content.trim().length > 0 &&
      message.content.length <= 10000
    );

    if (!validMessages) {
      return res.status(400).json({
        error: "Invalid message format."
      });
    }

    const response = await openai.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
      instructions: `
        You are a helpful all-in-one AI assistant.
        You can help with:
        - General conversations
        - Homework and education
        - Office and business work
        - Home tasks and planning
        - Coding and debugging
        - Creative ideas

        Be friendly, accurate and helpful.
        Give clear step-by-step explanations when needed.
      `,
      input: messages
    });

    res.json({
      reply: response.output_text
    });

  } catch (error) {
    console.error("OpenAI API Error:", error);

    res.status(500).json({
      error: "AI response failed. Please check your API key, model and billing."
    });
  }
});

app.listen(PORT, () => {
  console.log(`AI Agent running at http://localhost:${PORT}`);
});
