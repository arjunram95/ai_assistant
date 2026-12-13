import { createInterface } from "node:readline";

export function openTerminal() {
  const cli = createInterface({ input: process.stdin, output: process.stdout });
  const lines = cli[Symbol.asyncIterator]();
  async function ask(label: string): Promise<string> {
    if (process.stdin.isTTY) process.stdout.write(label);
    const line = await lines.next();
    if (line.done || line.value.trim() === "/exit") {
      cli.close();
      return "/exit";
    }
    return line.value.trim();
  }
  return { ask, close: () => cli.close() };
}
