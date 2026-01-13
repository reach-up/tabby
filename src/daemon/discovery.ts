/**
 * Auto-Discovery Engine
 *
 * Automatically discovers CLI tool completions by:
 * 1. Parsing --help output
 * 2. Using LLM as fallback for complex formats
 * 3. Caching results for performance
 */

import { execSync } from "child_process";
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "fs";
import { join } from "path";
import { homedir } from "os";
import type { CommandSpec, SubcommandSpec, FlagSpec } from "./specs/index.js";

// ═══════════════════════════════════════════════════════════════════════════
// Cache Management
// ═══════════════════════════════════════════════════════════════════════════

const CACHE_DIR = join(homedir(), ".llm-complete", "cache");
const CACHE_VERSION = 1;

interface CachedSpec {
  version: number;
  timestamp: number;
  spec: CommandSpec;
}

function ensureCacheDir(): void {
  if (!existsSync(CACHE_DIR)) {
    mkdirSync(CACHE_DIR, { recursive: true });
  }
}

function getCachePath(command: string): string {
  return join(CACHE_DIR, `${command}.json`);
}

export function getCachedSpec(command: string): CommandSpec | null {
  const cachePath = getCachePath(command);
  if (!existsSync(cachePath)) return null;

  try {
    const data: CachedSpec = JSON.parse(readFileSync(cachePath, "utf-8"));

    // Check cache version
    if (data.version !== CACHE_VERSION) return null;

    // Cache expires after 7 days
    const maxAge = 7 * 24 * 60 * 60 * 1000;
    if (Date.now() - data.timestamp > maxAge) return null;

    return data.spec;
  } catch {
    return null;
  }
}

export function cacheSpec(spec: CommandSpec): void {
  ensureCacheDir();
  const cachePath = getCachePath(spec.name);
  const data: CachedSpec = {
    version: CACHE_VERSION,
    timestamp: Date.now(),
    spec,
  };
  writeFileSync(cachePath, JSON.stringify(data, null, 2));
}

// ═══════════════════════════════════════════════════════════════════════════
// Help Output Execution
// ═══════════════════════════════════════════════════════════════════════════

function getHelpOutput(command: string): string | null {
  // Try different help flags in order of preference
  const helpFlags = ["--help", "-h", "help", "-help"];

  for (const flag of helpFlags) {
    try {
      const output = execSync(`${command} ${flag} 2>&1`, {
        encoding: "utf-8",
        timeout: 5000,
        maxBuffer: 1024 * 1024,
        env: { ...process.env, NO_COLOR: "1", TERM: "dumb" },
      });
      if (output && output.length > 50) {
        return output;
      }
    } catch (err: unknown) {
      // Some commands output help to stderr or exit with non-zero
      const error = err as { stdout?: string; stderr?: string };
      if (error.stdout && error.stdout.length > 50) return error.stdout;
      if (error.stderr && error.stderr.length > 50) return error.stderr;
    }
  }

  return null;
}

// ═══════════════════════════════════════════════════════════════════════════
// Help Text Parsing
// ═══════════════════════════════════════════════════════════════════════════

interface ParsedHelp {
  description: string;
  subcommands: SubcommandSpec[];
  flags: FlagSpec[];
}

/**
 * Parse help text to extract flags and subcommands
 * Handles common help output formats from various CLI tools
 */
