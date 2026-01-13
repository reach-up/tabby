# 🐱 Tabby

Beautiful shell autocomplete with **325+ command specs** — a Fig replacement.

## Features

- **325+ built-in completions** — git, docker, npm, kubectl, aws, cargo, and 300+ more
- **Auto-discovery** — Automatically learns new commands from `--help`
- **Nerd Font icons** — Beautiful icons for commands, files, and actions
- **Fish, Zsh, Bash** — Works with all major shells
- **LLM-powered** — Natural language to command (Ctrl+G) and command explanation (Ctrl+X)
- **Fast** — Written in TypeScript, runs as a lightweight daemon

## Installation

```bash
# Install with npm
npm install -g tabby-sh

# Or with pnpm
pnpm add -g tabby-sh

# Or with bun
bun add -g tabby-sh
```

Then activate for your shell:

```bash
tabby install
```

## Usage

Just start typing! Tabby provides completions automatically.

### Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Tab` | Accept completion |
| `↑/↓` | Navigate suggestions |
| `Ctrl+G` | Generate command from description |
| `Ctrl+X` | Explain current command |

### Commands

```bash
tabby start      # Start the completion daemon
tabby stop       # Stop the daemon
tabby status     # Check daemon status
tabby install    # Install shell integration
```

## How It Works

Tabby uses a multi-tier completion system:

| Source | Count | Quality |
|--------|-------|---------|
| Manual specs | 29 | ⭐⭐⭐ Hand-crafted for popular commands |
| Fig imports | 296 | ⭐⭐ From [withfig/autocomplete](https://github.com/withfig/autocomplete) |
| Auto-discovery | ∞ | ⭐ Parses `--help`, caches 7 days |

## LLM Features (Optional)

For AI-powered features, install one of these CLI tools:

```bash
# Claude (recommended)
npm install -g @anthropic-ai/claude-code

# Or Gemini
npm install -g @google/gemini-cli
```

Then use:
- **Ctrl+G**: Type "list all js files" → get `find . -name "*.js"`
- **Ctrl+X**: Explain what `tar -xzvf archive.tar.gz` does

## Development

```bash
# Clone
git clone https://github.com/reach-up/tabby.git
cd tabby

# Install deps
pnpm install

# Build
pnpm build

# Run daemon
pnpm daemon
```

### Import Fig specs

```bash
bun scripts/import-fig-specs.ts
```

## Credits

- Completion specs from [withfig/autocomplete](https://github.com/withfig/autocomplete) (MIT)
- Icons from [Nerd Fonts](https://www.nerdfonts.com/)

## License

MIT
