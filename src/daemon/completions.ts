/**
 * Completion Engine
 *
 * Generates completions from multiple sources:
 * 1. Manual specs (hand-crafted, highest quality)
 * 2. Generated specs (from Fig autocomplete, MIT licensed)
 * 3. Auto-discovered specs (parsed from --help output)
 * 4. File/directory completions
 * 5. Command history
 * 6. Fuzzy matching
 */

import { readdirSync, existsSync, readFileSync } from "fs";
import { join, dirname, basename } from "path";
import { homedir } from "os";
import { specsByName, commandSpecs, type CommandSpec, type SubcommandSpec, type FlagSpec } from "./specs/index.js";
import { getIcon, getFileIcon as getFileIconFromExt, getCommandIcon, getSubcommandIcon } from "./specs/icons.js";
import { getFigSpec } from "./specs/fig/index.js";
import { discoverCommand, getCachedSpec, commandExists } from "./discovery.js";
import type { Completion, CompletionContext } from "../types.js";

// ═══════════════════════════════════════════════════════════════════════════
// Spec Resolution (with fallback chain)
// ═══════════════════════════════════════════════════════════════════════════

// Cache for discovered specs during session
const discoveredSpecs = new Map<string, CommandSpec | null>();

/**
 * Get spec for a command, trying multiple sources:
 * 1. Manual specs (highest priority - hand-crafted for popular commands)
 * 2. Fig specs (296 commands imported from Fig autocomplete, MIT licensed)
 * 3. Cached discovered specs (from previous --help parsing)
 * 4. On-disk cache from previous discoveries
 */
function getSpec(commandName: string): CommandSpec | null {
  // 1. Check manual specs first (highest quality)
  const manualSpec = specsByName.get(commandName);
  if (manualSpec) return manualSpec;

  // 2. Check Fig-imported specs (296 commands)
  const figSpec = getFigSpec(commandName);
  if (figSpec) return figSpec;

  // 3. Check session cache
  if (discoveredSpecs.has(commandName)) {
    return discoveredSpecs.get(commandName) || null;
  }

  // 4. Check on-disk cache
  const cachedSpec = getCachedSpec(commandName);
  if (cachedSpec) {
    discoveredSpecs.set(commandName, cachedSpec);
    return cachedSpec;
  }

  return null;
}

/**
 * Trigger async discovery for unknown command
 * Returns immediately, caches result for next completion
 */
function triggerDiscovery(commandName: string): void {
  // Don't re-trigger if already tried
  if (discoveredSpecs.has(commandName)) return;

  // Mark as in-progress (null means we tried but found nothing)
  discoveredSpecs.set(commandName, null);

  // Async discovery - result will be available next time
  discoverCommand(commandName, { useLLM: false }).then(spec => {
    if (spec) {
      discoveredSpecs.set(commandName, spec);
    }
  }).catch(() => {
    // Discovery failed, keep null in cache
  });
}

// ═══════════════════════════════════════════════════════════════════════════
// Fuzzy Matching
// ═══════════════════════════════════════════════════════════════════════════

function fuzzyMatch(pattern: string, text: string): { match: boolean; score: number } {
  if (!pattern) return { match: true, score: 100 };

  const patternLower = pattern.toLowerCase();
  const textLower = text.toLowerCase();

  // Exact match
  if (textLower === patternLower) return { match: true, score: 100 };

  // Starts with
  if (textLower.startsWith(patternLower)) return { match: true, score: 90 };

  // Contains
  if (textLower.includes(patternLower)) return { match: true, score: 70 };

  // Fuzzy match (characters in order)
  let patternIdx = 0;
  let consecutiveMatches = 0;
  let maxConsecutive = 0;

  for (let i = 0; i < text.length && patternIdx < pattern.length; i++) {
    if (textLower[i] === patternLower[patternIdx]) {
      patternIdx++;
      consecutiveMatches++;
      maxConsecutive = Math.max(maxConsecutive, consecutiveMatches);
    } else {
      consecutiveMatches = 0;
    }
  }

  if (patternIdx === pattern.length) {
    const score = 40 + (maxConsecutive / pattern.length) * 20;
    return { match: true, score };
  }

  return { match: false, score: 0 };
}

// ═══════════════════════════════════════════════════════════════════════════
// Main Completion Function
// ═══════════════════════════════════════════════════════════════════════════

export async function getCompletions(context: CompletionContext): Promise<Completion[]> {
  const { input, cursorPosition, cwd, shell } = context;

  const beforeCursor = input.slice(0, cursorPosition);
  const tokens = parseTokens(beforeCursor);
  const currentToken = tokens[tokens.length - 1] || "";
  const isFirstToken = tokens.length <= 1;

  const completions: Completion[] = [];

  if (isFirstToken) {
    // Completing command name
    completions.push(...getCommandCompletions(currentToken));
  } else {
    const commandName = tokens[0];

    // Try to get spec from multiple sources
    const spec = getSpec(commandName);

    if (spec) {
      // Use spec-based completions
      completions.push(...getSpecBasedCompletions(spec, tokens, currentToken));
    } else {
      // No spec found - trigger async discovery for next time
      triggerDiscovery(commandName);
    }

    // Always add file completions for arguments
    if (!currentToken.startsWith("-")) {
      completions.push(...getPathCompletions(currentToken, cwd));
    }
  }

  // Add history completions
  completions.push(...getHistoryCompletions(input, shell));

  // Sort by score and deduplicate
  const seen = new Set<string>();
  return completions
    .filter(c => {
      if (seen.has(c.text)) return false;
      seen.add(c.text);
      return true;
    })
    .sort((a, b) => (b.score || 0) - (a.score || 0))
    .slice(0, 15);
}

