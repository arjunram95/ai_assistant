import "dotenv/config";
import { createInterface } from "node:readline";
import { processMessage } from "./modules/mentor/process-message.js";

const extract = process.argv.includes("--extract");
const debug = process.argv.includes("--debug");

if (!process.env.OPENAI_API_KEY?.trim()) {
  console.error("Set OPENAI_API_KEY in apps/api/.env before starting the mentor.");
  process.exitCode = 1;
} else {
  const cli = createInterface({ input: process.stdin, output: process.stdout });
  console.log("Mentor · Each message stands alone. Nothing is saved. Type /exit to quit.");
  cli.setPrompt(extract ? "Extract> " : "You> ");
  cli.prompt();
  for await (const line of cli) {
    const input = line.trim();
    if (input === "/exit") break;
    if (input) {
      try {
        const { reply, model, usage } = await processMessage(input, { extract, debug });
        console.log(extract ? JSON.stringify(reply, null, 2) : reply);
        console.log(
          model,
          usage ? `· ${usage.input} in / ${usage.output} out (tokens)` : "· usage unavailable",
        );
      } catch (error) {
        console.error(error instanceof Error ? error.message : "Mentor request failed.");
        if (!process.stdin.isTTY) process.exitCode = 1;
      }
    }
    cli.prompt();
  }
}