function parseHelpText(helpText: string): ParsedHelp {
  const lines = helpText.split("\n");
  const flags: FlagSpec[] = [];
  const subcommands: SubcommandSpec[] = [];
  let description = "";

  // Extract description (usually first non-empty line or after "Description:")
  for (const line of lines.slice(0, 10)) {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("-") && !trimmed.startsWith("Usage") && !trimmed.startsWith("usage")) {
      description = trimmed;
      break;
    }
  }

  // State machine for parsing
  let section: "none" | "commands" | "flags" | "options" = "none";

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim().toLowerCase();

    // Detect section headers
    if (trimmed.match(/^(commands|subcommands|available commands):?\s*$/i)) {
      section = "commands";
      continue;
    }
    if (trimmed.match(/^(flags|options|global options|arguments):?\s*$/i)) {
      section = "flags";
      continue;
    }

    // Parse based on current section
    if (section === "commands") {
      const subcommand = parseSubcommandLine(line);
      if (subcommand) subcommands.push(subcommand);
    }

    // Always try to parse flags (they can appear anywhere)
    const flag = parseFlagLine(line);
    if (flag) flags.push(flag);
  }

  // If no sections found, try to parse the whole thing
  if (subcommands.length === 0 && flags.length === 0) {
    for (const line of lines) {
      const flag = parseFlagLine(line);
      if (flag) flags.push(flag);

      const subcommand = parseSubcommandLine(line);
      if (subcommand) subcommands.push(subcommand);
    }
  }

  return { description, subcommands, flags };
}

/**
 * Parse a line that might contain a flag definition
 * Handles formats like:
 *   -f, --flag          Description
 *   --flag=<value>      Description
 *   -f <value>          Description
 */
function parseFlagLine(line: string): FlagSpec | null {
  // Match flag patterns
  const patterns = [
    // -f, --flag         Description
    /^\s+(-\w),?\s+(--[\w-]+)(?:\s+|\s*=\s*)(?:<[^>]+>|[\w-]+)?\s{2,}(.+)$/,
    // --flag             Description
    /^\s+(--[\w-]+)(?:\s+|\s*=\s*)(?:<[^>]+>|[\w-]+)?\s{2,}(.+)$/,
    // -f                 Description
    /^\s+(-\w)(?:\s+<[^>]+>)?\s{2,}(.+)$/,
    // -f, --flag         (no description, just flags)
    /^\s+(-\w),?\s+(--[\w-]+)\s*$/,
    // --flag=<value>     Description
    /^\s+(--[\w-]+)=<([^>]+)>\s{2,}(.+)$/,
  ];

  for (const pattern of patterns) {
    const match = line.match(pattern);
    if (match) {
      if (match.length === 4 && match[1].startsWith("-") && match[2].startsWith("--")) {
        // -f, --flag  Description
        return {
          name: match[2],
          shorthand: match[1],
          description: match[3]?.trim() || "",
          takesValue: line.includes("<") || line.includes("="),
        };
      } else if (match.length === 3 && match[1].startsWith("--")) {
        // --flag  Description
        return {
          name: match[1],
          description: match[2]?.trim() || "",
          takesValue: line.includes("<") || line.includes("="),
        };
      } else if (match.length === 3 && match[1].startsWith("-") && !match[1].startsWith("--")) {
        // -f  Description
        return {
          name: match[1],
          description: match[2]?.trim() || "",
          takesValue: line.includes("<"),
        };
      } else if (match.length === 4 && match[1].startsWith("--")) {
        // --flag=<value>  Description
        return {
          name: match[1],
          description: match[3]?.trim() || "",
          takesValue: true,
        };
      }
    }
  }

  return null;
}

/**
 * Parse a line that might contain a subcommand
 * Handles formats like:
 *   command       Description of command
 *   command, cmd  Description (aliases)
 */
function parseSubcommandLine(line: string): SubcommandSpec | null {
  // Skip lines that look like flags
  if (line.trim().startsWith("-")) return null;

  // Match subcommand patterns:
  //   command      Description (2+ spaces between)
  const match = line.match(/^\s{2,}([\w][\w-]*)\s{2,}(.+)$/);
  if (match) {
    const name = match[1];
    const description = match[2].trim();

    // Filter out common non-subcommand patterns
    if (name.length < 2) return null;
    if (name.match(/^(the|a|an|to|for|with|from|by|or|and)$/i)) return null;
    if (description.length < 3) return null;

    return { name, description };
  }

  return null;
}