// ═══════════════════════════════════════════════════════════════════════════
// Token Parsing
// ═══════════════════════════════════════════════════════════════════════════

function parseTokens(input: string): string[] {
  const tokens: string[] = [];
  let current = "";
  let inQuote = false;
  let quoteChar = "";

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (inQuote) {
      if (char === quoteChar) {
        inQuote = false;
      } else {
        current += char;
      }
    } else if (char === '"' || char === "'") {
      inQuote = true;
      quoteChar = char;
    } else if (char === " " || char === "\t") {
      if (current) {
        tokens.push(current);
        current = "";
      }
    } else {
      current += char;
    }
  }

  // Always include current token (even if empty - user is starting new token)
  tokens.push(current);

  return tokens;
}

// ═══════════════════════════════════════════════════════════════════════════
// Command Completions
// ═══════════════════════════════════════════════════════════════════════════

function getCommandCompletions(prefix: string): Completion[] {
  const completions: Completion[] = [];

  for (const spec of commandSpecs) {
    const { match, score } = fuzzyMatch(prefix, spec.name);
    if (match) {
      completions.push({
        text: spec.name,
        displayText: spec.name,
        description: spec.description,
        type: "command",
        icon: getCommandIcon(spec.name),
        score,
      });
    }
  }

  return completions;
}

// ═══════════════════════════════════════════════════════════════════════════
// Spec-Based Completions
// ═══════════════════════════════════════════════════════════════════════════

function getSpecBasedCompletions(
  spec: CommandSpec,
  tokens: string[],
  currentToken: string
): Completion[] {
  const completions: Completion[] = [];

  // Find current context (which subcommand are we in?)
  let currentSpec: CommandSpec | SubcommandSpec = spec;
  let tokenIndex = 1; // Skip command name

  // Walk through tokens to find our context
  while (tokenIndex < tokens.length - 1) {
    const token = tokens[tokenIndex];

    // Skip flags
    if (token.startsWith("-")) {
      tokenIndex++;
      // Skip flag value if it's a flag that takes a value
      const flag = findFlag(currentSpec, token);
      if (flag?.takesValue && tokenIndex < tokens.length - 1) {
        tokenIndex++;
      }
      continue;
    }

    // Check if token is a subcommand
    const subcommand = currentSpec.subcommands?.find(s => s.name === token);
    if (subcommand) {
      currentSpec = subcommand;
      tokenIndex++;
    } else {
      break;
    }
  }

  // Now generate completions based on current context
  if (currentToken.startsWith("-")) {
    // Flag completions
    completions.push(...getFlagCompletions(currentSpec, currentToken));
  } else {
    // Subcommand completions
    if (currentSpec.subcommands) {
      for (const sub of currentSpec.subcommands) {
        const { match, score } = fuzzyMatch(currentToken, sub.name);
        if (match) {
          completions.push({
            text: sub.name,
            displayText: sub.name,
            description: sub.description,
            type: "subcommand",
            icon: getSubcommandIcon(sub.name),
            score,
          });
        }
      }
    }

    // Also suggest common flags
    if (currentSpec.flags && !currentToken) {
      const commonFlags = currentSpec.flags.slice(0, 3);
      for (const flag of commonFlags) {
        completions.push({
          text: flag.name,
          displayText: flag.name,
          description: flag.description,
          type: "flag",
          icon: getIcon("flag"),
          score: 30,
        });
      }
    }
  }

  return completions;
}

function findFlag(spec: CommandSpec | SubcommandSpec, token: string): FlagSpec | undefined {
  if (!spec.flags) return undefined;

  const normalized = token.replace(/^-+/, "");
  return spec.flags.find(
    f => f.name.replace(/^-+/, "") === normalized ||
         f.shorthand?.replace(/^-+/, "") === normalized
  );
}

function getFlagCompletions(spec: CommandSpec | SubcommandSpec, prefix: string): Completion[] {
  const completions: Completion[] = [];
  const flags = spec.flags || [];

  for (const flag of flags) {
    // Check main flag name
    const { match: mainMatch, score: mainScore } = fuzzyMatch(prefix, flag.name);
    if (mainMatch) {
      completions.push({
        text: flag.name,
        displayText: `${flag.name}${flag.shorthand ? ` (${flag.shorthand})` : ""}`,
        description: flag.description,
        type: "flag",
        icon: getIcon("flag"),
        score: mainScore,
      });
    }

    // Check shorthand
    if (flag.shorthand) {
      const { match: shortMatch, score: shortScore } = fuzzyMatch(prefix, flag.shorthand);
      if (shortMatch && !mainMatch) {
        completions.push({
          text: flag.shorthand,
          displayText: `${flag.shorthand} (${flag.name})`,
          description: flag.description,
          type: "flag",
          icon: getIcon("flag"),
          score: shortScore,
        });
      }
    }
  }

  return completions;
}

