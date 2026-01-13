/**
 * Icon System for llm-complete
 *
 * Uses Nerd Font icons when available, falls back to Unicode/emoji
 * Nerd Fonts: https://www.nerdfonts.com/
 */

// Use Nerd Fonts by default - this is 2024+, most dev terminals support them
// Set LLM_COMPLETE_EMOJI=1 to use emoji fallbacks instead
export function useNerdFonts(): boolean {
  return process.env.LLM_COMPLETE_EMOJI !== "1";
}

// ═══════════════════════════════════════════════════════════════════════════
// Icon Definitions - Nerd Font + Fallback
// ═══════════════════════════════════════════════════════════════════════════

interface IconSet {
  nerd: string;
  fallback: string;
}

const icons = {
  // ─────────────────────────────────────────────────────────────────────────
  // Version Control
  // ─────────────────────────────────────────────────────────────────────────
  git: { nerd: "", fallback: "󰊢" },
  gitBranch: { nerd: "", fallback: "🌿" },
  gitCommit: { nerd: "", fallback: "💾" },
  gitMerge: { nerd: "", fallback: "🔗" },
  gitPull: { nerd: "", fallback: "⬇️" },
  gitPush: { nerd: "", fallback: "⬆️" },
  gitStash: { nerd: "󰜦", fallback: "📦" },
  gitDiff: { nerd: "", fallback: "📝" },
  gitTag: { nerd: "", fallback: "🏷️" },

  // ─────────────────────────────────────────────────────────────────────────
  // Containers & Cloud
  // ─────────────────────────────────────────────────────────────────────────
  docker: { nerd: "", fallback: "🐳" },
  kubernetes: { nerd: "󱃾", fallback: "☸️" },
  aws: { nerd: "", fallback: "☁️" },
  cloud: { nerd: "", fallback: "☁️" },
  server: { nerd: "", fallback: "🖥️" },
  database: { nerd: "", fallback: "🗄️" },

  // ─────────────────────────────────────────────────────────────────────────
  // Package Managers
  // ─────────────────────────────────────────────────────────────────────────
  npm: { nerd: "", fallback: "📦" },
  yarn: { nerd: "", fallback: "🧶" },
  pnpm: { nerd: "󰏗", fallback: "📦" },
  homebrew: { nerd: "", fallback: "🍺" },
  cargo: { nerd: "", fallback: "🦀" },
  pip: { nerd: "", fallback: "🐍" },
  gem: { nerd: "", fallback: "💎" },

  // ─────────────────────────────────────────────────────────────────────────
  // Languages
  // ─────────────────────────────────────────────────────────────────────────
  javascript: { nerd: "", fallback: "📒" },
  typescript: { nerd: "", fallback: "📘" },
  react: { nerd: "", fallback: "⚛️" },
  python: { nerd: "", fallback: "🐍" },
  rust: { nerd: "", fallback: "🦀" },
  go: { nerd: "", fallback: "🐹" },
  ruby: { nerd: "", fallback: "💎" },
  java: { nerd: "", fallback: "☕" },
  swift: { nerd: "", fallback: "🐦" },
  kotlin: { nerd: "", fallback: "🎯" },
  php: { nerd: "", fallback: "🐘" },
  csharp: { nerd: "󰌛", fallback: "C#" },
  cpp: { nerd: "", fallback: "➕" },
  c: { nerd: "", fallback: "©️" },
  lua: { nerd: "", fallback: "🌙" },
  vim: { nerd: "", fallback: "📝" },

  // ─────────────────────────────────────────────────────────────────────────
  // Files & Folders
  // ─────────────────────────────────────────────────────────────────────────
  folder: { nerd: "", fallback: "📁" },
  folderOpen: { nerd: "", fallback: "📂" },
  file: { nerd: "", fallback: "📄" },
  fileCode: { nerd: "", fallback: "📄" },
  fileConfig: { nerd: "", fallback: "⚙️" },
  fileLock: { nerd: "", fallback: "🔒" },
  fileHidden: { nerd: "", fallback: "👁️" },
  json: { nerd: "", fallback: "📋" },
  yaml: { nerd: "", fallback: "📋" },
  markdown: { nerd: "", fallback: "📝" },
  html: { nerd: "", fallback: "🌐" },
  css: { nerd: "", fallback: "🎨" },
  image: { nerd: "", fallback: "🖼️" },
  video: { nerd: "", fallback: "🎬" },
  audio: { nerd: "", fallback: "🎵" },
  pdf: { nerd: "", fallback: "📕" },
  zip: { nerd: "", fallback: "📦" },

  // ─────────────────────────────────────────────────────────────────────────
  // Actions
  // ─────────────────────────────────────────────────────────────────────────
  play: { nerd: "", fallback: "▶️" },
  stop: { nerd: "", fallback: "⏹️" },
  pause: { nerd: "", fallback: "⏸️" },
  restart: { nerd: "", fallback: "🔄" },
  add: { nerd: "", fallback: "➕" },
  remove: { nerd: "", fallback: "➖" },
  delete: { nerd: "", fallback: "🗑️" },
  edit: { nerd: "", fallback: "✏️" },
  search: { nerd: "", fallback: "🔍" },
  filter: { nerd: "", fallback: "🔽" },
  sort: { nerd: "", fallback: "📊" },
  download: { nerd: "", fallback: "⬇️" },
  upload: { nerd: "", fallback: "⬆️" },
  sync: { nerd: "", fallback: "🔄" },
  refresh: { nerd: "", fallback: "🔄" },
  build: { nerd: "", fallback: "🔨" },
  deploy: { nerd: "", fallback: "🚀" },
  test: { nerd: "", fallback: "🧪" },
  debug: { nerd: "", fallback: "🐛" },
  clean: { nerd: "󰃢", fallback: "🧹" },
  copy: { nerd: "", fallback: "📋" },
  paste: { nerd: "", fallback: "📋" },
  link: { nerd: "", fallback: "🔗" },
  unlink: { nerd: "", fallback: "⛓️" },
  lock: { nerd: "", fallback: "🔒" },
  unlock: { nerd: "", fallback: "🔓" },

  // ─────────────────────────────────────────────────────────────────────────
  // Status & Info
  // ─────────────────────────────────────────────────────────────────────────
  success: { nerd: "", fallback: "✅" },
  error: { nerd: "", fallback: "❌" },
  warning: { nerd: "", fallback: "⚠️" },
  info: { nerd: "", fallback: "ℹ️" },
  question: { nerd: "", fallback: "❓" },
  check: { nerd: "", fallback: "✓" },
  cross: { nerd: "", fallback: "✗" },
  dot: { nerd: "", fallback: "•" },
  star: { nerd: "", fallback: "⭐" },
  heart: { nerd: "", fallback: "❤️" },
  fire: { nerd: "", fallback: "🔥" },
  lightning: { nerd: "", fallback: "⚡" },
  clock: { nerd: "", fallback: "🕐" },
  history: { nerd: "", fallback: "🕐" },
  calendar: { nerd: "", fallback: "📅" },

  // ─────────────────────────────────────────────────────────────────────────
  // UI Elements
  // ─────────────────────────────────────────────────────────────────────────
  arrowRight: { nerd: "", fallback: "→" },
  arrowLeft: { nerd: "", fallback: "←" },
  arrowUp: { nerd: "", fallback: "↑" },
  arrowDown: { nerd: "", fallback: "↓" },
  chevronRight: { nerd: "", fallback: "›" },
  chevronLeft: { nerd: "", fallback: "‹" },
  chevronUp: { nerd: "", fallback: "^" },
  chevronDown: { nerd: "", fallback: "v" },
  triangleRight: { nerd: "", fallback: "▸" },
  triangleDown: { nerd: "", fallback: "▾" },
  menu: { nerd: "", fallback: "☰" },
  ellipsis: { nerd: "", fallback: "..." },

  // ─────────────────────────────────────────────────────────────────────────
  // Misc
  // ─────────────────────────────────────────────────────────────────────────
  terminal: { nerd: "", fallback: "💻" },
  shell: { nerd: "", fallback: "🐚" },
  command: { nerd: "", fallback: "⌘" },
  flag: { nerd: "", fallback: "🚩" },
  subcommand: { nerd: "", fallback: "▶" },
  option: { nerd: "", fallback: "○" },
  key: { nerd: "", fallback: "🔑" },
  secret: { nerd: "󰯄", fallback: "🔐" },
  user: { nerd: "", fallback: "👤" },
  users: { nerd: "", fallback: "👥" },
  globe: { nerd: "", fallback: "🌐" },
  network: { nerd: "󰛳", fallback: "🌐" },
  wifi: { nerd: "󰖩", fallback: "📶" },
  bluetooth: { nerd: "", fallback: "🔵" },
  battery: { nerd: "", fallback: "🔋" },
  power: { nerd: "", fallback: "⏻" },
  settings: { nerd: "", fallback: "⚙️" },
  config: { nerd: "", fallback: "⚙️" },
  tool: { nerd: "", fallback: "🔧" },
  wrench: { nerd: "", fallback: "🔧" },
  hammer: { nerd: "", fallback: "🔨" },
  package: { nerd: "", fallback: "📦" },
  box: { nerd: "", fallback: "📦" },
  archive: { nerd: "", fallback: "🗃️" },
  bookmark: { nerd: "", fallback: "🔖" },
  tag: { nerd: "", fallback: "🏷️" },
  label: { nerd: "", fallback: "🏷️" },
  pin: { nerd: "", fallback: "📌" },
  location: { nerd: "", fallback: "📍" },
  home: { nerd: "", fallback: "🏠" },
  tree: { nerd: "", fallback: "🌲" },
  list: { nerd: "", fallback: "📋" },
  table: { nerd: "", fallback: "📊" },
  chart: { nerd: "", fallback: "📈" },
  graph: { nerd: "󱁉", fallback: "📊" },
  ai: { nerd: "󰧑", fallback: "🤖" },
  robot: { nerd: "󰚩", fallback: "🤖" },
  magic: { nerd: "", fallback: "✨" },
  sparkles: { nerd: "", fallback: "✨" },
} as const;

