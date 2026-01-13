# Distribution Guide for llm-complete

## Option 1: npm / pnpm (Recommended)

Publish to npm for easy global installation:

```bash
# Users install with:
npm install -g llm-complete
# or
pnpm add -g llm-complete
# or
bun add -g llm-complete
```

### Setup for npm publishing:

1. **Update package.json:**
```json
{
  "name": "llm-complete",
  "version": "0.1.0",
  "description": "LLM-powered shell autocomplete - a Fig replacement",
  "bin": {
    "llm-complete": "./bin/llm-complete.js",
    "llmc": "./bin/llm-complete.js"
  },
  "files": [
    "bin/",
    "dist/",
    "shells/"
  ],
  "repository": {
    "type": "git",
    "url": "https://github.com/mamane19/llm-complete.git"
  },
  "keywords": ["autocomplete", "shell", "cli", "llm", "ai", "fish", "zsh", "bash", "fig"],
  "publishConfig": {
    "access": "public"
  }
}
```

2. **Build and publish:**
```bash
pnpm build
npm login
npm publish
```

---

## Option 2: Homebrew Tap

Create a Homebrew tap for macOS users:

### 1. Create tap repository: `homebrew-llm-complete`

```
homebrew-llm-complete/
└── Formula/
    └── llm-complete.rb
```

### 2. Formula file (`llm-complete.rb`):

```ruby
class LlmComplete < Formula
  desc "LLM-powered shell autocomplete - a Fig replacement"
  homepage "https://github.com/mamane19/llm-complete"
  url "https://github.com/mamane19/llm-complete/archive/refs/tags/v0.1.0.tar.gz"
  sha256 "SHA256_OF_TARBALL"
  license "MIT"

  depends_on "node"

  def install
    system "npm", "install", *Language::Node.std_npm_install_args(libexec)
    bin.install_symlink Dir["#{libexec}/bin/*"]

    # Install shell integrations
    (share/"fish/vendor_functions.d").install Dir["shells/fish/functions/*"]
    (share/"fish/vendor_conf.d").install Dir["shells/fish/conf.d/*"]
    (share/"zsh/site-functions").install "shells/zsh/llm-complete.zsh"
  end

  def caveats
    <<~EOS
      To activate llm-complete:

      Fish:
        echo "source #{HOMEBREW_PREFIX}/share/fish/vendor_conf.d/llm_complete.fish" >> ~/.config/fish/config.fish

      Zsh:
        echo "source #{HOMEBREW_PREFIX}/share/zsh/site-functions/llm-complete.zsh" >> ~/.zshrc

      Then start the daemon:
        llm-complete start
    EOS
  end

  test do
    system "#{bin}/llm-complete", "--version"
  end
end
```

### 3. Users install with:
```bash
brew tap mamane19/llm-complete
brew install llm-complete
```

---

## Option 3: Fisher (Fish Plugin Manager)

For Fish users, publish as a Fisher plugin:

### Repository structure:
```
llm-complete/
├── functions/
│   ├── _llm_complete.fish
│   ├── _llm_complete_suggest.fish
│   ├── _llm_complete_explain.fish
│   └── _llm_complete_widget.fish
├── conf.d/
│   └── llm_complete.fish
└── README.md
```

### Users install with:
```fish
fisher install mamane19/llm-complete
```

---

## Option 4: GitHub Releases

Provide pre-built binaries:

```bash
# Create release script
#!/bin/bash
VERSION="0.1.0"

# Build
pnpm build

# Create tarballs
tar -czvf llm-complete-${VERSION}-macos.tar.gz dist/ shells/ bin/
tar -czvf llm-complete-${VERSION}-linux.tar.gz dist/ shells/ bin/

# Create GitHub release
gh release create v${VERSION} \
  llm-complete-${VERSION}-macos.tar.gz \
  llm-complete-${VERSION}-linux.tar.gz \
  --title "llm-complete v${VERSION}" \
  --notes "LLM-powered shell autocomplete"
```

### Users install with:
```bash
curl -fsSL https://github.com/mamane19/llm-complete/releases/latest/download/llm-complete-0.1.0-macos.tar.gz | tar -xz
./install.sh
```

---

## Option 5: One-liner Install Script

Host an install script for curl-pipe-bash installation:

```bash
# Users install with:
curl -fsSL https://raw.githubusercontent.com/mamane19/llm-complete/main/install-remote.sh | bash
```

### `install-remote.sh`:
```bash
#!/bin/bash
set -e

echo "Installing llm-complete..."

# Download latest release
LATEST=$(curl -s https://api.github.com/repos/mamane19/llm-complete/releases/latest | grep tag_name | cut -d '"' -f 4)
curl -fsSL "https://github.com/mamane19/llm-complete/releases/download/${LATEST}/llm-complete-${LATEST}-$(uname -s | tr '[:upper:]' '[:lower:]').tar.gz" | tar -xz -C ~/.llm-complete

# Run local installer
~/.llm-complete/install.sh

echo "Done! Restart your shell."
```

---

## Recommended Distribution Strategy

1. **Primary**: npm/pnpm for Node.js users
2. **Secondary**: Homebrew tap for macOS users
3. **Fish-specific**: Fisher plugin
4. **Fallback**: GitHub releases + curl installer

This covers most users while keeping maintenance manageable.
