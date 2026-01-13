/**
 * Shared types for llm-complete
 */

export interface Completion {
  text: string;           // The completion text to insert
  displayText: string;    // What to show in the dropdown
  description?: string;   // Description/help text
  type: "command" | "file" | "directory" | "flag" | "subcommand" | "history" | "ai";
  icon?: string;          // Emoji or icon
  score?: number;         // Relevance score for sorting
}

export interface CompletionContext {
  input: string;          // Full command line input
  cursorPosition: number; // Cursor position in input
  shell: "fish" | "zsh" | "bash";
  cwd: string;           // Current working directory
}

export interface CompletionRequest extends CompletionContext {}

export interface CompletionResponse {
  completions: Completion[];
  input: string;
  cursorPosition: number;
}

export interface DaemonMessage {
  type: "ping" | "complete" | "suggest" | "explain";
  data?: any;
}

export interface LLMBackend {
  name: string;
  available: boolean;
  query: (prompt: string, mode: "suggest" | "explain") => Promise<string>;
}

export interface Config {
  backend?: "claude" | "gemini" | "copilot" | "codex" | "auto";
  suggestKey?: string;
  explainKey?: string;
  maxCompletions?: number;
  enableAI?: boolean;
  theme?: "default" | "minimal" | "colorful";
}
