#!/usr/bin/env bun
/**
 * LLM Complete CLI
 *
 * Main entry point for the llm-complete command
 */

import { Command } from "commander";
import { spawn, execSync } from "child_process";
import { existsSync, mkdirSync, writeFileSync, readFileSync, copyFileSync } from "fs";
import { homedir } from "os";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import chalk from "chalk";

const __dirname = dirname(fileURLToPath(import.meta.url));
const CONFIG_DIR = join(homedir(), ".llm-complete");
const CONFIG_FILE = join(CONFIG_DIR, "config.json");
const PID_FILE = join(CONFIG_DIR, "daemon.pid");

const program = new Command();

program
  .name("llm-complete")
  .description("LLM-powered shell autocomplete - a Fig replacement")
  .version("0.1.0");

// Start the daemon
program
  .command("start")
  .description("Start the llm-complete daemon")
  .option("-f, --foreground", "Run in foreground (don't daemonize)")
  .action(async (options) => {
    ensureConfigDir();

    if (!options.foreground) {
      // Check if already running
      if (isDaemonRunning()) {
        console.log(chalk.yellow("Daemon is already running"));
        return;
      }

      // Start in background
      const daemonPath = join(__dirname, "..", "daemon", "index.js");
      const proc = spawn("bun", ["run", daemonPath], {
        detached: true,
        stdio: "ignore",
      });

      proc.unref();
      writeFileSync(PID_FILE, String(proc.pid));
      console.log(chalk.green(`Daemon started (PID: ${proc.pid})`));
    } else {
      // Run in foreground
      const daemonPath = join(__dirname, "..", "daemon", "index.ts");
      await import(daemonPath);
    }
  });

// Stop the daemon
program
  .command("stop")
  .description("Stop the llm-complete daemon")
  .action(() => {
    if (!isDaemonRunning()) {
      console.log(chalk.yellow("Daemon is not running"));
      return;
    }

    const pid = readFileSync(PID_FILE, "utf-8").trim();
    try {
      process.kill(Number(pid), "SIGTERM");
      console.log(chalk.green("Daemon stopped"));
    } catch (err) {
      console.log(chalk.red("Failed to stop daemon"));
    }
  });

// Check daemon status
program
  .command("status")
  .description("Check daemon status")
  .action(() => {
    if (isDaemonRunning()) {
      const pid = readFileSync(PID_FILE, "utf-8").trim();
      console.log(chalk.green(`Daemon is running (PID: ${pid})`));
    } else {
      console.log(chalk.yellow("Daemon is not running"));
    }
  });

// Install shell integration
program
  .command("install")
  .description("Install shell integration")
  .option("-s, --shell <shell>", "Shell to install for (fish, zsh, bash)", "fish")
  .action((options) => {
    const shell = options.shell.toLowerCase();

    console.log(chalk.cyan(`Installing ${shell} integration...`));

    switch (shell) {
      case "fish":
        installFish();
        break;
      case "zsh":
        installZsh();
        break;
      case "bash":
        installBash();
        break;
      default:
        console.log(chalk.red(`Unknown shell: ${shell}`));
        process.exit(1);
    }
  });

// Uninstall shell integration
program
  .command("uninstall")
  .description("Uninstall shell integration")
  .option("-s, --shell <shell>", "Shell to uninstall from (fish, zsh, bash)", "fish")
  .action((options) => {
    console.log(chalk.cyan(`Uninstalling ${options.shell} integration...`));
    // TODO: Implement uninstall
    console.log(chalk.yellow("Uninstall not yet implemented"));
  });

// Configure settings
program
  .command("config")
  .description("Configure llm-complete")
  .option("-b, --backend <backend>", "Set LLM backend (claude, gemini, copilot, codex, auto)")
  .option("--suggest-key <key>", "Set suggest keybinding")
  .option("--explain-key <key>", "Set explain keybinding")
  .option("-l, --list", "List current configuration")
  .action((options) => {
    ensureConfigDir();

    if (options.list) {
      const config = loadConfig();
      console.log(chalk.cyan("Current configuration:"));
      console.log(JSON.stringify(config, null, 2));
      return;
    }

    const config = loadConfig();

    if (options.backend) {
      config.backend = options.backend;
      console.log(chalk.green(`Backend set to: ${options.backend}`));
    }

    if (options.suggestKey) {
      config.suggestKey = options.suggestKey;
      console.log(chalk.green(`Suggest key set to: ${options.suggestKey}`));
    }

    if (options.explainKey) {
      config.explainKey = options.explainKey;
      console.log(chalk.green(`Explain key set to: ${options.explainKey}`));
    }

    saveConfig(config);
  });