type IconName = keyof typeof icons;

// Get icon based on terminal support
export function getIcon(name: IconName): string {
  const iconSet = icons[name];
  if (!iconSet) return "•";

  return useNerdFonts() ? iconSet.nerd : iconSet.fallback;
}

// Get all icons for a category
export function getIconSet(): Record<IconName, string> {
  const useNerd = useNerdFonts();
  const result = {} as Record<IconName, string>;

  for (const [name, iconSet] of Object.entries(icons)) {
    result[name as IconName] = useNerd ? iconSet.nerd : iconSet.fallback;
  }

  return result;
}

// Export icon names for type safety
export type { IconName };
export { icons };

// ═══════════════════════════════════════════════════════════════════════════
// Command-specific icon mappings
// ═══════════════════════════════════════════════════════════════════════════

export const commandIcons: Record<string, IconName> = {
  // Version control
  git: "git",
  gh: "git",

  // Containers
  docker: "docker",
  "docker-compose": "docker",
  podman: "docker",
  kubectl: "kubernetes",
  k9s: "kubernetes",
  helm: "kubernetes",

  // Cloud
  aws: "aws",
  gcloud: "cloud",
  az: "cloud",
  terraform: "cloud",

  // Package managers
  npm: "npm",
  npx: "npm",
  yarn: "yarn",
  pnpm: "pnpm",
  bun: "package",
  brew: "homebrew",
  cargo: "cargo",
  rustup: "rust",
  pip: "pip",
  pip3: "pip",
  pipx: "pip",
  gem: "gem",
  bundle: "gem",
  composer: "php",
  go: "go",

  // Languages/Runtimes
  node: "javascript",
  deno: "javascript",
  python: "python",
  python3: "python",
  ruby: "ruby",
  java: "java",
  javac: "java",
  swift: "swift",
  swiftc: "swift",
  rustc: "rust",
  gcc: "c",
  "g++": "cpp",
  clang: "c",
  lua: "lua",

  // Shells
  bash: "shell",
  zsh: "shell",
  fish: "shell",
  sh: "shell",

  // Editors
  vim: "vim",
  nvim: "vim",
  vi: "vim",
  nano: "edit",
  code: "fileCode",
  cursor: "fileCode",

  // Common commands
  ls: "folder",
  cd: "folder",
  pwd: "folder",
  mkdir: "folder",
  rmdir: "folder",
  cp: "copy",
  mv: "arrowRight",
  rm: "delete",
  cat: "file",
  less: "file",
  more: "file",
  head: "file",
  tail: "file",
  grep: "search",
  rg: "search",
  find: "search",
  fd: "search",
  ag: "search",
  awk: "filter",
  sed: "edit",
  sort: "sort",
  uniq: "filter",
  wc: "info",
  diff: "gitDiff",
  patch: "edit",
  tar: "archive",
  zip: "zip",
  unzip: "zip",
  gzip: "zip",
  gunzip: "zip",
  curl: "download",
  wget: "download",
  ssh: "lock",
  scp: "upload",
  rsync: "sync",
  ftp: "upload",
  sftp: "upload",
  telnet: "network",
  ping: "network",
  traceroute: "network",
  netstat: "network",
  ifconfig: "network",
  ip: "network",
  make: "build",
  cmake: "build",
  ninja: "build",
  gradle: "build",
  mvn: "build",
  ant: "build",

  // System
  ps: "list",
  top: "chart",
  htop: "chart",
  btop: "chart",
  kill: "cross",
  killall: "cross",
  systemctl: "settings",
  service: "settings",
  journalctl: "history",
  crontab: "clock",
  chmod: "lock",
  chown: "user",
  chgrp: "users",
  sudo: "key",
  su: "user",
  passwd: "key",
  useradd: "add",
  userdel: "remove",
  usermod: "edit",

  // Misc
  man: "info",
  help: "question",
  which: "search",
  whereis: "search",
  whoami: "user",
  hostname: "server",
  date: "calendar",
  cal: "calendar",
  echo: "terminal",
  printf: "terminal",
  clear: "clean",
  history: "history",
  alias: "link",
  export: "arrowUp",
  env: "settings",
  source: "play",
  exit: "power",
};

