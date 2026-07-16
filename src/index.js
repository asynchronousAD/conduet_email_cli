import "dotenv/config";
import OpenAI from "openai";
import { createInterface } from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";

import { VALID_TONES } from "./config.js";
import { getCompanyAnalysis } from "./helper.js";
import { buildPrompt } from "./prompt.js";
import { validateEmail } from "./validator.js";

function cleanInput(value) {
  return value.trim().replace(/\s+/g, " ");
}

async function askRequired(rl, question) {
  while (true) {
    const answer = cleanInput(await rl.question(question));

    if (answer) {
      return answer;
    }

    console.log("This field is required. Please enter a value.\n");
  }
}

async function askTone(rl) {
  while (true) {
    const tone = cleanInput(await rl.question("Tone (direct/warm): "))
      .toLowerCase();

    if (VALID_TONES.includes(tone)) {
      return tone;
    }

    console.log('Please enter exactly "direct" or "warm".\n');
  }
}

async function generateEmail(client, prompt) {
  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-4o-mini",
    input: prompt,
    temperature: 0.7
  });

  return response.output_text.trim();
}

async function main() {
  if (!process.env.OPENAI_API_KEY) {
    console.error(
      "Missing OPENAI_API_KEY. Add it to .env, then run npm start again."
    );
    process.exitCode = 1;
    return;
  }

  const rl = createInterface({ input, output });

  try {
    console.log("\nConduet Cold Outreach Email Generator\n");

    const recipientName = await askRequired(rl, "Recipient's first name: ");
    const companyName = await askRequired(rl, "Company name: ");
    const description = await askRequired(
      rl,
      "Brief company description: "
    );
    const tone = await askTone(rl);

    const userInput = {
      recipientName,
      companyName,
      description,
      tone
    };

    console.log("\nLooking up company context...");
    const helperResult = await getCompanyAnalysis(companyName);

    if (helperResult.status === "trusted") {
      console.log(
        `Using trusted helper context (${helperResult.reason})`
      );
    } else {
      console.log(
        `Continuing without helper claims (${helperResult.reason})`
      );
    }

    const client = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    console.log("Generating email...\n");

    let email = await generateEmail(
      client,
      buildPrompt(userInput, helperResult)
    );

    let validation = validateEmail(email);

    if (!validation.valid) {
      console.log("First draft failed validation. Retrying once...");
      email = await generateEmail(
        client,
        buildPrompt(
          userInput,
          helperResult,
          validation.errors.join(" ")
        )
      );
      validation = validateEmail(email);
    }

    if (!validation.valid) {
      console.error("\nCould not produce a compliant email.");
      console.error("Validation errors:");
      validation.errors.forEach((error) => console.error(`- ${error}`));
      process.exitCode = 1;
      return;
    }

    console.log("Generated email:\n");
    console.log(email);
    console.log("\nValidation: PASS");
  } catch (error) {
    console.error("\nUnexpected error:");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
  }
}

main();