#!/usr/bin/env bun
/**
 * Bulk Generate Command Specs
 *
 * Runs auto-discovery on hundreds of common CLI tools
 * and saves them as bundled specs.
 */

import { discoverCommand, commandExists } from "../src/daemon/discovery.js";
import { writeFileSync, mkdirSync, existsSync } from "fs";
import { join } from "path";

// Comprehensive list of CLI tools to discover
const COMMANDS = [
  // ═══════════════════════════════════════════════════════════════════════════
  // Version Control
  // ═══════════════════════════════════════════════════════════════════════════
  "git", "gh", "hub", "gitlab", "glab", "git-lfs", "git-flow", "tig", "lazygit",
  "gitui", "delta", "diff-so-fancy", "svn", "hg", "mercurial",

  // ═══════════════════════════════════════════════════════════════════════════
  // Containers & Orchestration
  // ═══════════════════════════════════════════════════════════════════════════
  "docker", "docker-compose", "podman", "podman-compose", "buildah", "skopeo",
  "kubectl", "k9s", "helm", "helmfile", "kustomize", "minikube", "kind",
  "k3d", "k3s", "kubeadm", "kubectx", "kubens", "stern", "lens",
  "argocd", "flux", "istioctl", "linkerd", "velero", "krew",
  "crictl", "ctr", "nerdctl", "containerd",

  // ═══════════════════════════════════════════════════════════════════════════
  // Cloud Providers
  // ═══════════════════════════════════════════════════════════════════════════
  "aws", "aws-vault", "awscli", "sam", "cdk", "amplify", "eb", "ecs-cli",
  "gcloud", "gsutil", "bq", "firebase",
  "az", "azd", "func",
  "doctl", "linode-cli", "vultr-cli", "hcloud",
  "terraform", "terragrunt", "terraform-docs", "tflint", "tfenv",
  "pulumi", "serverless", "sls", "vercel", "netlify", "fly", "flyctl",
  "heroku", "railway", "render",
  "cloudflare", "wrangler",

  // ═══════════════════════════════════════════════════════════════════════════
  // Package Managers - JavaScript/Node
  // ═══════════════════════════════════════════════════════════════════════════
  "npm", "npx", "yarn", "pnpm", "bun", "bunx", "deno",
  "nvm", "fnm", "volta", "n", "nave",
  "lerna", "nx", "turbo", "rush",

  // ═══════════════════════════════════════════════════════════════════════════
  // Package Managers - Other Languages
  // ═══════════════════════════════════════════════════════════════════════════
  "pip", "pip3", "pipx", "poetry", "pipenv", "conda", "mamba", "uv",
  "pyenv", "virtualenv", "venv",
  "cargo", "rustup", "rustc",
  "go", "gofmt", "golangci-lint",
  "gem", "bundle", "bundler", "rbenv", "rvm",
  "composer", "php", "artisan", "laravel",
  "maven", "mvn", "gradle", "gradlew", "ant",
  "dotnet", "nuget",
  "mix", "hex", "rebar3",
  "cabal", "stack", "ghc", "ghci",
  "opam", "dune",
  "nimble", "nim",
  "zig", "zls",
  "swift", "swiftc", "xcodebuild", "xcrun",
  "pub", "dart", "flutter",
  "luarocks", "lua", "luajit",
  "cpan", "cpanm", "perl",
  "cran", "Rscript",

  // ═══════════════════════════════════════════════════════════════════════════
  // System Package Managers
  // ═══════════════════════════════════════════════════════════════════════════
  "brew", "mas",
  "apt", "apt-get", "apt-cache", "dpkg", "snap", "flatpak",
  "dnf", "yum", "rpm", "zypper",
  "pacman", "yay", "paru", "aurman",
  "apk", "pkg", "port", "nix", "nix-env", "guix",
  "winget", "choco", "scoop",

  // ═══════════════════════════════════════════════════════════════════════════
  // Build Tools
  // ═══════════════════════════════════════════════════════════════════════════
  "make", "cmake", "ninja", "meson", "bazel", "buck", "pants",
  "autoconf", "automake", "autoreconf",
  "gcc", "g++", "clang", "clang++", "llvm", "ld", "ar", "nm",
  "msbuild", "devenv",

  // ═══════════════════════════════════════════════════════════════════════════
  // JavaScript/Web Tools
  // ═══════════════════════════════════════════════════════════════════════════
  "node", "nodejs", "ts-node", "tsx", "esbuild", "swc",
  "webpack", "vite", "rollup", "parcel", "snowpack",
  "eslint", "prettier", "biome", "oxlint",
  "jest", "vitest", "mocha", "ava", "tap", "playwright", "cypress", "puppeteer",
  "tsc", "typescript",
  "next", "nuxt", "gatsby", "astro", "remix", "svelte-kit",
  "create-react-app", "create-next-app", "create-vite",
  "storybook", "chromatic",
  "tailwindcss", "postcss", "autoprefixer", "sass", "less",

  // ═══════════════════════════════════════════════════════════════════════════
  // Python Tools
  // ═══════════════════════════════════════════════════════════════════════════
  "python", "python3", "ipython", "jupyter", "notebook",
  "pytest", "unittest", "nose", "tox", "nox",
  "black", "isort", "flake8", "pylint", "mypy", "ruff", "pyright",
  "django-admin", "flask", "uvicorn", "gunicorn", "celery",
  "scrapy", "httpie", "http",

  // ═══════════════════════════════════════════════════════════════════════════
  // Rust Tools
  // ═══════════════════════════════════════════════════════════════════════════
  "cargo-watch", "cargo-edit", "cargo-expand", "cargo-audit", "cargo-outdated",
  "cargo-flamegraph", "cargo-bloat", "cargo-deny", "cargo-nextest",

  // ═══════════════════════════════════════════════════════════════════════════
  // Editors & IDEs
  // ═══════════════════════════════════════════════════════════════════════════
  "vim", "nvim", "neovim", "vi", "nano", "emacs", "emacsclient",
  "code", "cursor", "codium", "vscodium",
  "idea", "webstorm", "pycharm", "goland", "rider", "clion",
  "subl", "sublime", "atom", "zed",
  "helix", "hx", "kakoune", "kak", "micro",

  // ═══════════════════════════════════════════════════════════════════════════
  // Shell & Terminal
  // ═══════════════════════════════════════════════════════════════════════════
  "bash", "zsh", "fish", "sh", "dash", "ksh", "tcsh", "csh",
  "tmux", "screen", "byobu", "zellij",
  "alacritty", "kitty", "wezterm", "iterm2", "hyper",
  "starship", "oh-my-zsh", "oh-my-posh", "powerlevel10k",

  // ═══════════════════════════════════════════════════════════════════════════
  // File Operations
  // ═══════════════════════════════════════════════════════════════════════════
  "ls", "exa", "eza", "lsd", "tree", "broot",
  "cd", "z", "zoxide", "autojump", "fasd",
  "cat", "bat", "less", "more", "head", "tail", "tac",
  "cp", "mv", "rm", "mkdir", "rmdir", "touch",
  "ln", "readlink", "realpath",
  "chmod", "chown", "chgrp", "umask",
  "find", "fd", "locate", "mlocate", "updatedb",
  "grep", "rg", "ripgrep", "ag", "ack", "pt",
  "sed", "awk", "gawk", "cut", "sort", "uniq", "wc", "tr",
  "xargs", "parallel",
  "tar", "zip", "unzip", "gzip", "gunzip", "bzip2", "xz", "zstd", "7z", "rar",
  "rsync", "rclone", "restic", "borg",
  "dd", "sync", "shred",
  "du", "df", "ncdu", "dust", "duf",
  "file", "stat", "lsof", "fuser",

  // ═══════════════════════════════════════════════════════════════════════════
  // Text Processing & Viewers
  // ═══════════════════════════════════════════════════════════════════════════
  "jq", "yq", "xq", "fx", "gron",
  "diff", "colordiff", "diff3", "patch",
  "hexdump", "xxd", "hexyl", "od",
  "pandoc", "asciidoctor",
  "fzf", "sk", "skim", "peco", "percol",

  // ═══════════════════════════════════════════════════════════════════════════
  // Network & HTTP
  // ═══════════════════════════════════════════════════════════════════════════
  "curl", "wget", "aria2c", "axel",
  "httpie", "http", "https", "xh",
  "ssh", "scp", "sftp", "rsync", "sshfs", "mosh",
  "ssh-keygen", "ssh-agent", "ssh-add", "ssh-copy-id",
  "openssl", "gpg", "age", "sops",
  "ping", "traceroute", "tracepath", "mtr",
  "dig", "nslookup", "host", "whois",
  "netstat", "ss", "lsof", "netcat", "nc", "ncat", "socat",
  "ifconfig", "ip", "route", "arp", "iwconfig",
  "nmap", "masscan", "zmap",
  "tcpdump", "wireshark", "tshark",
  "iptables", "nftables", "ufw", "firewalld", "pf",
  "nginx", "apache2", "httpd", "caddy", "traefik",
  "haproxy", "envoy",

  // ═══════════════════════════════════════════════════════════════════════════
  // Databases
  // ═══════════════════════════════════════════════════════════════════════════
  "psql", "pg_dump", "pg_restore", "createdb", "dropdb",
  "mysql", "mysqldump", "mysqlimport",
  "sqlite3", "litecli",
  "mongosh", "mongo", "mongodump", "mongorestore",
  "redis-cli", "redis-server",
  "influx", "influxd",
  "cqlsh", "cassandra",
  "cockroach",
  "clickhouse-client", "clickhouse-server",
  "pgcli", "mycli", "usql", "dbcli",

  // ═══════════════════════════════════════════════════════════════════════════
  // Process & System Management
  // ═══════════════════════════════════════════════════════════════════════════
  "ps", "top", "htop", "btop", "atop", "gtop", "glances", "nmon",
  "kill", "killall", "pkill", "pgrep",
  "nice", "renice", "ionice",
  "nohup", "timeout", "watch", "time",
  "systemctl", "service", "init", "rc-service",
  "journalctl", "dmesg", "syslog",
  "crontab", "at", "batch",
  "uptime", "w", "who", "last", "lastlog",
  "uname", "hostname", "hostnamectl",
  "date", "timedatectl", "cal", "ncal",
  "free", "vmstat", "iostat", "mpstat", "sar",
  "lscpu", "lsmem", "lspci", "lsusb", "lsblk", "lshw", "dmidecode",
  "mount", "umount", "fdisk", "parted", "mkfs", "fsck",
  "sudo", "su", "doas", "pkexec",
  "useradd", "userdel", "usermod", "passwd", "chpasswd",
  "groupadd", "groupdel", "groupmod", "groups",
  "id", "whoami", "logname",
  "env", "printenv", "export", "set", "unset",
  "alias", "unalias", "type", "which", "whereis", "whatis", "apropos",
  "man", "info", "help", "tldr", "cheat", "navi",

  // ═══════════════════════════════════════════════════════════════════════════
  // Development Tools
  // ═══════════════════════════════════════════════════════════════════════════
  "make", "just", "task", "taskfile",
  "pre-commit", "husky", "lint-staged",
  "act", "gh-actions",
  "vagrant", "packer", "consul", "vault", "nomad",
  "ansible", "ansible-playbook", "ansible-galaxy",
  "puppet", "chef", "salt",
  "direnv", "dotenv",

  // ═══════════════════════════════════════════════════════════════════════════
  // Testing & Quality
  // ═══════════════════════════════════════════════════════════════════════════
  "ab", "wrk", "hey", "vegeta", "k6", "locust", "artillery",
  "curl", "httpstat",
  "shellcheck", "shfmt",
  "hadolint", "dockerfile-lint",
  "yamllint", "jsonlint",
  "markdownlint", "mdl", "vale",
  "codespell", "typos",
  "cloc", "scc", "tokei",
  "gitleaks", "trufflehog", "detect-secrets",
  "semgrep", "snyk", "trivy", "grype", "syft",

  // ═══════════════════════════════════════════════════════════════════════════
  // Monitoring & Observability
  // ═══════════════════════════════════════════════════════════════════════════
  "prometheus", "promtool",
  "grafana-cli",
  "datadog", "dd-agent",
  "newrelic",
  "logstash", "filebeat", "metricbeat",
  "fluentd", "fluent-bit",
  "vector",
  "telegraf",
  "statsd",

  // ═══════════════════════════════════════════════════════════════════════════
  // Media & Documents
  // ═══════════════════════════════════════════════════════════════════════════
  "ffmpeg", "ffprobe", "ffplay",
  "imagemagick", "convert", "identify", "mogrify", "composite",
  "gimp", "inkscape",
  "yt-dlp", "youtube-dl",
  "mpv", "vlc", "mplayer",
  "exiftool", "mediainfo",
  "pdf2text", "pdftotext", "pdftk", "qpdf", "ghostscript",
  "latex", "pdflatex", "xelatex", "lualatex", "bibtex",
  "graphviz", "dot", "neato",
  "plantuml", "mermaid",

  // ═══════════════════════════════════════════════════════════════════════════
  // AI & ML Tools
  // ═══════════════════════════════════════════════════════════════════════════
  "ollama", "llm", "sgpt", "chatgpt",
  "claude", "gemini", "copilot",
  "whisper", "stable-diffusion",
  "huggingface-cli", "transformers-cli",

  // ═══════════════════════════════════════════════════════════════════════════
  // Misc Popular Tools
  // ═══════════════════════════════════════════════════════════════════════════
  "asdf", "mise", "rtx",
  "chezmoi", "stow", "yadm", "dotbot",
  "pass", "gopass", "1password", "op", "bitwarden", "bw", "lastpass",
  "keychain", "gnome-keyring",
  "expect", "unbuffer",
  "figlet", "toilet", "cowsay", "lolcat", "fortune", "neofetch", "fastfetch", "screenfetch",
  "tmate", "asciinema", "vhs", "terminalizer",
  "ranger", "nnn", "lf", "vifm", "mc", "midnight-commander",
  "ncmpcpp", "cmus", "spotify-tui", "spotifyd",
  "calcurse", "taskwarrior", "task", "todo.txt", "todoist",
  "ledger", "hledger", "beancount",
  "weechat", "irssi", "bitlbee",
  "mutt", "neomutt", "alpine", "notmuch",
  "newsboat", "rss",
  "w3m", "lynx", "links", "elinks", "browsh",
];

