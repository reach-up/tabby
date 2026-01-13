#!/usr/bin/env bun
/**
 * LLM Complete Daemon
 *
 * Runs as a background service, listening for completion requests
 * via Unix socket and returning suggestions.
 */

import { WebSocketServer, WebSocket } from "ws";
import { existsSync, unlinkSync, mkdirSync } from "fs";
import { homedir } from "os";
import { join } from "path";
import { queryLLM } from "../llm/index.js";
import { getCompletions } from "./completions.js";
import type { CompletionRequest, CompletionResponse, DaemonMessage } from "../types.js";

const SOCKET_DIR = join(homedir(), ".llm-complete");
const SOCKET_PATH = join(SOCKET_DIR, "daemon.sock");
const PORT = 7391; // Fallback TCP port if Unix socket fails

class LLMCompleteDaemon {
  private wss: WebSocketServer | null = null;
  private clients: Set<WebSocket> = new Set();

  async start() {
    // Ensure socket directory exists
    if (!existsSync(SOCKET_DIR)) {
      mkdirSync(SOCKET_DIR, { recursive: true });
    }

    // Clean up old socket
    if (existsSync(SOCKET_PATH)) {
      unlinkSync(SOCKET_PATH);
    }

    // Try Unix socket first, fall back to TCP
    try {
      this.wss = new WebSocketServer({
        port: PORT,
        host: "127.0.0.1"
      });
      console.log(`[llm-complete] Daemon started on port ${PORT}`);
    } catch (err) {
      console.error("[llm-complete] Failed to start daemon:", err);
      process.exit(1);
    }

    this.wss.on("connection", (ws) => {
      this.clients.add(ws);
      console.log(`[llm-complete] Client connected (${this.clients.size} total)`);

      ws.on("message", async (data) => {
        try {
          const message: DaemonMessage = JSON.parse(data.toString());
          await this.handleMessage(ws, message);
        } catch (err) {
          console.error("[llm-complete] Error handling message:", err);
          ws.send(JSON.stringify({ error: "Invalid message format" }));
        }
      });

      ws.on("close", () => {
        this.clients.delete(ws);
        console.log(`[llm-complete] Client disconnected (${this.clients.size} remaining)`);
      });

      ws.on("error", (err) => {
        console.error("[llm-complete] WebSocket error:", err);
        this.clients.delete(ws);
      });
    });

    // Handle shutdown gracefully
    process.on("SIGINT", () => this.shutdown());
    process.on("SIGTERM", () => this.shutdown());

    console.log("[llm-complete] Daemon ready for connections");
  }

  async handleMessage(ws: WebSocket, message: DaemonMessage) {
    switch (message.type) {
      case "ping":
        ws.send(JSON.stringify({ type: "pong" }));
        break;

      case "complete":
        const response = await this.handleCompletion(message.data as CompletionRequest);
        ws.send(JSON.stringify({ type: "completions", data: response }));
        break;

      case "suggest":
        // Natural language to command (like Ctrl+G)
        const suggestion = await this.handleSuggest(message.data.input);
        ws.send(JSON.stringify({ type: "suggestion", data: suggestion }));
        break;

      case "explain":
        // Explain command (like Ctrl+X)
        const explanation = await this.handleExplain(message.data.command);
        ws.send(JSON.stringify({ type: "explanation", data: explanation }));
        break;

      default:
        ws.send(JSON.stringify({ error: `Unknown message type: ${message.type}` }));
    }
  }

  async handleCompletion(request: CompletionRequest): Promise<CompletionResponse> {
    const { input, cursorPosition, shell, cwd } = request;

    // Get completions from multiple sources
    const completions = await getCompletions({
      input,
      cursorPosition,
      shell,
      cwd,
    });

    return {
      completions,
      input,
      cursorPosition,
    };
  }

  async handleSuggest(input: string): Promise<{ command: string }> {
    const prompt = `You are a shell command generator. Convert this natural language description into a single shell command. Output ONLY the command itself, no explanation, no markdown, no code blocks. Just the raw command.

User request: ${input}`;

    const command = await queryLLM(prompt, "suggest");
    return { command: command.trim() };
  }

  async handleExplain(command: string): Promise<{ explanation: string }> {
    const prompt = `Explain what this shell command does in a clear, concise way. Include any potential risks or side effects.

Command: ${command}`;

    const explanation = await queryLLM(prompt, "explain");
    return { explanation };
  }

  shutdown() {
    console.log("\n[llm-complete] Shutting down daemon...");

    // Close all client connections
    for (const client of this.clients) {
      client.close();
    }

    // Close server
    this.wss?.close();

    process.exit(0);
  }
}

// Start daemon
const daemon = new LLMCompleteDaemon();
daemon.start();
