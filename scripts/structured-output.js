import OpenAI from "openai";
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Zod schema

const ResponseSchema = z.object({
  title: z.string(),

  summary: z.string(),

  difficulty: z.enum(["beginner", "intermediate", "advanced"]),
});

async function run() {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",

    messages: [
      {
        role: "system",

        content: `
          Return ONLY valid JSON.

          {
            "title": string,
            "summary": string,
            "difficulty":
              "beginner" |
              "intermediate" |
              "advanced"
          }
          `,
      },

      {
        role: "user",
        content: "Explain JavaScript",
      },
    ],
  });

  const raw = completion.choices[0].message.content;

  console.log("RAW:");
  console.log(raw);

  try {
    const parsed = JSON.parse(raw);

    const validated = ResponseSchema.parse(parsed);

    console.log("\nVALIDATED:");
    console.log(validated);
  } catch (err) {
    console.error("Validation failed");

    console.error(err);
  }
}

run();
