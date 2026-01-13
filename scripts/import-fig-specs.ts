#!/usr/bin/env bun
/**
 * Import Fig Autocomplete Specs
 *
 * Downloads and converts Fig's TypeScript specs to our JSON format.
 * Fig specs: https://github.com/withfig/autocomplete (MIT License)
 */

import { execSync } from "child_process";
import { existsSync, mkdirSync, writeFileSync, readdirSync, readFileSync, rmSync } from "fs";
import { join } from "path";

const FIG_REPO = "https://github.com/withfig/autocomplete.git";
const TEMP_DIR = "/tmp/fig-autocomplete";
const OUTPUT_DIR = join(import.meta.dir, "..", "src", "daemon", "specs", "fig");

// Our format
interface OurSpec {
  name: string;
  description: string;
  subcommands?: OurSubcommand[];
  flags?: OurFlag[];
}

interface OurSubcommand {
  name: string;
  description: string;
  subcommands?: OurSubcommand[];
  flags?: OurFlag[];
}

interface OurFlag {
  name: string;
  shorthand?: string;
  description: string;
  takesValue?: boolean;
  values?: string[];
}

/**
 * Parse Fig spec using eval (specs are valid JS objects)
 */
function parseFigSpec(content: string, filename: string): any {
  try {
    // Remove TypeScript type annotation
    let cleaned = content
      .replace(/const\s+completionSpec\s*:\s*Fig\.Spec\s*=\s*/, "return ")
      .replace(/export\s+default\s+/, "return ");

    // Remove imports at the top
    cleaned = cleaned.replace(/^import\s+.*$/gm, "");

    // Handle common patterns that break eval
    cleaned = cleaned
      // Remove generator functions
      .replace(/generators?\s*:\s*\{[^}]*\}/g, "")
      .replace(/generators?\s*:\s*\[[^\]]*\]/g, "")
      .replace(/generator\s*:\s*\w+,?/g, "")
      // Remove function calls
      .replace(/\w+\([^)]*\)\s*,?/g, (match) => {
        // Keep simple strings in quotes
        if (match.startsWith('"') || match.startsWith("'")) return match;
        return "";
      })
      // Remove loadSpec
      .replace(/loadSpec\s*:\s*["'][^"']*["'],?/g, "")
      // Remove spread operators
      .replace(/\.\.\.[\w.]+,?/g, "")
      // Clean up empty objects/arrays from removals
      .replace(/,\s*,/g, ",")
      .replace(/,\s*\}/g, "}")
      .replace(/,\s*\]/g, "]")
      .replace(/\{\s*,/g, "{")
      .replace(/\[\s*,/g, "[");

    // Try to evaluate as a function that returns the object
    const fn = new Function(cleaned);
    const spec = fn();

    if (spec && typeof spec === "object") {
      if (!spec.name) {
        spec.name = filename.replace(".ts", "");
      }
      return spec;
    }
    return null;
  } catch (e) {
    return null;
  }
}

/**
 * Convert Fig spec to our format
 */
function convertSpec(fig: any, name: string): OurSpec | null {
  if (!fig || typeof fig !== "object") return null;

  const spec: OurSpec = {
    name: name,
    description: truncate(fig.description || `${name} command`, 200),
  };

  // Convert subcommands
  if (fig.subcommands && Array.isArray(fig.subcommands)) {
    const subs = fig.subcommands
      .map((s: any) => convertSubcommand(s))
      .filter((s: OurSubcommand | null): s is OurSubcommand => s !== null);

    if (subs.length > 0) {
      spec.subcommands = subs;
    }
  }

  // Convert options to flags
  if (fig.options && Array.isArray(fig.options)) {
    const flags = fig.options
      .map((o: any) => convertOption(o))
      .filter((f: OurFlag | null): f is OurFlag => f !== null);

    if (flags.length > 0) {
      spec.flags = flags;
    }
  }

  // Only return if we have meaningful content
  if (!spec.subcommands?.length && !spec.flags?.length) {
    return null;
  }

  return spec;
}

function convertSubcommand(fig: any): OurSubcommand | null {
  if (!fig || typeof fig !== "object") return null;

  const names = Array.isArray(fig.name) ? fig.name : [fig.name];
  const primaryName = names[0];

  if (!primaryName || typeof primaryName !== "string") return null;
  if (primaryName.startsWith("-")) return null;
  if (fig.hidden) return null;

  const sub: OurSubcommand = {
    name: primaryName,
    description: truncate(fig.description || primaryName, 200),
  };

  if (fig.subcommands && Array.isArray(fig.subcommands)) {
    const nested = fig.subcommands
      .map((s: any) => convertSubcommand(s))
      .filter((s: OurSubcommand | null): s is OurSubcommand => s !== null);

    if (nested.length > 0) {
      sub.subcommands = nested;
    }
  }

  if (fig.options && Array.isArray(fig.options)) {
    const flags = fig.options
      .map((o: any) => convertOption(o))
      .filter((f: OurFlag | null): f is OurFlag => f !== null);

    if (flags.length > 0) {
      sub.flags = flags;
    }
  }

  return sub;
}

