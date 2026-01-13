/**
 * LLM-based Help Text Parser
 *
 * Uses available LLM CLI tools to parse complex help output
 * that regex-based parsing can't handle well
 */

import { execSync, spawnSync } from "child_process";
import type { SubcommandSpec, FlagSpec } from "./specs/index.js";

interface ParsedHelp {
  description: string;
  subcommands: SubcommandSpec[];
  flags: FlagSpec[];
}

// ═══════════════════════════════════════════════════════════════════════════
// LLM Backend Detection
// ═══════════════════════════════════════════════════════════════════════════

type LLMBackend = "claude" | "gemini" | "copilot" | null;

function detectLLMBackend(): LLMBackend {
  const backends: LLMBackend[] = ["claude", "gemini", "copilot"];

  for (const backend of backends) {
    try {
      execSync(`which ${backend}`, { encoding: "utf-8", timeout: 1000 });
      return backend;
    } catch {
      continue;
    }
  }

  return null;
}

let cachedBackend: LLMBackend | undefined;

function getBackend(): LLMBackend {
  if (cachedBackend === undefined) {
    cachedBackend = detectLLMBackend();
  }
  return cachedBackend;
}

// ═══════════════════════════════════════════════════════════════════════════
// LLM Query
// ═══════════════════════════════════════════════════════════════════════════

const PARSE_PROMPT = `You are a CLI help text parser. Given the help output of a command, extract:
1. A brief description (1 sentence)
2. All subcommands with their descriptions
3. All flags/options with their descriptions

Output ONLY valid JSON in this exact format (no markdown, no explanation):
{
  "description": "Brief description of the command",
  "subcommands": [
    {"name": "subcommand", "description": "what it does"}
  ],
  "flags": [
    {"name": "--flag", "shorthand": "-f", "description": "what it does", "takesValue": true}
  ]
}

If there are no subcommands, use empty array [].
If there are no flags, use empty array [].
shorthand is optional (omit if not present).
takesValue should be true if the flag takes an argument.

Here is the help text to parse:

`;

async function queryLLM(prompt: string): Promise<string | null> {
  const backend = getBackend();
  if (!backend) return null;

  try {
    let result: string;

    switch (backend) {
      case "claude": {
        // Claude CLI reads from stdin with -p flag
        const proc = spawnSync("claude", ["-p"], {
          input: prompt,
          encoding: "utf-8",
          timeout: 30000,
          maxBuffer: 1024 * 1024,
        });
        result = proc.stdout || "";
        break;
      }

      case "gemini": {
        // Gemini CLI
        const proc = spawnSync("gemini", [], {
          input: prompt,
          encoding: "utf-8",
          timeout: 30000,
          maxBuffer: 1024 * 1024,
        });
        result = proc.stdout || "";
        break;
      }

      case "copilot": {
        // GitHub Copilot CLI
        const proc = spawnSync("gh", ["copilot", "explain", prompt], {
          encoding: "utf-8",
          timeout: 30000,
          maxBuffer: 1024 * 1024,
        });
        result = proc.stdout || "";
        break;
      }

      default:
        return null;
    }

    return result.trim() || null;
  } catch {
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// Parse Help with LLM
// ═══════════════════════════════════════════════════════════════════════════

/**
 * Parse help text using an LLM
 * Returns null if parsing fails
 */
export async function parseHelpWithLLM(
  command: string,
  helpText: string
): Promise<ParsedHelp | null> {
  // Truncate help text if too long (save tokens)
  const maxLength = 4000;
  const truncatedHelp = helpText.length > maxLength
    ? helpText.slice(0, maxLength) + "\n... (truncated)"
    : helpText;

  const prompt = PARSE_PROMPT + truncatedHelp;

  const response = await queryLLM(prompt);
  if (!response) return null;

  try {
    // Extract JSON from response (in case LLM wrapped it)
    const jsonMatch = response.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;

    const parsed = JSON.parse(jsonMatch[0]);

    // Validate structure
    if (typeof parsed.description !== "string") {
      parsed.description = `${command} command`;
    }

    if (!Array.isArray(parsed.subcommands)) {
      parsed.subcommands = [];
    }

    if (!Array.isArray(parsed.flags)) {
      parsed.flags = [];
    }

    // Clean up subcommands
    parsed.subcommands = parsed.subcommands
      .filter((s: unknown): s is { name: string; description: string } =>
        typeof s === "object" && s !== null &&
        typeof (s as { name?: unknown }).name === "string" &&
        typeof (s as { description?: unknown }).description === "string"
      )
      .map((s: { name: string; description: string }) => ({
        name: s.name,
        description: s.description,
      }));

    // Clean up flags
    parsed.flags = parsed.flags
      .filter((f: unknown): f is { name: string; description: string; shorthand?: string; takesValue?: boolean } =>
        typeof f === "object" && f !== null &&
        typeof (f as { name?: unknown }).name === "string" &&
        typeof (f as { description?: unknown }).description === "string"
      )
      .map((f: { name: string; description: string; shorthand?: string; takesValue?: boolean }) => ({
        name: f.name,
        description: f.description,
        ...(f.shorthand ? { shorthand: f.shorthand } : {}),
        ...(f.takesValue ? { takesValue: true } : {}),
      }));

    return parsed as ParsedHelp;
  } catch {
    return null;
  }
}

/**
 * Check if LLM parsing is available
 */
export function isLLMAvailable(): boolean {
  return getBackend() !== null;
}

/**
 * Get the active LLM backend name
 */
export function getActiveLLMBackend(): string | null {
  return getBackend();
}
