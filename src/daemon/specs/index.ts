/**
 * Command Completion Specs
 *
 * Comprehensive specifications for popular CLI tools
 * Each spec defines subcommands, flags, and their descriptions
 */

export interface CommandSpec {
  name: string;
  description: string;
  icon: string;
  subcommands?: SubcommandSpec[];
  flags?: FlagSpec[];
  args?: ArgSpec[];
}

export interface SubcommandSpec {
  name: string;
  description: string;
  icon?: string;
  flags?: FlagSpec[];
  subcommands?: SubcommandSpec[];
  args?: ArgSpec[];
}

export interface FlagSpec {
  name: string;
  shorthand?: string;
  description: string;
  takesValue?: boolean;
  values?: string[];
}

export interface ArgSpec {
  name: string;
  description: string;
  isOptional?: boolean;
  isVariadic?: boolean;
  template?: "files" | "directories" | "history";
}

// ═══════════════════════════════════════════════════════════════════════════
// GIT
// ═══════════════════════════════════════════════════════════════════════════
export const gitSpec: CommandSpec = {
  name: "git",
  description: "Distributed version control system",
  icon: "󰊢",
  subcommands: [
    {
      name: "init",
      description: "Create empty Git repository",
      icon: "✨",
      flags: [
        { name: "--bare", description: "Create a bare repository" },
        { name: "--initial-branch", shorthand: "-b", description: "Initial branch name", takesValue: true },
      ],
    },
    {
      name: "clone",
      description: "Clone a repository",
      icon: "📥",
      flags: [
        { name: "--depth", description: "Shallow clone depth", takesValue: true },
        { name: "--branch", shorthand: "-b", description: "Branch to clone", takesValue: true },
        { name: "--single-branch", description: "Clone only one branch" },
        { name: "--recursive", description: "Clone submodules" },
      ],
    },
    {
      name: "status",
      description: "Show working tree status",
      icon: "📊",
      flags: [
        { name: "--short", shorthand: "-s", description: "Short format" },
        { name: "--branch", shorthand: "-b", description: "Show branch info" },
        { name: "--porcelain", description: "Machine-readable output" },
      ],
    },
    {
      name: "add",
      description: "Add files to staging area",
      icon: "➕",
      flags: [
        { name: "--all", shorthand: "-A", description: "Add all changes" },
        { name: "--patch", shorthand: "-p", description: "Interactive staging" },
        { name: "--update", shorthand: "-u", description: "Update tracked files" },
      ],
      args: [{ name: "files", description: "Files to add", template: "files", isVariadic: true }],
    },
    {
      name: "commit",
      description: "Record changes to repository",
      icon: "💾",
      flags: [
        { name: "--message", shorthand: "-m", description: "Commit message", takesValue: true },
        { name: "--all", shorthand: "-a", description: "Auto-stage modified files" },
        { name: "--amend", description: "Amend previous commit" },
        { name: "--no-edit", description: "Use previous commit message" },
        { name: "--fixup", description: "Fixup commit", takesValue: true },
      ],
    },
    {
      name: "push",
      description: "Push to remote repository",
      icon: "⬆️",
      flags: [
        { name: "--force", shorthand: "-f", description: "Force push" },
        { name: "--force-with-lease", description: "Safer force push" },
        { name: "--set-upstream", shorthand: "-u", description: "Set upstream branch" },
        { name: "--tags", description: "Push tags" },
        { name: "--delete", shorthand: "-d", description: "Delete remote branch" },
      ],
    },
    {
      name: "pull",
      description: "Pull from remote repository",
      icon: "⬇️",
      flags: [
        { name: "--rebase", shorthand: "-r", description: "Rebase instead of merge" },
        { name: "--no-rebase", description: "Merge instead of rebase" },
        { name: "--autostash", description: "Auto stash/unstash" },
      ],
    },
    {
      name: "fetch",
      description: "Download objects from remote",
      icon: "📡",
      flags: [
        { name: "--all", description: "Fetch all remotes" },
        { name: "--prune", shorthand: "-p", description: "Remove stale remote refs" },
        { name: "--tags", shorthand: "-t", description: "Fetch tags" },
      ],
    },
    {
      name: "branch",
      description: "List, create, or delete branches",
      icon: "🌿",
      flags: [
        { name: "--all", shorthand: "-a", description: "List all branches" },
        { name: "--delete", shorthand: "-d", description: "Delete branch" },
        { name: "--force", shorthand: "-D", description: "Force delete branch" },
        { name: "--move", shorthand: "-m", description: "Rename branch" },
        { name: "--remote", shorthand: "-r", description: "List remote branches" },
      ],
    },
    {
      name: "checkout",
      description: "Switch branches or restore files",
      icon: "🔀",
      flags: [
        { name: "-b", description: "Create and checkout new branch" },
        { name: "--track", shorthand: "-t", description: "Track remote branch" },
        { name: "--force", shorthand: "-f", description: "Force checkout" },
      ],
    },
    {
      name: "switch",
      description: "Switch branches",
      icon: "🔀",
      flags: [
        { name: "--create", shorthand: "-c", description: "Create new branch" },
        { name: "--detach", shorthand: "-d", description: "Detach HEAD" },
      ],
    },
    {
      name: "merge",
      description: "Merge branches",
      icon: "🔗",
      flags: [
        { name: "--no-ff", description: "Create merge commit" },
        { name: "--squash", description: "Squash commits" },
        { name: "--abort", description: "Abort merge" },
        { name: "--continue", description: "Continue merge" },
      ],
    },
    {
      name: "rebase",
      description: "Reapply commits on top of another base",
      icon: "📚",
      flags: [
        { name: "--interactive", shorthand: "-i", description: "Interactive rebase" },
        { name: "--onto", description: "Rebase onto branch", takesValue: true },
        { name: "--abort", description: "Abort rebase" },
        { name: "--continue", description: "Continue rebase" },
        { name: "--skip", description: "Skip current commit" },
      ],
    },
    {
      name: "log",
      description: "Show commit history",
      icon: "📜",
      flags: [
        { name: "--oneline", description: "One line per commit" },
        { name: "--graph", description: "Show branch graph" },
        { name: "--all", description: "Show all branches" },
        { name: "-n", description: "Limit commits", takesValue: true },
        { name: "--author", description: "Filter by author", takesValue: true },
        { name: "--since", description: "Show since date", takesValue: true },
        { name: "--stat", description: "Show file stats" },
      ],
    },
    {
      name: "diff",
      description: "Show changes between commits",
      icon: "📝",
      flags: [
        { name: "--staged", description: "Show staged changes" },
        { name: "--cached", description: "Same as --staged" },
        { name: "--stat", description: "Show diffstat" },
        { name: "--name-only", description: "Show only file names" },
        { name: "--color-words", description: "Word-level diff" },
      ],
    },
    {
      name: "stash",
      description: "Stash changes",
      icon: "📦",
      subcommands: [
        { name: "push", description: "Save changes to stash", icon: "📥" },
        { name: "pop", description: "Apply and remove stash", icon: "📤" },
        { name: "apply", description: "Apply stash", icon: "✅" },
        { name: "list", description: "List stashes", icon: "📋" },
        { name: "drop", description: "Delete stash", icon: "🗑️" },
        { name: "clear", description: "Clear all stashes", icon: "🧹" },
        { name: "show", description: "Show stash contents", icon: "👁️" },
      ],
      flags: [
        { name: "--include-untracked", shorthand: "-u", description: "Include untracked files" },
        { name: "--message", shorthand: "-m", description: "Stash message", takesValue: true },
      ],
    },
    {
      name: "reset",
      description: "Reset current HEAD",
      icon: "⏪",
      flags: [
        { name: "--soft", description: "Keep changes staged" },
        { name: "--mixed", description: "Keep changes unstaged (default)" },
        { name: "--hard", description: "Discard all changes" },
      ],
    },
    {
      name: "restore",
      description: "Restore working tree files",
      icon: "♻️",
      flags: [
        { name: "--staged", shorthand: "-S", description: "Restore staged files" },
        { name: "--worktree", shorthand: "-W", description: "Restore working tree" },
        { name: "--source", shorthand: "-s", description: "Restore from source", takesValue: true },
      ],
    },
    {
      name: "remote",
      description: "Manage remote repositories",
      icon: "🌐",
      subcommands: [
        { name: "add", description: "Add remote", icon: "➕" },
        { name: "remove", description: "Remove remote", icon: "➖" },
        { name: "rename", description: "Rename remote", icon: "✏️" },
        { name: "show", description: "Show remote info", icon: "👁️" },
        { name: "prune", description: "Remove stale refs", icon: "🧹" },
        { name: "set-url", description: "Change remote URL", icon: "🔗" },
      ],
      flags: [
        { name: "--verbose", shorthand: "-v", description: "Show URLs" },
      ],
    },
    {
      name: "tag",
      description: "Create, list, or delete tags",
      icon: "🏷️",
      flags: [
        { name: "--annotate", shorthand: "-a", description: "Create annotated tag" },
        { name: "--message", shorthand: "-m", description: "Tag message", takesValue: true },
        { name: "--delete", shorthand: "-d", description: "Delete tag" },
        { name: "--list", shorthand: "-l", description: "List tags" },
      ],
    },
    {
      name: "cherry-pick",
      description: "Apply commits from other branches",
      icon: "🍒",
      flags: [
        { name: "--no-commit", shorthand: "-n", description: "Don't commit" },
        { name: "--abort", description: "Abort cherry-pick" },
        { name: "--continue", description: "Continue cherry-pick" },
      ],
    },
    {
      name: "bisect",
      description: "Binary search for bugs",
      icon: "🔍",
      subcommands: [
        { name: "start", description: "Start bisect", icon: "▶️" },
        { name: "good", description: "Mark commit as good", icon: "✅" },
        { name: "bad", description: "Mark commit as bad", icon: "❌" },
        { name: "reset", description: "End bisect", icon: "⏹️" },
        { name: "skip", description: "Skip commit", icon: "⏭️" },
      ],
    },
    {
      name: "worktree",
      description: "Manage working trees",
      icon: "🌲",
      subcommands: [
        { name: "add", description: "Add working tree", icon: "➕" },
        { name: "list", description: "List working trees", icon: "📋" },
        { name: "remove", description: "Remove working tree", icon: "➖" },
        { name: "prune", description: "Prune stale entries", icon: "🧹" },
      ],
    },
    {
      name: "clean",
      description: "Remove untracked files",
      icon: "🧹",
      flags: [
        { name: "--force", shorthand: "-f", description: "Force clean" },
        { name: "--dry-run", shorthand: "-n", description: "Show what would be removed" },
        { name: "-d", description: "Remove directories too" },
        { name: "-x", description: "Remove ignored files too" },
      ],
    },
    {
      name: "show",
      description: "Show commit details",
      icon: "👁️",
      flags: [
        { name: "--stat", description: "Show diffstat" },
        { name: "--name-only", description: "Show only file names" },
      ],
    },
    {
      name: "blame",
      description: "Show line-by-line authorship",
      icon: "👤",
      flags: [
        { name: "-L", description: "Line range", takesValue: true },
        { name: "-w", description: "Ignore whitespace" },
      ],
    },
    {
      name: "reflog",
      description: "Show reference logs",
      icon: "📔",
    },
    {
      name: "config",
      description: "Get and set options",
      icon: "⚙️",
      flags: [
        { name: "--global", description: "Global config" },
        { name: "--local", description: "Local config" },
        { name: "--list", shorthand: "-l", description: "List all" },
        { name: "--edit", shorthand: "-e", description: "Edit config" },
      ],
    },
  ],
  flags: [
    { name: "--version", description: "Show version" },
    { name: "--help", description: "Show help" },
    { name: "-C", description: "Run as if started in path", takesValue: true },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// DOCKER
// ═══════════════════════════════════════════════════════════════════════════
export const dockerSpec: CommandSpec = {
  name: "docker",
  description: "Container platform",
  icon: "🐳",
  subcommands: [
    {
      name: "run",
      description: "Create and run container",
      icon: "▶️",
      flags: [
        { name: "--detach", shorthand: "-d", description: "Run in background" },
        { name: "--interactive", shorthand: "-i", description: "Keep STDIN open" },
        { name: "--tty", shorthand: "-t", description: "Allocate pseudo-TTY" },
        { name: "--rm", description: "Remove container on exit" },
        { name: "--name", description: "Container name", takesValue: true },
        { name: "--publish", shorthand: "-p", description: "Publish port", takesValue: true },
        { name: "--volume", shorthand: "-v", description: "Bind mount volume", takesValue: true },
        { name: "--env", shorthand: "-e", description: "Environment variable", takesValue: true },
        { name: "--network", description: "Connect to network", takesValue: true },
        { name: "--restart", description: "Restart policy", takesValue: true, values: ["no", "always", "unless-stopped", "on-failure"] },
        { name: "--memory", shorthand: "-m", description: "Memory limit", takesValue: true },
        { name: "--cpus", description: "CPU limit", takesValue: true },
        { name: "--workdir", shorthand: "-w", description: "Working directory", takesValue: true },
        { name: "--user", shorthand: "-u", description: "User", takesValue: true },
        { name: "--entrypoint", description: "Override entrypoint", takesValue: true },
      ],
    },
    {
      name: "build",
      description: "Build image from Dockerfile",
      icon: "🔨",
      flags: [
        { name: "--tag", shorthand: "-t", description: "Image tag", takesValue: true },
        { name: "--file", shorthand: "-f", description: "Dockerfile path", takesValue: true },
        { name: "--no-cache", description: "Don't use cache" },
        { name: "--pull", description: "Always pull base image" },
        { name: "--build-arg", description: "Build argument", takesValue: true },
        { name: "--target", description: "Build target stage", takesValue: true },
        { name: "--platform", description: "Target platform", takesValue: true },
      ],
    },
    {
      name: "ps",
      description: "List containers",
      icon: "📋",
      flags: [
        { name: "--all", shorthand: "-a", description: "Show all containers" },
        { name: "--quiet", shorthand: "-q", description: "Only show IDs" },
        { name: "--filter", shorthand: "-f", description: "Filter output", takesValue: true },
        { name: "--format", description: "Format output", takesValue: true },
      ],
    },
    {
      name: "images",
      description: "List images",
      icon: "🖼️",
      flags: [
        { name: "--all", shorthand: "-a", description: "Show all images" },
        { name: "--quiet", shorthand: "-q", description: "Only show IDs" },
        { name: "--filter", shorthand: "-f", description: "Filter output", takesValue: true },
      ],
    },
    {
      name: "pull",
      description: "Download image",
      icon: "⬇️",
      flags: [
        { name: "--all-tags", shorthand: "-a", description: "Download all tags" },
        { name: "--platform", description: "Target platform", takesValue: true },
      ],
    },
    {
      name: "push",
      description: "Upload image",
      icon: "⬆️",
      flags: [
        { name: "--all-tags", shorthand: "-a", description: "Push all tags" },
      ],
    },
    {
      name: "exec",
      description: "Execute command in container",
      icon: "⚡",
      flags: [
        { name: "--interactive", shorthand: "-i", description: "Keep STDIN open" },
        { name: "--tty", shorthand: "-t", description: "Allocate pseudo-TTY" },
        { name: "--detach", shorthand: "-d", description: "Run in background" },
        { name: "--env", shorthand: "-e", description: "Environment variable", takesValue: true },
        { name: "--workdir", shorthand: "-w", description: "Working directory", takesValue: true },
        { name: "--user", shorthand: "-u", description: "User", takesValue: true },
      ],
    },
    {
      name: "logs",
      description: "View container logs",
      icon: "📜",
      flags: [
        { name: "--follow", shorthand: "-f", description: "Follow log output" },
        { name: "--tail", shorthand: "-n", description: "Number of lines", takesValue: true },
        { name: "--timestamps", shorthand: "-t", description: "Show timestamps" },
        { name: "--since", description: "Show since timestamp", takesValue: true },
      ],
    },
    {
      name: "stop",
      description: "Stop containers",
      icon: "⏹️",
      flags: [
        { name: "--time", shorthand: "-t", description: "Seconds to wait", takesValue: true },
      ],
    },
    {
      name: "start",
      description: "Start containers",
      icon: "▶️",
      flags: [
        { name: "--attach", shorthand: "-a", description: "Attach STDOUT/STDERR" },
        { name: "--interactive", shorthand: "-i", description: "Attach STDIN" },
      ],
    },
    {
      name: "restart",
      description: "Restart containers",
      icon: "🔄",
      flags: [
        { name: "--time", shorthand: "-t", description: "Seconds to wait", takesValue: true },
      ],
    },
    {
      name: "rm",
      description: "Remove containers",
      icon: "🗑️",
      flags: [
        { name: "--force", shorthand: "-f", description: "Force removal" },
        { name: "--volumes", shorthand: "-v", description: "Remove volumes" },
      ],
    },
    {
      name: "rmi",
      description: "Remove images",
      icon: "🗑️",
      flags: [
        { name: "--force", shorthand: "-f", description: "Force removal" },
      ],
    },
    {
      name: "network",
      description: "Manage networks",
      icon: "🌐",
      subcommands: [
        { name: "ls", description: "List networks", icon: "📋" },
        { name: "create", description: "Create network", icon: "➕" },
        { name: "rm", description: "Remove network", icon: "➖" },
        { name: "inspect", description: "Inspect network", icon: "🔍" },
        { name: "connect", description: "Connect container", icon: "🔗" },
        { name: "disconnect", description: "Disconnect container", icon: "⛓️" },
        { name: "prune", description: "Remove unused networks", icon: "🧹" },
      ],
    },
    {
      name: "volume",
      description: "Manage volumes",
      icon: "💾",
      subcommands: [
        { name: "ls", description: "List volumes", icon: "📋" },
        { name: "create", description: "Create volume", icon: "➕" },
        { name: "rm", description: "Remove volume", icon: "➖" },
        { name: "inspect", description: "Inspect volume", icon: "🔍" },
        { name: "prune", description: "Remove unused volumes", icon: "🧹" },
      ],
    },
    {
      name: "compose",
      description: "Docker Compose commands",
      icon: "📦",
      subcommands: [
        { name: "up", description: "Create and start services", icon: "▶️" },
        { name: "down", description: "Stop and remove services", icon: "⏹️" },
        { name: "build", description: "Build services", icon: "🔨" },
        { name: "logs", description: "View service logs", icon: "📜" },
        { name: "ps", description: "List containers", icon: "📋" },
        { name: "exec", description: "Execute in service", icon: "⚡" },
        { name: "restart", description: "Restart services", icon: "🔄" },
        { name: "pull", description: "Pull service images", icon: "⬇️" },
        { name: "config", description: "Validate config", icon: "✅" },
      ],
    },
    {
      name: "system",
      description: "Manage Docker",
      icon: "⚙️",
      subcommands: [
        { name: "df", description: "Show disk usage", icon: "💾" },
        { name: "prune", description: "Remove unused data", icon: "🧹" },
        { name: "info", description: "System information", icon: "ℹ️" },
        { name: "events", description: "Real-time events", icon: "📡" },
      ],
    },
    {
      name: "inspect",
      description: "Inspect container/image",
      icon: "🔍",
      flags: [
        { name: "--format", shorthand: "-f", description: "Format output", takesValue: true },
      ],
    },
    {
      name: "cp",
      description: "Copy files to/from container",
      icon: "📁",
    },
    {
      name: "tag",
      description: "Tag an image",
      icon: "🏷️",
    },
    {
      name: "login",
      description: "Log in to registry",
      icon: "🔐",
      flags: [
        { name: "--username", shorthand: "-u", description: "Username", takesValue: true },
        { name: "--password", shorthand: "-p", description: "Password", takesValue: true },
      ],
    },
    {
      name: "logout",
      description: "Log out from registry",
      icon: "🚪",
    },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// NPM
// ═══════════════════════════════════════════════════════════════════════════
export const npmSpec: CommandSpec = {
  name: "npm",
  description: "Node package manager",
  icon: "📦",
  subcommands: [
    {
      name: "install",
      description: "Install packages",
      icon: "📥",
      flags: [
        { name: "--save-dev", shorthand: "-D", description: "Save as dev dependency" },
        { name: "--save-exact", shorthand: "-E", description: "Save exact version" },
        { name: "--global", shorthand: "-g", description: "Install globally" },
        { name: "--production", description: "Skip dev dependencies" },
        { name: "--legacy-peer-deps", description: "Ignore peer deps" },
        { name: "--force", shorthand: "-f", description: "Force reinstall" },
      ],
    },
    {
      name: "uninstall",
      description: "Remove packages",
      icon: "📤",
      flags: [
        { name: "--save-dev", shorthand: "-D", description: "Remove from devDeps" },
        { name: "--global", shorthand: "-g", description: "Remove globally" },
      ],
    },
    {
      name: "run",
      description: "Run package script",
      icon: "▶️",
      flags: [
        { name: "--silent", shorthand: "-s", description: "Suppress output" },
        { name: "--if-present", description: "Don't error if missing" },
      ],
    },
    {
      name: "test",
      description: "Run tests",
      icon: "🧪",
    },
    {
      name: "start",
      description: "Start application",
      icon: "🚀",
    },
    {
      name: "build",
      description: "Build project",
      icon: "🔨",
    },
    {
      name: "init",
      description: "Create package.json",
      icon: "✨",
      flags: [
        { name: "--yes", shorthand: "-y", description: "Accept defaults" },
        { name: "--scope", description: "Package scope", takesValue: true },
      ],
    },
    {
      name: "publish",
      description: "Publish package",
      icon: "🚀",
      flags: [
        { name: "--access", description: "Access level", takesValue: true, values: ["public", "restricted"] },
        { name: "--tag", description: "Publish tag", takesValue: true },
        { name: "--dry-run", description: "Don't actually publish" },
      ],
    },
    {
      name: "version",
      description: "Bump version",
      icon: "🏷️",
      subcommands: [
        { name: "major", description: "Bump major version", icon: "⬆️" },
        { name: "minor", description: "Bump minor version", icon: "↗️" },
        { name: "patch", description: "Bump patch version", icon: "➡️" },
      ],
    },
    {
      name: "update",
      description: "Update packages",
      icon: "🔄",
      flags: [
        { name: "--global", shorthand: "-g", description: "Update globally" },
      ],
    },
    {
      name: "outdated",
      description: "Check for outdated packages",
      icon: "📊",
      flags: [
        { name: "--global", shorthand: "-g", description: "Check global packages" },
        { name: "--long", shorthand: "-l", description: "Extended info" },
      ],
    },
    {
      name: "ls",
      description: "List installed packages",
      icon: "📋",
      flags: [
        { name: "--all", shorthand: "-a", description: "Show all packages" },
        { name: "--global", shorthand: "-g", description: "List global packages" },
        { name: "--depth", description: "Dependency depth", takesValue: true },
      ],
    },
    {
      name: "search",
      description: "Search npm registry",
      icon: "🔍",
    },
    {
      name: "info",
      description: "View package info",
      icon: "ℹ️",
    },
    {
      name: "link",
      description: "Link package locally",
      icon: "🔗",
    },
    {
      name: "unlink",
      description: "Unlink package",
      icon: "⛓️",
    },
    {
      name: "cache",
      description: "Manage npm cache",
      icon: "💾",
      subcommands: [
        { name: "clean", description: "Clean cache", icon: "🧹" },
        { name: "verify", description: "Verify cache", icon: "✅" },
        { name: "ls", description: "List cache", icon: "📋" },
      ],
    },
    {
      name: "config",
      description: "Manage npm config",
      icon: "⚙️",
      subcommands: [
        { name: "set", description: "Set config value", icon: "✏️" },
        { name: "get", description: "Get config value", icon: "👁️" },
        { name: "list", description: "List all config", icon: "📋" },
        { name: "delete", description: "Delete config value", icon: "🗑️" },
        { name: "edit", description: "Edit config file", icon: "📝" },
      ],
    },
    {
      name: "audit",
      description: "Security audit",
      icon: "🔒",
      flags: [
        { name: "--fix", description: "Fix vulnerabilities" },
        { name: "--json", description: "JSON output" },
      ],
    },
    {
      name: "pack",
      description: "Create tarball",
      icon: "📦",
    },
    {
      name: "prune",
      description: "Remove extraneous packages",
      icon: "🧹",
      flags: [
        { name: "--production", description: "Remove devDeps" },
      ],
    },
    {
      name: "ci",
      description: "Clean install",
      icon: "🔄",
    },
    {
      name: "exec",
      description: "Run command from package",
      icon: "⚡",
    },
    {
      name: "pkg",
      description: "Manage package.json",
      icon: "📄",
      subcommands: [
        { name: "get", description: "Get field value", icon: "👁️" },
        { name: "set", description: "Set field value", icon: "✏️" },
        { name: "delete", description: "Delete field", icon: "🗑️" },
      ],
    },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// PNPM
// ═══════════════════════════════════════════════════════════════════════════
export const pnpmSpec: CommandSpec = {
  name: "pnpm",
  description: "Fast, disk space efficient package manager",
  icon: "📦",
  subcommands: [
    { name: "install", description: "Install dependencies", icon: "📥", flags: [
      { name: "--dev", shorthand: "-D", description: "Save as dev dependency" },
      { name: "--save-exact", shorthand: "-E", description: "Save exact version" },
      { name: "--global", shorthand: "-g", description: "Install globally" },
      { name: "--frozen-lockfile", description: "Don't update lockfile" },
      { name: "--prefer-offline", description: "Prefer cached packages" },
    ]},
    { name: "add", description: "Add package", icon: "➕", flags: [
      { name: "--save-dev", shorthand: "-D", description: "Save as dev dependency" },
      { name: "--save-exact", shorthand: "-E", description: "Save exact version" },
      { name: "--global", shorthand: "-g", description: "Install globally" },
      { name: "--save-peer", description: "Save as peer dependency" },
    ]},
    { name: "remove", description: "Remove package", icon: "➖" },
    { name: "update", description: "Update packages", icon: "🔄", flags: [
      { name: "--latest", shorthand: "-L", description: "Update to latest" },
      { name: "--interactive", shorthand: "-i", description: "Interactive update" },
    ]},
    { name: "run", description: "Run script", icon: "▶️" },
    { name: "test", description: "Run tests", icon: "🧪" },
    { name: "build", description: "Build project", icon: "🔨" },
    { name: "start", description: "Start application", icon: "🚀" },
    { name: "dev", description: "Start dev server", icon: "💻" },
    { name: "exec", description: "Execute command", icon: "⚡" },
    { name: "dlx", description: "Run package without installing", icon: "🏃" },
    { name: "create", description: "Create project from template", icon: "✨" },
    { name: "init", description: "Create package.json", icon: "📄" },
    { name: "publish", description: "Publish package", icon: "🚀" },
    { name: "pack", description: "Create tarball", icon: "📦" },
    { name: "link", description: "Link package", icon: "🔗" },
    { name: "unlink", description: "Unlink package", icon: "⛓️" },
    { name: "import", description: "Import from package-lock.json", icon: "📥" },
    { name: "prune", description: "Remove extraneous packages", icon: "🧹" },
    { name: "rebuild", description: "Rebuild packages", icon: "🔧" },
    { name: "fetch", description: "Fetch packages to store", icon: "📡" },
    { name: "audit", description: "Security audit", icon: "🔒" },
    { name: "licenses", description: "Check licenses", icon: "📜" },
    { name: "outdated", description: "Check outdated packages", icon: "📊" },
    { name: "why", description: "Show why package is installed", icon: "❓" },
    { name: "list", description: "List packages", icon: "📋" },
    { name: "store", description: "Manage pnpm store", icon: "💾", subcommands: [
      { name: "status", description: "Check store status", icon: "📊" },
      { name: "prune", description: "Remove unreferenced packages", icon: "🧹" },
      { name: "add", description: "Add package to store", icon: "➕" },
      { name: "path", description: "Show store path", icon: "📁" },
    ]},
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// YARN
// ═══════════════════════════════════════════════════════════════════════════
export const yarnSpec: CommandSpec = {
  name: "yarn",
  description: "Fast, reliable package manager",
  icon: "🧶",
  subcommands: [
    { name: "install", description: "Install dependencies", icon: "📥" },
    { name: "add", description: "Add package", icon: "➕", flags: [
      { name: "--dev", shorthand: "-D", description: "Dev dependency" },
      { name: "--peer", shorthand: "-P", description: "Peer dependency" },
      { name: "--exact", shorthand: "-E", description: "Exact version" },
    ]},
    { name: "remove", description: "Remove package", icon: "➖" },
    { name: "upgrade", description: "Upgrade package", icon: "⬆️" },
    { name: "upgrade-interactive", description: "Interactive upgrade", icon: "🔄" },
    { name: "run", description: "Run script", icon: "▶️" },
    { name: "test", description: "Run tests", icon: "🧪" },
    { name: "build", description: "Build project", icon: "🔨" },
    { name: "start", description: "Start application", icon: "🚀" },
    { name: "dev", description: "Start dev server", icon: "💻" },
    { name: "init", description: "Create package.json", icon: "✨" },
    { name: "publish", description: "Publish package", icon: "🚀" },
    { name: "pack", description: "Create tarball", icon: "📦" },
    { name: "link", description: "Link package", icon: "🔗" },
    { name: "unlink", description: "Unlink package", icon: "⛓️" },
    { name: "cache", description: "Manage cache", icon: "💾", subcommands: [
      { name: "clean", description: "Clean cache", icon: "🧹" },
      { name: "dir", description: "Show cache directory", icon: "📁" },
      { name: "list", description: "List cached packages", icon: "📋" },
    ]},
    { name: "config", description: "Manage config", icon: "⚙️", subcommands: [
      { name: "set", description: "Set config value", icon: "✏️" },
      { name: "get", description: "Get config value", icon: "👁️" },
      { name: "list", description: "List all config", icon: "📋" },
      { name: "delete", description: "Delete config value", icon: "🗑️" },
    ]},
    { name: "why", description: "Why is package installed", icon: "❓" },
    { name: "info", description: "Package info", icon: "ℹ️" },
    { name: "list", description: "List packages", icon: "📋" },
    { name: "outdated", description: "Check outdated", icon: "📊" },
    { name: "audit", description: "Security audit", icon: "🔒" },
    { name: "global", description: "Global packages", icon: "🌐", subcommands: [
      { name: "add", description: "Add global package", icon: "➕" },
      { name: "remove", description: "Remove global package", icon: "➖" },
      { name: "list", description: "List global packages", icon: "📋" },
      { name: "upgrade", description: "Upgrade global packages", icon: "⬆️" },
    ]},
    { name: "workspaces", description: "Manage workspaces", icon: "📂", subcommands: [
      { name: "info", description: "Workspace info", icon: "ℹ️" },
      { name: "run", description: "Run in workspaces", icon: "▶️" },
    ]},
    { name: "dlx", description: "Run package without installing", icon: "🏃" },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// KUBECTL
// ═══════════════════════════════════════════════════════════════════════════
export const kubectlSpec: CommandSpec = {
  name: "kubectl",
  description: "Kubernetes CLI",
  icon: "☸️",
  subcommands: [
    { name: "get", description: "Display resources", icon: "📋", subcommands: [
      { name: "pods", description: "List pods", icon: "🫛" },
      { name: "services", description: "List services", icon: "🌐" },
      { name: "deployments", description: "List deployments", icon: "🚀" },
      { name: "nodes", description: "List nodes", icon: "🖥️" },
      { name: "namespaces", description: "List namespaces", icon: "📁" },
      { name: "configmaps", description: "List configmaps", icon: "⚙️" },
      { name: "secrets", description: "List secrets", icon: "🔐" },
      { name: "ingress", description: "List ingresses", icon: "🚪" },
      { name: "pvc", description: "List persistent volume claims", icon: "💾" },
      { name: "events", description: "List events", icon: "📰" },
      { name: "all", description: "List all resources", icon: "📦" },
    ], flags: [
      { name: "--namespace", shorthand: "-n", description: "Namespace", takesValue: true },
      { name: "--all-namespaces", shorthand: "-A", description: "All namespaces" },
      { name: "--output", shorthand: "-o", description: "Output format", takesValue: true, values: ["json", "yaml", "wide", "name"] },
      { name: "--selector", shorthand: "-l", description: "Label selector", takesValue: true },
      { name: "--watch", shorthand: "-w", description: "Watch for changes" },
    ]},
    { name: "describe", description: "Show resource details", icon: "🔍" },
    { name: "create", description: "Create resource", icon: "➕", flags: [
      { name: "--filename", shorthand: "-f", description: "Filename", takesValue: true },
    ]},
    { name: "apply", description: "Apply configuration", icon: "✅", flags: [
      { name: "--filename", shorthand: "-f", description: "Filename", takesValue: true },
      { name: "--recursive", shorthand: "-R", description: "Process recursively" },
      { name: "--dry-run", description: "Dry run", takesValue: true, values: ["none", "client", "server"] },
    ]},
    { name: "delete", description: "Delete resources", icon: "🗑️", flags: [
      { name: "--filename", shorthand: "-f", description: "Filename", takesValue: true },
      { name: "--force", description: "Force delete" },
      { name: "--grace-period", description: "Grace period", takesValue: true },
    ]},
    { name: "edit", description: "Edit resource", icon: "✏️" },
    { name: "exec", description: "Execute in container", icon: "⚡", flags: [
      { name: "--stdin", shorthand: "-i", description: "Pass stdin" },
      { name: "--tty", shorthand: "-t", description: "Allocate TTY" },
      { name: "--container", shorthand: "-c", description: "Container name", takesValue: true },
    ]},
    { name: "logs", description: "View pod logs", icon: "📜", flags: [
      { name: "--follow", shorthand: "-f", description: "Follow logs" },
      { name: "--tail", description: "Lines to show", takesValue: true },
      { name: "--container", shorthand: "-c", description: "Container name", takesValue: true },
      { name: "--previous", shorthand: "-p", description: "Previous container" },
      { name: "--since", description: "Show since duration", takesValue: true },
      { name: "--timestamps", description: "Show timestamps" },
    ]},
    { name: "port-forward", description: "Forward ports", icon: "🔀" },
    { name: "proxy", description: "Run API proxy", icon: "🌐" },
    { name: "cp", description: "Copy files", icon: "📁" },
    { name: "attach", description: "Attach to container", icon: "🔗" },
    { name: "scale", description: "Scale deployment", icon: "📊", flags: [
      { name: "--replicas", description: "Number of replicas", takesValue: true },
    ]},
    { name: "rollout", description: "Manage rollouts", icon: "🔄", subcommands: [
      { name: "status", description: "Show rollout status", icon: "📊" },
      { name: "history", description: "View rollout history", icon: "📜" },
      { name: "undo", description: "Undo rollout", icon: "⏪" },
      { name: "restart", description: "Restart rollout", icon: "🔄" },
      { name: "pause", description: "Pause rollout", icon: "⏸️" },
      { name: "resume", description: "Resume rollout", icon: "▶️" },
    ]},
    { name: "set", description: "Set resource values", icon: "✏️", subcommands: [
      { name: "image", description: "Update image", icon: "🖼️" },
      { name: "env", description: "Update environment", icon: "🌍" },
      { name: "resources", description: "Update resources", icon: "💾" },
    ]},
    { name: "config", description: "Manage kubeconfig", icon: "⚙️", subcommands: [
      { name: "view", description: "View config", icon: "👁️" },
      { name: "use-context", description: "Switch context", icon: "🔀" },
      { name: "current-context", description: "Show current context", icon: "📍" },
      { name: "get-contexts", description: "List contexts", icon: "📋" },
      { name: "set-context", description: "Set context", icon: "✏️" },
      { name: "set-cluster", description: "Set cluster", icon: "☸️" },
      { name: "set-credentials", description: "Set credentials", icon: "🔐" },
    ]},
    { name: "top", description: "Resource usage", icon: "📈", subcommands: [
      { name: "nodes", description: "Node metrics", icon: "🖥️" },
      { name: "pods", description: "Pod metrics", icon: "🫛" },
    ]},
    { name: "label", description: "Update labels", icon: "🏷️" },
    { name: "annotate", description: "Update annotations", icon: "📝" },
    { name: "taint", description: "Update taints", icon: "🚫" },
    { name: "cordon", description: "Mark node unschedulable", icon: "🚧" },
    { name: "uncordon", description: "Mark node schedulable", icon: "✅" },
    { name: "drain", description: "Drain node", icon: "💧" },
    { name: "cluster-info", description: "Cluster info", icon: "ℹ️" },
    { name: "api-resources", description: "List API resources", icon: "📚" },
    { name: "api-versions", description: "List API versions", icon: "📊" },
    { name: "version", description: "Show version", icon: "🏷️" },
  ],
  flags: [
    { name: "--namespace", shorthand: "-n", description: "Namespace", takesValue: true },
    { name: "--context", description: "Context", takesValue: true },
    { name: "--kubeconfig", description: "Kubeconfig file", takesValue: true },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// BREW (Homebrew)
// ═══════════════════════════════════════════════════════════════════════════
export const brewSpec: CommandSpec = {
  name: "brew",
  description: "Homebrew package manager",
  icon: "🍺",
  subcommands: [
    { name: "install", description: "Install package", icon: "📥", flags: [
      { name: "--cask", description: "Install cask (GUI app)" },
      { name: "--force", shorthand: "-f", description: "Force install" },
      { name: "--verbose", shorthand: "-v", description: "Verbose output" },
      { name: "--quiet", shorthand: "-q", description: "Quiet mode" },
    ]},
    { name: "uninstall", description: "Uninstall package", icon: "📤", flags: [
      { name: "--force", description: "Force uninstall" },
      { name: "--zap", description: "Remove all files" },
    ]},
    { name: "upgrade", description: "Upgrade packages", icon: "⬆️", flags: [
      { name: "--cask", description: "Upgrade casks" },
      { name: "--greedy", description: "Upgrade auto-updating casks" },
    ]},
    { name: "update", description: "Update Homebrew", icon: "🔄" },
    { name: "search", description: "Search packages", icon: "🔍", flags: [
      { name: "--cask", description: "Search casks" },
      { name: "--desc", description: "Search descriptions" },
    ]},
    { name: "info", description: "Package info", icon: "ℹ️", flags: [
      { name: "--json", description: "JSON output" },
      { name: "--cask", description: "Cask info" },
    ]},
    { name: "list", description: "List installed", icon: "📋", flags: [
      { name: "--cask", description: "List casks" },
      { name: "--versions", description: "Show versions" },
    ]},
    { name: "outdated", description: "Check outdated", icon: "📊", flags: [
      { name: "--cask", description: "Check casks" },
      { name: "--greedy", description: "Include auto-updating" },
    ]},
    { name: "deps", description: "Show dependencies", icon: "🌲", flags: [
      { name: "--tree", description: "Tree view" },
      { name: "--installed", description: "Only installed" },
    ]},
    { name: "uses", description: "Show dependents", icon: "🔗" },
    { name: "cleanup", description: "Remove old versions", icon: "🧹", flags: [
      { name: "--prune", description: "Prune old files", takesValue: true },
      { name: "-s", description: "Scrub cache" },
    ]},
    { name: "doctor", description: "Check for problems", icon: "🩺" },
    { name: "config", description: "Show config", icon: "⚙️" },
    { name: "tap", description: "Add tap", icon: "🚰" },
    { name: "untap", description: "Remove tap", icon: "🚫" },
    { name: "pin", description: "Pin package version", icon: "📌" },
    { name: "unpin", description: "Unpin package", icon: "📍" },
    { name: "link", description: "Link package", icon: "🔗" },
    { name: "unlink", description: "Unlink package", icon: "⛓️" },
    { name: "services", description: "Manage services", icon: "⚡", subcommands: [
      { name: "list", description: "List services", icon: "📋" },
      { name: "start", description: "Start service", icon: "▶️" },
      { name: "stop", description: "Stop service", icon: "⏹️" },
      { name: "restart", description: "Restart service", icon: "🔄" },
      { name: "run", description: "Run service once", icon: "🏃" },
    ]},
    { name: "cask", description: "Cask commands", icon: "📦", subcommands: [
      { name: "install", description: "Install cask", icon: "📥" },
      { name: "uninstall", description: "Uninstall cask", icon: "📤" },
      { name: "reinstall", description: "Reinstall cask", icon: "🔄" },
      { name: "upgrade", description: "Upgrade cask", icon: "⬆️" },
      { name: "list", description: "List casks", icon: "📋" },
      { name: "info", description: "Cask info", icon: "ℹ️" },
      { name: "zap", description: "Zap cask", icon: "⚡" },
    ]},
    { name: "bundle", description: "Bundle commands", icon: "📦", subcommands: [
      { name: "dump", description: "Create Brewfile", icon: "📄" },
      { name: "install", description: "Install from Brewfile", icon: "📥" },
      { name: "cleanup", description: "Uninstall unlisted", icon: "🧹" },
      { name: "check", description: "Check Brewfile", icon: "✅" },
      { name: "list", description: "List Brewfile entries", icon: "📋" },
    ]},
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// CARGO (Rust)
// ═══════════════════════════════════════════════════════════════════════════
export const cargoSpec: CommandSpec = {
  name: "cargo",
  description: "Rust package manager",
  icon: "🦀",
  subcommands: [
    { name: "new", description: "Create new package", icon: "✨", flags: [
      { name: "--lib", description: "Create library" },
      { name: "--bin", description: "Create binary" },
      { name: "--name", description: "Package name", takesValue: true },
    ]},
    { name: "init", description: "Initialize in existing directory", icon: "📄" },
    { name: "build", description: "Compile package", icon: "🔨", flags: [
      { name: "--release", shorthand: "-r", description: "Release build" },
      { name: "--target", description: "Target triple", takesValue: true },
      { name: "--features", description: "Enable features", takesValue: true },
      { name: "--all-features", description: "Enable all features" },
    ]},
    { name: "run", description: "Run binary", icon: "▶️", flags: [
      { name: "--release", shorthand: "-r", description: "Release mode" },
      { name: "--bin", description: "Binary to run", takesValue: true },
      { name: "--example", description: "Run example", takesValue: true },
    ]},
    { name: "test", description: "Run tests", icon: "🧪", flags: [
      { name: "--release", description: "Test in release mode" },
      { name: "--doc", description: "Test documentation" },
      { name: "--no-run", description: "Compile only" },
    ]},
    { name: "bench", description: "Run benchmarks", icon: "📊" },
    { name: "check", description: "Check for errors", icon: "✅", flags: [
      { name: "--all-targets", description: "Check all targets" },
    ]},
    { name: "clippy", description: "Run linter", icon: "📎", flags: [
      { name: "--fix", description: "Auto-fix warnings" },
    ]},
    { name: "fmt", description: "Format code", icon: "🎨", flags: [
      { name: "--check", description: "Check formatting" },
    ]},
    { name: "doc", description: "Build documentation", icon: "📚", flags: [
      { name: "--open", description: "Open in browser" },
      { name: "--no-deps", description: "Skip dependencies" },
    ]},
    { name: "add", description: "Add dependency", icon: "➕", flags: [
      { name: "--dev", shorthand: "-D", description: "Dev dependency" },
      { name: "--build", shorthand: "-B", description: "Build dependency" },
      { name: "--features", shorthand: "-F", description: "Enable features", takesValue: true },
      { name: "--optional", description: "Optional dependency" },
    ]},
    { name: "remove", description: "Remove dependency", icon: "➖" },
    { name: "update", description: "Update dependencies", icon: "🔄" },
    { name: "search", description: "Search crates.io", icon: "🔍" },
    { name: "publish", description: "Publish to crates.io", icon: "🚀", flags: [
      { name: "--dry-run", description: "Don't actually publish" },
    ]},
    { name: "install", description: "Install binary", icon: "📥", flags: [
      { name: "--path", description: "Install from path", takesValue: true },
      { name: "--git", description: "Install from git", takesValue: true },
      { name: "--force", shorthand: "-f", description: "Force reinstall" },
    ]},
    { name: "uninstall", description: "Uninstall binary", icon: "📤" },
    { name: "clean", description: "Clean build artifacts", icon: "🧹" },
    { name: "tree", description: "Show dependency tree", icon: "🌲", flags: [
      { name: "--duplicates", shorthand: "-d", description: "Show duplicates" },
      { name: "--invert", shorthand: "-i", description: "Invert tree" },
    ]},
    { name: "audit", description: "Audit for vulnerabilities", icon: "🔒" },
    { name: "vendor", description: "Vendor dependencies", icon: "📦" },
    { name: "generate-lockfile", description: "Generate Cargo.lock", icon: "🔐" },
    { name: "login", description: "Save API token", icon: "🔑" },
    { name: "owner", description: "Manage crate owners", icon: "👤" },
    { name: "yank", description: "Yank version from index", icon: "⛔" },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// AWS CLI
// ═══════════════════════════════════════════════════════════════════════════
export const awsSpec: CommandSpec = {
  name: "aws",
  description: "Amazon Web Services CLI",
  icon: "☁️",
  subcommands: [
    { name: "s3", description: "S3 storage", icon: "🪣", subcommands: [
      { name: "ls", description: "List buckets/objects", icon: "📋" },
      { name: "cp", description: "Copy files", icon: "📁" },
      { name: "mv", description: "Move files", icon: "📦" },
      { name: "rm", description: "Delete files", icon: "🗑️" },
      { name: "sync", description: "Sync directories", icon: "🔄" },
      { name: "mb", description: "Create bucket", icon: "➕" },
      { name: "rb", description: "Delete bucket", icon: "➖" },
      { name: "presign", description: "Generate presigned URL", icon: "🔗" },
    ]},
    { name: "ec2", description: "Elastic Compute Cloud", icon: "🖥️", subcommands: [
      { name: "describe-instances", description: "List instances", icon: "📋" },
      { name: "start-instances", description: "Start instances", icon: "▶️" },
      { name: "stop-instances", description: "Stop instances", icon: "⏹️" },
      { name: "terminate-instances", description: "Terminate instances", icon: "🗑️" },
      { name: "run-instances", description: "Launch instances", icon: "🚀" },
      { name: "describe-security-groups", description: "List security groups", icon: "🔒" },
      { name: "describe-vpcs", description: "List VPCs", icon: "🌐" },
    ]},
    { name: "lambda", description: "Lambda functions", icon: "λ", subcommands: [
      { name: "list-functions", description: "List functions", icon: "📋" },
      { name: "invoke", description: "Invoke function", icon: "▶️" },
      { name: "create-function", description: "Create function", icon: "➕" },
      { name: "update-function-code", description: "Update code", icon: "📝" },
      { name: "delete-function", description: "Delete function", icon: "🗑️" },
      { name: "get-function", description: "Get function details", icon: "🔍" },
    ]},
    { name: "iam", description: "Identity & Access Management", icon: "👤", subcommands: [
      { name: "list-users", description: "List users", icon: "📋" },
      { name: "create-user", description: "Create user", icon: "➕" },
      { name: "delete-user", description: "Delete user", icon: "➖" },
      { name: "list-roles", description: "List roles", icon: "📋" },
      { name: "create-role", description: "Create role", icon: "➕" },
      { name: "attach-role-policy", description: "Attach policy", icon: "🔗" },
    ]},
    { name: "eks", description: "Elastic Kubernetes Service", icon: "☸️", subcommands: [
      { name: "list-clusters", description: "List clusters", icon: "📋" },
      { name: "describe-cluster", description: "Describe cluster", icon: "🔍" },
      { name: "update-kubeconfig", description: "Update kubeconfig", icon: "⚙️" },
      { name: "create-cluster", description: "Create cluster", icon: "➕" },
      { name: "delete-cluster", description: "Delete cluster", icon: "🗑️" },
    ]},
    { name: "rds", description: "Relational Database Service", icon: "🗄️", subcommands: [
      { name: "describe-db-instances", description: "List instances", icon: "📋" },
      { name: "create-db-instance", description: "Create instance", icon: "➕" },
      { name: "delete-db-instance", description: "Delete instance", icon: "🗑️" },
      { name: "start-db-instance", description: "Start instance", icon: "▶️" },
      { name: "stop-db-instance", description: "Stop instance", icon: "⏹️" },
    ]},
    { name: "dynamodb", description: "DynamoDB", icon: "📊", subcommands: [
      { name: "list-tables", description: "List tables", icon: "📋" },
      { name: "describe-table", description: "Describe table", icon: "🔍" },
      { name: "create-table", description: "Create table", icon: "➕" },
      { name: "delete-table", description: "Delete table", icon: "🗑️" },
      { name: "scan", description: "Scan table", icon: "🔎" },
      { name: "query", description: "Query table", icon: "❓" },
      { name: "put-item", description: "Put item", icon: "📝" },
      { name: "get-item", description: "Get item", icon: "👁️" },
    ]},
    { name: "cloudformation", description: "CloudFormation", icon: "🏗️", subcommands: [
      { name: "list-stacks", description: "List stacks", icon: "📋" },
      { name: "describe-stacks", description: "Describe stack", icon: "🔍" },
      { name: "create-stack", description: "Create stack", icon: "➕" },
      { name: "update-stack", description: "Update stack", icon: "🔄" },
      { name: "delete-stack", description: "Delete stack", icon: "🗑️" },
      { name: "deploy", description: "Deploy stack", icon: "🚀" },
    ]},
    { name: "logs", description: "CloudWatch Logs", icon: "📜", subcommands: [
      { name: "describe-log-groups", description: "List log groups", icon: "📋" },
      { name: "describe-log-streams", description: "List log streams", icon: "📋" },
      { name: "get-log-events", description: "Get log events", icon: "📰" },
      { name: "tail", description: "Tail logs", icon: "📜" },
    ]},
    { name: "ssm", description: "Systems Manager", icon: "🔧", subcommands: [
      { name: "get-parameter", description: "Get parameter", icon: "👁️" },
      { name: "put-parameter", description: "Put parameter", icon: "📝" },
      { name: "get-parameters-by-path", description: "Get parameters by path", icon: "📂" },
      { name: "start-session", description: "Start session", icon: "🔗" },
    ]},
    { name: "secretsmanager", description: "Secrets Manager", icon: "🔐", subcommands: [
      { name: "list-secrets", description: "List secrets", icon: "📋" },
      { name: "get-secret-value", description: "Get secret", icon: "👁️" },
      { name: "create-secret", description: "Create secret", icon: "➕" },
      { name: "update-secret", description: "Update secret", icon: "📝" },
      { name: "delete-secret", description: "Delete secret", icon: "🗑️" },
    ]},
    { name: "sts", description: "Security Token Service", icon: "🎫", subcommands: [
      { name: "get-caller-identity", description: "Get identity", icon: "👤" },
      { name: "assume-role", description: "Assume role", icon: "🎭" },
    ]},
    { name: "configure", description: "Configure AWS CLI", icon: "⚙️", subcommands: [
      { name: "list", description: "List config", icon: "📋" },
      { name: "get", description: "Get config value", icon: "👁️" },
      { name: "set", description: "Set config value", icon: "✏️" },
      { name: "sso", description: "Configure SSO", icon: "🔑" },
    ]},
    { name: "sso", description: "Single Sign-On", icon: "🔑", subcommands: [
      { name: "login", description: "SSO login", icon: "🔐" },
      { name: "logout", description: "SSO logout", icon: "🚪" },
    ]},
  ],
  flags: [
    { name: "--profile", description: "AWS profile", takesValue: true },
    { name: "--region", description: "AWS region", takesValue: true },
    { name: "--output", description: "Output format", takesValue: true, values: ["json", "text", "table", "yaml"] },
    { name: "--query", description: "JMESPath query", takesValue: true },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// Common Commands
// ═══════════════════════════════════════════════════════════════════════════
export const lsSpec: CommandSpec = {
  name: "ls",
  description: "List directory contents",
  icon: "📂",
  flags: [
    { name: "-l", description: "Long format with details" },
    { name: "-a", description: "Show hidden files" },
    { name: "-h", description: "Human readable sizes" },
    { name: "-R", description: "List recursively" },
    { name: "-t", description: "Sort by modification time" },
    { name: "-S", description: "Sort by size" },
    { name: "-r", description: "Reverse sort order" },
    { name: "-1", description: "One entry per line" },
    { name: "--color", description: "Colorize output", values: ["auto", "always", "never"] },
  ],
};

export const cdSpec: CommandSpec = {
  name: "cd",
  description: "Change directory",
  icon: "📁",
  args: [{ name: "directory", description: "Target directory", template: "directories" }],
};

export const cpSpec: CommandSpec = {
  name: "cp",
  description: "Copy files and directories",
  icon: "📋",
  flags: [
    { name: "-r", description: "Copy recursively" },
    { name: "-i", description: "Prompt before overwrite" },
    { name: "-f", description: "Force overwrite" },
    { name: "-v", description: "Verbose output" },
    { name: "-p", description: "Preserve attributes" },
  ],
};

export const mvSpec: CommandSpec = {
  name: "mv",
  description: "Move/rename files",
  icon: "📦",
  flags: [
    { name: "-i", description: "Prompt before overwrite" },
    { name: "-f", description: "Force overwrite" },
    { name: "-v", description: "Verbose output" },
  ],
};

export const rmSpec: CommandSpec = {
  name: "rm",
  description: "Remove files/directories",
  icon: "🗑️",
  flags: [
    { name: "-r", description: "Remove recursively" },
    { name: "-f", description: "Force removal" },
    { name: "-i", description: "Prompt before removal" },
    { name: "-v", description: "Verbose output" },
  ],
};

export const mkdirSpec: CommandSpec = {
  name: "mkdir",
  description: "Create directories",
  icon: "📁",
  flags: [
    { name: "-p", description: "Create parent directories" },
    { name: "-v", description: "Verbose output" },
    { name: "-m", description: "Set permissions", takesValue: true },
  ],
};

export const catSpec: CommandSpec = {
  name: "cat",
  description: "Display file contents",
  icon: "📄",
  flags: [
    { name: "-n", description: "Number lines" },
    { name: "-b", description: "Number non-blank lines" },
    { name: "-s", description: "Squeeze blank lines" },
    { name: "-A", description: "Show all characters" },
  ],
};

export const grepSpec: CommandSpec = {
  name: "grep",
  description: "Search text patterns",
  icon: "🔍",
  flags: [
    { name: "-i", description: "Case insensitive" },
    { name: "-r", description: "Recursive search" },
    { name: "-n", description: "Show line numbers" },
    { name: "-v", description: "Invert match" },
    { name: "-l", description: "Show only filenames" },
    { name: "-c", description: "Count matches" },
    { name: "-E", description: "Extended regex" },
    { name: "-w", description: "Match whole words" },
    { name: "-A", description: "Lines after match", takesValue: true },
    { name: "-B", description: "Lines before match", takesValue: true },
    { name: "-C", description: "Lines around match", takesValue: true },
    { name: "--color", description: "Colorize output", values: ["auto", "always", "never"] },
  ],
};

export const findSpec: CommandSpec = {
  name: "find",
  description: "Find files and directories",
  icon: "🔎",
  flags: [
    { name: "-name", description: "Match name pattern", takesValue: true },
    { name: "-iname", description: "Case-insensitive name", takesValue: true },
    { name: "-type", description: "File type", takesValue: true, values: ["f", "d", "l", "s", "b", "c"] },
    { name: "-size", description: "File size", takesValue: true },
    { name: "-mtime", description: "Modification time (days)", takesValue: true },
    { name: "-mmin", description: "Modification time (minutes)", takesValue: true },
    { name: "-user", description: "Owner user", takesValue: true },
    { name: "-group", description: "Owner group", takesValue: true },
    { name: "-perm", description: "Permissions", takesValue: true },
    { name: "-exec", description: "Execute command", takesValue: true },
    { name: "-delete", description: "Delete matches" },
    { name: "-print", description: "Print matches" },
    { name: "-maxdepth", description: "Max directory depth", takesValue: true },
    { name: "-mindepth", description: "Min directory depth", takesValue: true },
  ],
};

export const chmodSpec: CommandSpec = {
  name: "chmod",
  description: "Change file permissions",
  icon: "🔐",
  flags: [
    { name: "-R", description: "Recursive" },
    { name: "-v", description: "Verbose output" },
  ],
};

export const chownSpec: CommandSpec = {
  name: "chown",
  description: "Change file owner",
  icon: "👤",
  flags: [
    { name: "-R", description: "Recursive" },
    { name: "-v", description: "Verbose output" },
  ],
};

export const tarSpec: CommandSpec = {
  name: "tar",
  description: "Archive files",
  icon: "📦",
  flags: [
    { name: "-c", description: "Create archive" },
    { name: "-x", description: "Extract archive" },
    { name: "-t", description: "List contents" },
    { name: "-z", description: "Gzip compression" },
    { name: "-j", description: "Bzip2 compression" },
    { name: "-J", description: "XZ compression" },
    { name: "-v", description: "Verbose output" },
    { name: "-f", description: "Archive file", takesValue: true },
    { name: "-C", description: "Change directory", takesValue: true },
  ],
};

export const curlSpec: CommandSpec = {
  name: "curl",
  description: "Transfer data from URLs",
  icon: "🌐",
  flags: [
    { name: "-X", description: "HTTP method", takesValue: true, values: ["GET", "POST", "PUT", "DELETE", "PATCH"] },
    { name: "-H", description: "Header", takesValue: true },
    { name: "-d", description: "POST data", takesValue: true },
    { name: "-o", description: "Output file", takesValue: true },
    { name: "-O", description: "Save with remote name" },
    { name: "-L", description: "Follow redirects" },
    { name: "-s", description: "Silent mode" },
    { name: "-v", description: "Verbose output" },
    { name: "-i", description: "Include headers" },
    { name: "-I", description: "Headers only" },
    { name: "-u", description: "User:password", takesValue: true },
    { name: "-k", description: "Insecure (skip TLS verify)" },
    { name: "--data-raw", description: "Raw POST data", takesValue: true },
    { name: "--json", description: "JSON data", takesValue: true },
  ],
};

export const sshSpec: CommandSpec = {
  name: "ssh",
  description: "Secure shell",
  icon: "🔐",
  flags: [
    { name: "-p", description: "Port", takesValue: true },
    { name: "-i", description: "Identity file", takesValue: true },
    { name: "-L", description: "Local port forward", takesValue: true },
    { name: "-R", description: "Remote port forward", takesValue: true },
    { name: "-D", description: "Dynamic port forward", takesValue: true },
    { name: "-N", description: "No remote command" },
    { name: "-f", description: "Background" },
    { name: "-v", description: "Verbose" },
    { name: "-A", description: "Agent forwarding" },
    { name: "-t", description: "Force pseudo-terminal" },
  ],
};

export const scpSpec: CommandSpec = {
  name: "scp",
  description: "Secure copy",
  icon: "📁",
  flags: [
    { name: "-r", description: "Recursive" },
    { name: "-P", description: "Port", takesValue: true },
    { name: "-i", description: "Identity file", takesValue: true },
    { name: "-v", description: "Verbose" },
    { name: "-C", description: "Compression" },
  ],
};

export const rsyncSpec: CommandSpec = {
  name: "rsync",
  description: "Remote file sync",
  icon: "🔄",
  flags: [
    { name: "-a", description: "Archive mode" },
    { name: "-v", description: "Verbose" },
    { name: "-z", description: "Compress" },
    { name: "-P", description: "Progress + partial" },
    { name: "--delete", description: "Delete extraneous files" },
    { name: "-n", description: "Dry run" },
    { name: "-e", description: "Remote shell", takesValue: true },
    { name: "--exclude", description: "Exclude pattern", takesValue: true },
    { name: "--include", description: "Include pattern", takesValue: true },
  ],
};

export const makeSpec: CommandSpec = {
  name: "make",
  description: "Build automation",
  icon: "🔨",
  flags: [
    { name: "-j", description: "Parallel jobs", takesValue: true },
    { name: "-f", description: "Makefile", takesValue: true },
    { name: "-C", description: "Change directory", takesValue: true },
    { name: "-n", description: "Dry run" },
    { name: "-B", description: "Always build" },
    { name: "-k", description: "Keep going on errors" },
  ],
};

export const pythonSpec: CommandSpec = {
  name: "python",
  description: "Python interpreter",
  icon: "🐍",
  flags: [
    { name: "-m", description: "Run module", takesValue: true },
    { name: "-c", description: "Execute code", takesValue: true },
    { name: "-i", description: "Interactive mode" },
    { name: "-V", description: "Show version" },
    { name: "-u", description: "Unbuffered output" },
    { name: "-E", description: "Ignore environment variables" },
  ],
};

export const pipSpec: CommandSpec = {
  name: "pip",
  description: "Python package manager",
  icon: "📦",
  subcommands: [
    { name: "install", description: "Install packages", icon: "📥", flags: [
      { name: "-r", description: "Requirements file", takesValue: true },
      { name: "-e", description: "Editable install", takesValue: true },
      { name: "--upgrade", shorthand: "-U", description: "Upgrade packages" },
      { name: "--user", description: "Install to user directory" },
    ]},
    { name: "uninstall", description: "Uninstall packages", icon: "📤" },
    { name: "freeze", description: "Output installed packages", icon: "❄️" },
    { name: "list", description: "List packages", icon: "📋" },
    { name: "show", description: "Show package info", icon: "ℹ️" },
    { name: "search", description: "Search PyPI", icon: "🔍" },
    { name: "download", description: "Download packages", icon: "⬇️" },
    { name: "check", description: "Verify dependencies", icon: "✅" },
    { name: "cache", description: "Manage pip cache", icon: "💾", subcommands: [
      { name: "dir", description: "Show cache directory", icon: "📁" },
      { name: "info", description: "Show cache info", icon: "ℹ️" },
      { name: "list", description: "List cached packages", icon: "📋" },
      { name: "remove", description: "Remove cached packages", icon: "🗑️" },
      { name: "purge", description: "Remove all cache", icon: "🧹" },
    ]},
  ],
};

export const nodeSpec: CommandSpec = {
  name: "node",
  description: "Node.js runtime",
  icon: "💚",
  flags: [
    { name: "-e", description: "Evaluate code", takesValue: true },
    { name: "-p", description: "Print result", takesValue: true },
    { name: "-v", description: "Show version" },
    { name: "--inspect", description: "Enable inspector" },
    { name: "--inspect-brk", description: "Break on start" },
    { name: "-r", description: "Preload module", takesValue: true },
    { name: "--env-file", description: "Load env file", takesValue: true },
  ],
};

// ═══════════════════════════════════════════════════════════════════════════
// Export all specs
// ═══════════════════════════════════════════════════════════════════════════
export const commandSpecs: CommandSpec[] = [
  gitSpec,
  dockerSpec,
  npmSpec,
  pnpmSpec,
  yarnSpec,
  kubectlSpec,
  brewSpec,
  cargoSpec,
  awsSpec,
  lsSpec,
  cdSpec,
  cpSpec,
  mvSpec,
  rmSpec,
  mkdirSpec,
  catSpec,
  grepSpec,
  findSpec,
  chmodSpec,
  chownSpec,
  tarSpec,
  curlSpec,
  sshSpec,
  scpSpec,
  rsyncSpec,
  makeSpec,
  pythonSpec,
  pipSpec,
  nodeSpec,
];

// Create lookup map
export const specsByName = new Map<string, CommandSpec>(
  commandSpecs.map(spec => [spec.name, spec])
);