// Helper functions
function ensureConfigDir() {
  if (!existsSync(CONFIG_DIR)) {
    mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

function isDaemonRunning(): boolean {
  if (!existsSync(PID_FILE)) return false;

  const pid = readFileSync(PID_FILE, "utf-8").trim();
  try {
    process.kill(Number(pid), 0);
    return true;
  } catch {
    return false;
  }
}

function loadConfig(): Record<string, any> {
  if (existsSync(CONFIG_FILE)) {
    return JSON.parse(readFileSync(CONFIG_FILE, "utf-8"));
  }
  return {};
}

function saveConfig(config: Record<string, any>) {
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

function installFish() {
  const fishFunctionsDir = join(homedir(), ".config", "fish", "functions");
  const fishConfDir = join(homedir(), ".config", "fish", "conf.d");

  // Ensure directories exist
  if (!existsSync(fishFunctionsDir)) {
    mkdirSync(fishFunctionsDir, { recursive: true });
  }
  if (!existsSync(fishConfDir)) {
    mkdirSync(fishConfDir, { recursive: true });
  }

  // Copy fish integration files
  const shellsDir = join(__dirname, "..", "..", "shells", "fish");

  if (existsSync(join(shellsDir, "functions"))) {
    const files = ["_llm_complete.fish", "_llm_complete_suggest.fish", "_llm_complete_explain.fish"];
    for (const file of files) {
      const src = join(shellsDir, "functions", file);
      const dest = join(fishFunctionsDir, file);
      if (existsSync(src)) {
        copyFileSync(src, dest);
        console.log(chalk.green(`  Installed ${file}`));
      }
    }
  }

  if (existsSync(join(shellsDir, "conf.d", "llm_complete.fish"))) {
    copyFileSync(
      join(shellsDir, "conf.d", "llm_complete.fish"),
      join(fishConfDir, "llm_complete.fish")
    );
    console.log(chalk.green("  Installed conf.d/llm_complete.fish"));
  }

  console.log(chalk.cyan("\nFish integration installed!"));
  console.log(chalk.gray("Restart your shell or run: exec fish"));
}

function installZsh() {
  const zshDir = join(homedir(), ".llm-complete", "zsh");
  if (!existsSync(zshDir)) {
    mkdirSync(zshDir, { recursive: true });
  }

  // Copy zsh integration
  const shellsDir = join(__dirname, "..", "..", "shells", "zsh");
  if (existsSync(join(shellsDir, "llm-complete.zsh"))) {
    copyFileSync(join(shellsDir, "llm-complete.zsh"), join(zshDir, "llm-complete.zsh"));
  }

  console.log(chalk.cyan("\nZsh integration installed!"));
  console.log(chalk.gray("Add to your .zshrc:"));
  console.log(chalk.white(`  source "${join(zshDir, "llm-complete.zsh")}"`));
}

function installBash() {
  const bashDir = join(homedir(), ".llm-complete", "bash");
  if (!existsSync(bashDir)) {
    mkdirSync(bashDir, { recursive: true });
  }

  // Copy bash integration
  const shellsDir = join(__dirname, "..", "..", "shells", "bash");
  if (existsSync(join(shellsDir, "llm-complete.bash"))) {
    copyFileSync(join(shellsDir, "llm-complete.bash"), join(bashDir, "llm-complete.bash"));
  }

  console.log(chalk.cyan("\nBash integration installed!"));
  console.log(chalk.gray("Add to your .bashrc:"));
  console.log(chalk.white(`  source "${join(bashDir, "llm-complete.bash")}"`));
}

program.parse();