function convertOption(fig: any): OurFlag | null {
  if (!fig || typeof fig !== "object") return null;

  const names = Array.isArray(fig.name) ? fig.name : [fig.name];

  let longFlag = names.find((n: any) => typeof n === "string" && n.startsWith("--"));
  let shortFlag = names.find((n: any) => typeof n === "string" && n.startsWith("-") && !n.startsWith("--"));

  const primaryFlag = longFlag || shortFlag || names[0];
  if (!primaryFlag || typeof primaryFlag !== "string") return null;

  const flag: OurFlag = {
    name: primaryFlag,
    description: truncate(fig.description || primaryFlag, 200),
  };

  if (shortFlag && longFlag) {
    flag.shorthand = shortFlag;
  }

  // Check if it takes a value
  if (fig.args) {
    flag.takesValue = true;

    const args = Array.isArray(fig.args) ? fig.args[0] : fig.args;
    if (args?.suggestions && Array.isArray(args.suggestions)) {
      const values = args.suggestions
        .slice(0, 10)
        .map((s: any) => typeof s === "string" ? s : s?.name)
        .filter((v: any) => typeof v === "string" && v.length < 50);

      if (values.length > 0) {
        flag.values = values;
      }
    }
  }

  return flag;
}

function truncate(str: string, len: number): string {
  if (typeof str !== "string") return "";
  return str.length > len ? str.slice(0, len - 3) + "..." : str;
}

async function main() {
  console.log("📦 Importing Fig Autocomplete Specs\n");
  console.log("   Source: https://github.com/withfig/autocomplete (MIT License)\n");

  // Clone Fig repo (shallow)
  console.log("1. Cloning Fig repo...");
  if (existsSync(TEMP_DIR)) {
    rmSync(TEMP_DIR, { recursive: true });
  }
  execSync(`git clone --depth 1 ${FIG_REPO} ${TEMP_DIR}`, { stdio: "pipe" });
  console.log("   Done!\n");

  // Ensure output directory
  if (existsSync(OUTPUT_DIR)) {
    rmSync(OUTPUT_DIR, { recursive: true });
  }
  mkdirSync(OUTPUT_DIR, { recursive: true });

  // Get list of spec files
  const srcDir = join(TEMP_DIR, "src");
  const files = readdirSync(srcDir)
    .filter(f => f.endsWith(".ts") && !f.startsWith("_") && !f.startsWith("@") && !f.includes("/"));

  console.log(`2. Found ${files.length} spec files\n`);

  // Process specs
  const results = {
    converted: [] as string[],
    failed: [] as string[],
  };

  console.log("3. Converting specs...");

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const name = file.replace(".ts", "");

    try {
      const content = readFileSync(join(srcDir, file), "utf-8");
      const figSpec = parseFigSpec(content, file);

      if (figSpec) {
        const ourSpec = convertSpec(figSpec, name);

        if (ourSpec) {
          const outputPath = join(OUTPUT_DIR, `${name}.json`);
          writeFileSync(outputPath, JSON.stringify(ourSpec, null, 2));
          results.converted.push(name);
        } else {
          results.failed.push(name);
        }
      } else {
        results.failed.push(name);
      }
    } catch {
      results.failed.push(name);
    }

    if ((i + 1) % 50 === 0 || i === files.length - 1) {
      process.stdout.write(`\r   Progress: ${i + 1}/${files.length} (${results.converted.length} converted)`);
    }
  }

  console.log("\n");

  // Generate index
  const indexContent = `/**
 * Fig-imported specs index
 * Converted from https://github.com/withfig/autocomplete (MIT License)
 *
 * Total specs: ${results.converted.length}
 */

import { readFileSync, existsSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import type { CommandSpec } from "../index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const specCache = new Map<string, CommandSpec | null>();

export function getFigSpec(command: string): CommandSpec | null {
  if (specCache.has(command)) {
    return specCache.get(command) || null;
  }

  const specPath = join(__dirname, \`\${command}.json\`);
  if (!existsSync(specPath)) {
    specCache.set(command, null);
    return null;
  }

  try {
    const spec = JSON.parse(readFileSync(specPath, "utf-8"));
    specCache.set(command, spec);
    return spec;
  } catch {
    specCache.set(command, null);
    return null;
  }
}

export function listFigSpecs(): string[] {
  try {
    return readdirSync(__dirname)
      .filter(f => f.endsWith(".json"))
      .map(f => f.replace(".json", ""));
  } catch {
    return [];
  }
}

export const figCommands = ${JSON.stringify(results.converted.sort(), null, 2)} as const;
`;

  writeFileSync(join(OUTPUT_DIR, "index.ts"), indexContent);

  // Cleanup
  console.log("4. Cleaning up temp files...");
  rmSync(TEMP_DIR, { recursive: true });

  // Summary
  console.log("\n" + "═".repeat(60));
  console.log(`✅ Successfully converted: ${results.converted.length} specs`);
  console.log(`❌ Failed (complex/dynamic): ${results.failed.length}`);
  console.log(`📁 Output: ${OUTPUT_DIR}`);
  console.log("═".repeat(60));

  // Show sample of converted commands
  console.log(`\n📋 Sample converted commands:`);
  const sample = results.converted.slice(0, 30).sort();
  console.log(sample.join(", "));

  if (results.converted.length > 30) {
    console.log(`... and ${results.converted.length - 30} more`);
  }
}

main().catch(console.error);
