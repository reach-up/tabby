#!/usr/bin/env bash
#
# llm-complete installer
# A Fig replacement - LLM-powered shell autocomplete
#

set -e

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color
BOLD='\033[1m'

# Icons
CHECK="✓"
CROSS="✗"
ARROW="→"
STAR="★"

echo ""
echo -e "${CYAN}${BOLD}"
echo "  ╭──────────────────────────────────────╮"
echo "  │                                      │"
echo "  │   ${STAR} llm-complete installer ${STAR}        │"
echo "  │                                      │"
echo "  │   LLM-powered shell autocomplete    │"
echo "  │   A Fig replacement                 │"
echo "  │                                      │"
echo "  ╰──────────────────────────────────────╯"
echo -e "${NC}"
echo ""

# Detect OS
OS="$(uname -s)"
case "${OS}" in
    Linux*)     PLATFORM=linux;;
    Darwin*)    PLATFORM=macos;;
    *)          PLATFORM="unknown";;
esac

echo -e "${BLUE}${ARROW}${NC} Detected platform: ${BOLD}${PLATFORM}${NC}"

# Check for required tools
echo -e "${BLUE}${ARROW}${NC} Checking dependencies..."

check_command() {
    if command -v "$1" &> /dev/null; then
        echo -e "  ${GREEN}${CHECK}${NC} $1"
        return 0
    else
        echo -e "  ${RED}${CROSS}${NC} $1 (not found)"
        return 1
    fi
}

MISSING_DEPS=0

# Check Node.js runtime (bun preferred)
if check_command bun; then
    RUNTIME="bun"
elif check_command node; then
    RUNTIME="node"
else
    echo -e "  ${RED}${CROSS}${NC} No JavaScript runtime found (install bun or node)"
    MISSING_DEPS=1
fi

# Check for curl
check_command curl || MISSING_DEPS=1

# Check for at least one LLM CLI (optional but recommended)
echo ""
echo -e "${BLUE}${ARROW}${NC} Checking LLM backends (at least one recommended)..."
LLM_FOUND=0
check_command claude && LLM_FOUND=1
check_command gemini && LLM_FOUND=1
command -v gh &> /dev/null && gh copilot --help &> /dev/null 2>&1 && echo -e "  ${GREEN}${CHECK}${NC} gh copilot" && LLM_FOUND=1
check_command codex && LLM_FOUND=1

if [ $LLM_FOUND -eq 0 ]; then
    echo -e "  ${YELLOW}!${NC} No LLM backend found (AI features will be limited)"
fi

if [ $MISSING_DEPS -eq 1 ]; then
    echo ""
    echo -e "${RED}${CROSS} Missing required dependencies. Please install them first.${NC}"
    exit 1
fi

# Get installation directory
INSTALL_DIR="${HOME}/.llm-complete"
echo ""
echo -e "${BLUE}${ARROW}${NC} Installing to: ${BOLD}${INSTALL_DIR}${NC}"

# Create directory structure
mkdir -p "${INSTALL_DIR}"/{bin,shells}

# Copy files
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo -e "${BLUE}${ARROW}${NC} Copying files..."

# Copy source files
cp -r "${SCRIPT_DIR}/src" "${INSTALL_DIR}/"
cp -r "${SCRIPT_DIR}/shells" "${INSTALL_DIR}/"
cp "${SCRIPT_DIR}/package.json" "${INSTALL_DIR}/"
cp "${SCRIPT_DIR}/tsconfig.json" "${INSTALL_DIR}/"

# Install dependencies
echo -e "${BLUE}${ARROW}${NC} Installing Node dependencies..."
cd "${INSTALL_DIR}"

if [ "$RUNTIME" = "bun" ]; then
    bun install --silent
else
    npm install --silent
fi

# Create launcher script
cat > "${INSTALL_DIR}/bin/llm-complete" << 'EOF'
#!/usr/bin/env bash
INSTALL_DIR="${HOME}/.llm-complete"

if command -v bun &> /dev/null; then
    exec bun run "${INSTALL_DIR}/src/cli/index.ts" "$@"
else
    exec npx tsx "${INSTALL_DIR}/src/cli/index.ts" "$@"
fi
EOF

chmod +x "${INSTALL_DIR}/bin/llm-complete"

# Detect shell and install integration
echo ""
echo -e "${BLUE}${ARROW}${NC} Detecting shell..."

SHELL_NAME="$(basename "$SHELL")"
echo -e "  Current shell: ${BOLD}${SHELL_NAME}${NC}"

install_fish() {
    echo -e "${BLUE}${ARROW}${NC} Installing Fish integration..."

    FISH_FUNCTIONS="${HOME}/.config/fish/functions"
    FISH_CONF="${HOME}/.config/fish/conf.d"

    mkdir -p "${FISH_FUNCTIONS}" "${FISH_CONF}"

    # Copy fish files
    cp "${INSTALL_DIR}/shells/fish/functions/"*.fish "${FISH_FUNCTIONS}/"
    cp "${INSTALL_DIR}/shells/fish/conf.d/"*.fish "${FISH_CONF}/"

    echo -e "  ${GREEN}${CHECK}${NC} Fish functions installed"
    echo -e "  ${GREEN}${CHECK}${NC} Key bindings configured"
}