async function main() {
  console.log("🔍 Generating specs for CLI tools...\n");

  const outputDir = join(import.meta.dir, "..", "src", "daemon", "specs", "generated");
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  const results = {
    found: [] as string[],
    discovered: [] as string[],
    failed: [] as string[],
  };

  // Process in batches to avoid overwhelming the system
  const batchSize = 10;
  for (let i = 0; i < COMMANDS.length; i += batchSize) {
    const batch = COMMANDS.slice(i, i + batchSize);

    await Promise.all(batch.map(async (cmd) => {
      // Check if command exists
      if (!commandExists(cmd)) {
        results.failed.push(cmd);
        return;
      }

      results.found.push(cmd);

      // Try to discover
      const spec = await discoverCommand(cmd, { useLLM: false, forceRefresh: true });
      if (spec && (spec.flags?.length || spec.subcommands?.length)) {
        results.discovered.push(cmd);

        // Save to generated specs
        const outputPath = join(outputDir, `${cmd}.json`);
        writeFileSync(outputPath, JSON.stringify(spec, null, 2));
      }
    }));

    // Progress indicator
    const progress = Math.min(i + batchSize, COMMANDS.length);
    process.stdout.write(`\r  Progress: ${progress}/${COMMANDS.length} (${results.discovered.length} discovered)`);
  }

  console.log("\n");
  console.log(`✅ Found on system: ${results.found.length}`);
  console.log(`📦 Successfully discovered: ${results.discovered.length}`);
  console.log(`❌ Not installed: ${results.failed.length}`);

  if (results.discovered.length > 0) {
    console.log(`\n📁 Specs saved to: ${outputDir}`);
    console.log(`\nDiscovered commands:`);
    console.log(results.discovered.sort().join(", "));
  }

  // Generate index file for generated specs
  const indexContent = `/**
 * Auto-generated specs index
 * Run 'bun scripts/generate-specs.ts' to regenerate
 */

import { readFileSync, existsSync, readdirSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";
import type { CommandSpec } from "../index.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

const specCache = new Map<string, CommandSpec | null>();

/**
 * Get a generated spec by command name
 */
export function getGeneratedSpec(command: string): CommandSpec | null {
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

/**
 * List all available generated specs
 */
export function listGeneratedSpecs(): string[] {
  try {
    return readdirSync(__dirname)
      .filter(f => f.endsWith(".json"))
      .map(f => f.replace(".json", ""));
  } catch {
    return [];
  }
}

/**
 * Check if a generated spec exists
 */
export function hasGeneratedSpec(command: string): boolean {
  return existsSync(join(__dirname, \`\${command}.json\`));
}
`;

  writeFileSync(join(outputDir, "index.ts"), indexContent);
  console.log(`\n✅ Generated index.ts`);
}

main().catch(console.error);