// Get icon for a command
export function getCommandIcon(command: string): string {
  const iconName = commandIcons[command];
  if (iconName) {
    return getIcon(iconName);
  }
  return getIcon("terminal");
}

// File extension to icon mapping
export const fileIcons: Record<string, IconName> = {
  // JavaScript/TypeScript
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "react",
  ts: "typescript",
  tsx: "react",

  // Python
  py: "python",
  pyw: "python",
  pyx: "python",
  pxd: "python",

  // Rust
  rs: "rust",

  // Go
  go: "go",

  // Ruby
  rb: "ruby",
  erb: "ruby",
  rake: "ruby",
  gemspec: "gem",

  // Java/Kotlin
  java: "java",
  jar: "java",
  kt: "kotlin",
  kts: "kotlin",

  // C/C++
  c: "c",
  h: "c",
  cpp: "cpp",
  cc: "cpp",
  cxx: "cpp",
  hpp: "cpp",
  hxx: "cpp",

  // Swift
  swift: "swift",

  // PHP
  php: "php",

  // Lua
  lua: "lua",

  // Shell
  sh: "shell",
  bash: "shell",
  zsh: "shell",
  fish: "shell",

  // Web
  html: "html",
  htm: "html",
  css: "css",
  scss: "css",
  sass: "css",
  less: "css",
  svg: "image",

  // Data
  json: "json",
  json5: "json",
  yaml: "yaml",
  yml: "yaml",
  toml: "fileConfig",
  xml: "fileCode",
  csv: "table",
  tsv: "table",

  // Docs
  md: "markdown",
  mdx: "markdown",
  txt: "file",
  pdf: "pdf",
  doc: "file",
  docx: "file",

  // Config
  env: "secret",
  ini: "fileConfig",
  conf: "fileConfig",
  config: "fileConfig",

  // Git
  gitignore: "git",
  gitattributes: "git",
  gitmodules: "git",

  // Docker
  dockerfile: "docker",
  dockerignore: "docker",

  // Media
  png: "image",
  jpg: "image",
  jpeg: "image",
  gif: "image",
  webp: "image",
  ico: "image",
  mp3: "audio",
  wav: "audio",
  flac: "audio",
  mp4: "video",
  mkv: "video",
  avi: "video",
  mov: "video",
  webm: "video",

  // Archives
  zip: "zip",
  tar: "archive",
  gz: "archive",
  bz2: "archive",
  xz: "archive",
  "7z": "archive",
  rar: "archive",

  // Lock files
  lock: "fileLock",
};