// ═══════════════════════════════════════════════════════════════════════════
// LLM Fallback
// ═══════════════════════════════════════════════════════════════════════════

let llmParseFunction: ((command: string, helpText: string) => Promise<ParsedHelp | null>) | null = null;

export function setLLMParser(fn: (command: string, helpText: string) => Promise<ParsedHelp | null>): void {
  llmParseFunction = fn;
}

async function parseWithLLM(command: string, helpText: string): Promise<ParsedHelp | null> {
  if (!llmParseFunction) return null;

  try {
    return await llmParseFunction(command, helpText);
  } catch {
    return null;
  }
}

// ═══════════════════════════════════════════════════════════════════════════
// Main Discovery Function
// ═══════════════════════════════════════════════════════════════════════════

export interface DiscoveryOptions {
  useLLM?: boolean;
  forceRefresh?: boolean;
}

/**
 * Discover command spec for a CLI tool
 * Returns null if discovery fails
 */
export async function discoverCommand(
  command: string,
  options: DiscoveryOptions = {}
): Promise<CommandSpec | null> {
  const { useLLM = true, forceRefresh = false } = options;

  // Check cache first (unless force refresh)
  if (!forceRefresh) {
    const cached = getCachedSpec(command);
    if (cached) return cached;
  }

  // Get help output
  const helpText = getHelpOutput(command);
  if (!helpText) return null;

  // Try parsing with regex first
  let parsed = parseHelpText(helpText);

  // If parsing yielded poor results, try LLM
  const poorResults = parsed.flags.length < 2 && parsed.subcommands.length < 2;
  if (poorResults && useLLM) {
    const llmParsed = await parseWithLLM(command, helpText);
    if (llmParsed) {
      parsed = llmParsed;
    }
  }

  // Build the spec
  const spec: CommandSpec = {
    name: command,
    description: parsed.description || `${command} command`,
    icon: "terminal",
    subcommands: parsed.subcommands.length > 0 ? parsed.subcommands : undefined,
    flags: parsed.flags.length > 0 ? parsed.flags : undefined,
  };

  // Cache the result
  cacheSpec(spec);

  return spec;
}

/**
 * Discover subcommand spec (e.g., "git stash" -> discover stash subcommands)
 */
export async function discoverSubcommand(
  command: string,
  subcommand: string,
  options: DiscoveryOptions = {}
): Promise<SubcommandSpec | null> {
  const cacheKey = `${command}-${subcommand}`;

  // Check cache
  if (!options.forceRefresh) {
    const cached = getCachedSpec(cacheKey);
    if (cached) {
      return {
        name: subcommand,
        description: cached.description,
        subcommands: cached.subcommands,
        flags: cached.flags,
      };
    }
  }

  // Get help for subcommand
  const helpText = getHelpOutput(`${command} ${subcommand}`);
  if (!helpText) return null;

  const parsed = parseHelpText(helpText);

  const spec: SubcommandSpec = {
    name: subcommand,
    description: parsed.description || `${subcommand} subcommand`,
    subcommands: parsed.subcommands.length > 0 ? parsed.subcommands : undefined,
    flags: parsed.flags.length > 0 ? parsed.flags : undefined,
  };

  // Cache as a command spec
  cacheSpec({
    name: cacheKey,
    description: spec.description,
    icon: "subcommand",
    subcommands: spec.subcommands,
    flags: spec.flags,
  });

  return spec;
}

/**
 * Check if a command exists on the system
 */
export function commandExists(command: string): boolean {
  try {
    execSync(`which ${command}`, { encoding: "utf-8", timeout: 1000 });
    return true;
  } catch {
    return false;
  }
}

/**
 * Clear the discovery cache
 */
export function clearCache(): void {
  const fs = require("fs");
  if (existsSync(CACHE_DIR)) {
    const files = fs.readdirSync(CACHE_DIR);
    for (const file of files) {
      fs.unlinkSync(join(CACHE_DIR, file));
    }
  }
}