install_zsh() {
    echo -e "${BLUE}${ARROW}${NC} Installing Zsh integration..."

    ZSH_DIR="${INSTALL_DIR}/shells/zsh"

    # Add source line to .zshrc if not present
    if ! grep -q "llm-complete.zsh" "${HOME}/.zshrc" 2>/dev/null; then
        echo "" >> "${HOME}/.zshrc"
        echo "# llm-complete" >> "${HOME}/.zshrc"
        echo "source \"${ZSH_DIR}/llm-complete.zsh\"" >> "${HOME}/.zshrc"
        echo -e "  ${GREEN}${CHECK}${NC} Added to .zshrc"
    else
        echo -e "  ${YELLOW}!${NC} Already in .zshrc"
    fi
}

install_bash() {
    echo -e "${BLUE}${ARROW}${NC} Installing Bash integration..."

    BASH_DIR="${INSTALL_DIR}/shells/bash"

    # Add source line to .bashrc if not present
    if ! grep -q "llm-complete.bash" "${HOME}/.bashrc" 2>/dev/null; then
        echo "" >> "${HOME}/.bashrc"
        echo "# llm-complete" >> "${HOME}/.bashrc"
        echo "source \"${BASH_DIR}/llm-complete.bash\"" >> "${HOME}/.bashrc"
        echo -e "  ${GREEN}${CHECK}${NC} Added to .bashrc"
    else
        echo -e "  ${YELLOW}!${NC} Already in .bashrc"
    fi
}

case "${SHELL_NAME}" in
    fish)
        install_fish
        ;;
    zsh)
        install_zsh
        ;;
    bash)
        install_bash
        ;;
    *)
        echo -e "  ${YELLOW}!${NC} Unknown shell, skipping integration"
        echo -e "  ${YELLOW}!${NC} Run manually: llm-complete install --shell <fish|zsh|bash>"
        ;;
esac

# Add bin to PATH
echo ""
echo -e "${BLUE}${ARROW}${NC} Adding to PATH..."

BIN_PATH="${INSTALL_DIR}/bin"

add_to_path() {
    local file="$1"
    if [ -f "$file" ]; then
        if ! grep -q "llm-complete/bin" "$file" 2>/dev/null; then
            echo "" >> "$file"
            echo "# llm-complete" >> "$file"
            echo "export PATH=\"${BIN_PATH}:\$PATH\"" >> "$file"
            return 0
        fi
    fi
    return 1
}

case "${SHELL_NAME}" in
    fish)
        FISH_CONFIG="${HOME}/.config/fish/config.fish"
        if ! grep -q "llm-complete/bin" "$FISH_CONFIG" 2>/dev/null; then
            echo "" >> "$FISH_CONFIG"
            echo "# llm-complete" >> "$FISH_CONFIG"
            echo "set -gx PATH ${BIN_PATH} \$PATH" >> "$FISH_CONFIG"
            echo -e "  ${GREEN}${CHECK}${NC} Added to config.fish"
        else
            echo -e "  ${YELLOW}!${NC} Already in config.fish"
        fi
        ;;
    zsh)
        add_to_path "${HOME}/.zshrc" && echo -e "  ${GREEN}${CHECK}${NC} Added to .zshrc"
        ;;
    bash)
        add_to_path "${HOME}/.bashrc" && echo -e "  ${GREEN}${CHECK}${NC} Added to .bashrc"
        ;;
esac

# Done!
echo ""
echo -e "${GREEN}${BOLD}"
echo "  ╭──────────────────────────────────────╮"
echo "  │                                      │"
echo "  │   ${CHECK} Installation complete!          │"
echo "  │                                      │"
echo "  ╰──────────────────────────────────────╯"
echo -e "${NC}"
echo ""
echo -e "${BOLD}Quick Start:${NC}"
echo ""
echo -e "  1. Restart your shell or run:"
echo -e "     ${CYAN}exec ${SHELL_NAME}${NC}"
echo ""
echo -e "  2. Start the daemon (optional, for full features):"
echo -e "     ${CYAN}llm-complete start${NC}"
echo ""
echo -e "${BOLD}Key Bindings:${NC}"
echo ""
echo -e "  ${CYAN}Ctrl+G${NC}  ${ARROW}  Generate command from natural language"
echo -e "  ${CYAN}Ctrl+X${NC}  ${ARROW}  Explain command before executing"
echo ""
echo -e "${BOLD}Examples:${NC}"
echo ""
echo -e "  Type: ${YELLOW}find all png files modified today${NC}"
echo -e "  Press: ${CYAN}Ctrl+G${NC}"
echo -e "  Result: ${GREEN}find . -name \"*.png\" -mtime 0${NC}"
echo ""
echo -e "  Type: ${YELLOW}tar -xzvf archive.tar.gz${NC}"
echo -e "  Press: ${CYAN}Ctrl+X${NC}"
echo -e "  Result: ${GREEN}Explanation of what this command does${NC}"
echo ""
echo -e "Enjoy! ${STAR}"
echo ""