// ═══════════════════════════════════════════════════════════════════════════
// Path Completions
// ═══════════════════════════════════════════════════════════════════════════

function getPathCompletions(token: string, cwd: string): Completion[] {
  const completions: Completion[] = [];

  try {
    // Expand ~ to home directory
    let searchPath = token.startsWith("~")
      ? token.replace("~", homedir())
      : token;

    // Determine directory to search
    let searchDir: string;
    let prefix: string;

    if (searchPath.includes("/")) {
      searchDir = searchPath.startsWith("/")
        ? dirname(searchPath)
        : join(cwd, dirname(searchPath));
      prefix = basename(searchPath);
    } else {
      searchDir = cwd;
      prefix = searchPath;
    }

    if (!existsSync(searchDir)) return completions;

    // Read directory entries
    const entries = readdirSync(searchDir, { withFileTypes: true });

    for (const entry of entries) {
      // Skip hidden files unless prefix starts with .
      if (entry.name.startsWith(".") && !prefix.startsWith(".")) continue;

      const { match, score } = fuzzyMatch(prefix, entry.name);
      if (!match) continue;

      const isDir = entry.isDirectory();

      // Build the completion text
      let completionText = entry.name;
      if (token.includes("/")) {
        completionText = join(dirname(token), entry.name);
      }
      if (token.startsWith("~")) {
        completionText = "~" + completionText.slice(homedir().length);
      }
      if (isDir) {
        completionText += "/";
      }

      // Get file icon based on extension
      const icon = isDir ? "📁" : getFileIcon(entry.name);

      completions.push({
        text: completionText,
        displayText: entry.name + (isDir ? "/" : ""),
        description: isDir ? "Directory" : getFileDescription(entry.name),
        type: isDir ? "directory" : "file",
        icon,
        score: score - 10, // Slightly lower priority than commands/flags
      });
    }
  } catch {
    // Directory doesn't exist or can't be read
  }

  return completions;
}

function getFileIcon(filename: string): string {
  return getFileIconFromExt(filename);
}

function getFileDescription(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase();
  const descMap: Record<string, string> = {
    ts: "TypeScript",
    tsx: "TypeScript React",
    js: "JavaScript",
    jsx: "JavaScript React",
    py: "Python",
    rs: "Rust",
    go: "Go",
    rb: "Ruby",
    java: "Java",
    json: "JSON",
    yaml: "YAML",
    yml: "YAML",
    md: "Markdown",
    html: "HTML",
    css: "CSS",
    sh: "Shell script",
    fish: "Fish script",
  };

  return descMap[ext || ""] || "File";
}

// ═══════════════════════════════════════════════════════════════════════════
// History Completions
// ═══════════════════════════════════════════════════════════════════════════

function getHistoryCompletions(input: string, shell: string): Completion[] {
  const completions: Completion[] = [];

  try {
    let historyFile: string;

    switch (shell) {
      case "fish":
        historyFile = join(homedir(), ".local", "share", "fish", "fish_history");
        break;
      case "zsh":
        historyFile = join(homedir(), ".zsh_history");
        break;
      case "bash":
        historyFile = join(homedir(), ".bash_history");
        break;
      default:
        return completions;
    }

    if (!existsSync(historyFile)) return completions;

    const content = readFileSync(historyFile, "utf-8");
    const lines = content.split("\n");

    // Get unique recent commands
    const seen = new Set<string>();
    const recentCommands: string[] = [];

    // Process in reverse (most recent first)
    for (let i = lines.length - 1; i >= 0 && recentCommands.length < 100; i--) {
      let line = lines[i];

      // Handle fish history format (- cmd: <command>)
      if (shell === "fish" && line.startsWith("- cmd:")) {
        line = line.slice(7).trim();
      }

      // Handle zsh history format (: timestamp:0;command)
      if (shell === "zsh" && line.includes(";")) {
        line = line.split(";").slice(1).join(";");
      }

      if (line && !seen.has(line)) {
        seen.add(line);
        recentCommands.push(line);
      }
    }

    // Match against input
    for (const cmd of recentCommands) {
      const { match, score } = fuzzyMatch(input, cmd);
      if (match && cmd !== input) {
        completions.push({
          text: cmd,
          displayText: cmd.length > 50 ? cmd.slice(0, 47) + "..." : cmd,
          description: "From history",
          type: "history",
          icon: "🕐",
          score: score - 20, // Lower priority than other completions
        });

        if (completions.length >= 5) break;
      }
    }
  } catch {
    // History file doesn't exist or can't be read
  }

  return completions;
}