// Get icon for a file
export function getFileIcon(filename: string): string {
  const ext = filename.split(".").pop()?.toLowerCase() || "";
  const iconName = fileIcons[ext];

  if (iconName) {
    return getIcon(iconName);
  }

  // Check for special filenames
  const lowerName = filename.toLowerCase();
  if (lowerName === "dockerfile") return getIcon("docker");
  if (lowerName === "makefile") return getIcon("build");
  if (lowerName === "cmakelists.txt") return getIcon("build");
  if (lowerName.startsWith(".git")) return getIcon("git");
  if (lowerName.startsWith(".env")) return getIcon("secret");

  return getIcon("file");
}

// ═══════════════════════════════════════════════════════════════════════════
// Subcommand icon mappings (action-based)
// ═══════════════════════════════════════════════════════════════════════════

export const subcommandIcons: Record<string, IconName> = {
  // Git actions
  init: "play",
  clone: "download",
  add: "add",
  commit: "gitCommit",
  push: "gitPush",
  pull: "gitPull",
  fetch: "download",
  merge: "gitMerge",
  rebase: "gitMerge",
  branch: "gitBranch",
  checkout: "gitBranch",
  switch: "gitBranch",
  stash: "gitStash",
  tag: "gitTag",
  diff: "gitDiff",
  log: "history",
  status: "info",
  show: "info",
  blame: "user",
  bisect: "search",
  reset: "restart",
  revert: "restart",
  restore: "restart",
  clean: "clean",
  remote: "globe",
  submodule: "package",
  worktree: "tree",

  // Process/Container lifecycle
  run: "play",
  exec: "terminal",
  start: "play",
  stop: "stop",
  restart: "restart",
  pause: "pause",
  unpause: "play",
  kill: "cross",
  rm: "delete",
  rmi: "delete",
  build: "build",
  images: "image",
  ps: "list",
  logs: "list",
  inspect: "search",
  volume: "database",
  network: "network",
  compose: "package",
  container: "box",
  image: "image",
  system: "settings",
  prune: "clean",
  attach: "link",
  detach: "unlink",
  cp: "copy",
  top: "chart",
  stats: "chart",
  events: "history",
  history: "history",
  save: "download",
  load: "upload",
  export: "upload",
  import: "download",
  login: "lock",
  logout: "unlock",
  search: "search",

  // Package management
  install: "download",
  uninstall: "delete",
  update: "sync",
  upgrade: "upload",
  outdated: "warning",
  list: "list",
  info: "info",
  create: "add",
  publish: "upload",
  pack: "package",
  link: "link",
  unlink: "unlink",
  audit: "search",
  fix: "wrench",
  why: "question",
  dedupe: "clean",
  cache: "archive",
  config: "config",
  set: "edit",
  get: "search",
  delete: "delete",
  remove: "remove",
  view: "info",
  doctor: "wrench",
  test: "test",
  dev: "debug",
  preview: "info",

  // K8s/Cloud specific
  apply: "play",
  describe: "info",
  edit: "edit",
  scale: "chart",
  rollout: "deploy",
  expose: "globe",
  "port-forward": "network",
  proxy: "network",
  cordon: "lock",
  uncordon: "unlock",
  drain: "clean",
  taint: "warning",
  label: "label",
  annotate: "tag",
  patch: "edit",
  replace: "edit",
  auth: "key",
  certificate: "lock",
  "cluster-info": "info",
  "api-resources": "list",
  "api-versions": "list",
  completion: "terminal",
  plugin: "package",
  kustomize: "build",
  wait: "clock",
  debug: "debug",

  // AWS services
  s3: "archive",
  ec2: "server",
  lambda: "lightning",
  iam: "user",
  rds: "database",
  dynamodb: "database",
  sns: "network",
  sqs: "list",
  cloudformation: "cloud",
  cloudwatch: "chart",
  ecs: "docker",
  eks: "kubernetes",
  ecr: "docker",
  route53: "globe",
  vpc: "network",
  elb: "network",
  autoscaling: "chart",
  secretsmanager: "secret",
  ssm: "terminal",
  sts: "key",
  kms: "key",
  acm: "lock",
  apigateway: "globe",

  // General
  help: "question",
  version: "info",
  configure: "config",
  setup: "settings",
  env: "settings",
  whoami: "user",
};

// Get icon for a subcommand
export function getSubcommandIcon(subcommand: string): string {
  const iconName = subcommandIcons[subcommand];
  if (iconName) {
    return getIcon(iconName);
  }
  return getIcon("subcommand");
}
