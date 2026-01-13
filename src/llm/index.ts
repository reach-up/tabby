/**
 * LLM Backend Abstraction
 *
 * Supports multiple LLM CLI tools:
 * - Claude Code CLI (claude)
 * - Gemini CLI (gemini)
 * - GitHub Copilot CLI (gh copilot)
 * - Codex CLI (codex)
 */

import { spawn } from "child_process";
import { homedir } from "os";
import { join } from "path";
import { existsSync, readFileSync } from "fs";
import type { Config } from "../types.js";

type Backend = "claude" | "gemini" | "copilot" | "codex";

// Check if a command exists
async function commandExists(cmd: string): Promise<boolean> {
  return new Promise((resolve) => {
    const proc = spawn("which", [cmd], { stdio: "pipe" });
    proc.on("close", (code) => resolve(code === 0));
  });
}

// Detect available backend
async function detectBackend(): Promise<Backend | null> {
  // Check in priority order
  if (await commandExists("claude")) return "claude";
  if (await commandExists("gemini")) return "gemini";
  if (await commandExists("gh")) {
    // Check if copilot extension is installed
    const result = await runCommand("gh", ["extension", "list"]);
    if (result.includes("copilot")) return "copilot";
  }
  if (await commandExists("codex")) return "codex";

  return null;
}

// Run a command and return output
function runCommand(cmd: string, args: string[], input?: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const proc = spawn(cmd, args, {
      stdio: ["pipe", "pipe", "pipe"],
    });

    let stdout = "";
    let stderr = "";

    proc.stdout.on("data", (data) => {
      stdout += data.toString();
    });

    proc.stderr.on("data", (data) => {
      stderr += data.toString();
    });

    if (input) {
      proc.stdin.write(input);
      proc.stdin.end();
    }

    proc.on("close", (code) => {
      if (code === 0 || stdout) {
        resolve(stdout);
      } else {
        reject(new Error(stderr || `Command failed with code ${code}`));
      }
    });

    proc.on("error", reject);
  });
}

// Query Claude Code CLI
async function queryClaude(prompt: string): Promise<string> {
  const result = await runCommand("claude", ["-p"], prompt);
  // Strip markdown code blocks if present
  return result
    .replace(/```[a-z]*\n?/g, "")
    .replace(/```/g, "")
    .trim();
}

// Query Gemini CLI
async function queryGemini(prompt: string): Promise<string> {
  const result = await runCommand("gemini", [prompt]);
  return result.trim();
}

// Query GitHub Copilot CLI
async function queryCopilot(prompt: string, mode: "suggest" | "explain"): Promise<string> {
  if (mode === "suggest") {
    const result = await runCommand("gh", ["copilot", "suggest", "-t", "shell", prompt]);
    return result.trim();
  } else {
    const result = await runCommand("gh", ["copilot", "explain", prompt]);
    return result.trim();
  }
}

// Query Codex CLI
async function queryCodex(prompt: string): Promise<string> {
  const result = await runCommand("codex", [prompt]);
  return result.trim();
}

// Load config from file
function loadConfig(): Config {
  const configPath = join(homedir(), ".llm-complete", "config.json");
  if (existsSync(configPath)) {
    try {
      return JSON.parse(readFileSync(configPath, "utf-8"));
    } catch {
      return {};
    }
  }
  return {};
}

// Main query function
export async function queryLLM(prompt: string, mode: "suggest" | "explain"): Promise<string> {
  const config = loadConfig();

  // Determine backend
  let backend: Backend | null = null;

  if (config.backend && config.backend !== "auto") {
    backend = config.backend;
  } else {
    backend = await detectBackend();
  }

  if (!backend) {
    throw new Error(
      "No LLM backend found. Install one of: claude, gemini, gh copilot, codex"
    );
  }

  // Query the backend
  switch (backend) {
    case "claude":
      return queryClaude(prompt);
    case "gemini":
      return queryGemini(prompt);
    case "copilot":
      return queryCopilot(prompt, mode);
    case "codex":
      return queryCodex(prompt);
    default:
      throw new Error(`Unknown backend: ${backend}`);
  }
}

// Export for testing
export { detectBackend, commandExists };
