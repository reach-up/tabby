/**
 * TUI Dropdown Component
 *
 * Renders a Fig-like completion dropdown using Ink (React for CLI)
 */

import React, { useState, useEffect } from "react";
import { render, Box, Text, useInput, useApp } from "ink";
import type { Completion } from "../types.js";

interface DropdownProps {
  completions: Completion[];
  onSelect: (completion: Completion) => void;
  onCancel: () => void;
  input: string;
}

// Icons for different completion types
const typeIcons: Record<string, string> = {
  command: "⚡",
  file: "📄",
  directory: "📁",
  flag: "🚩",
  subcommand: "▶",
  history: "🕐",
  ai: "🤖",
};

// Colors for different completion types
const typeColors: Record<string, string> = {
  command: "cyan",
  file: "white",
  directory: "blue",
  flag: "yellow",
  subcommand: "green",
  history: "gray",
  ai: "magenta",
};

function CompletionItem({
  completion,
  isSelected,
}: {
  completion: Completion;
  isSelected: boolean;
}) {
  const icon = completion.icon || typeIcons[completion.type] || "•";
  const color = typeColors[completion.type] || "white";

  return (
    <Box>
      <Text
        backgroundColor={isSelected ? "blue" : undefined}
        color={isSelected ? "white" : color}
      >
        {isSelected ? "▸ " : "  "}
        {icon} {completion.displayText}
      </Text>
      {completion.description && (
        <Text color="gray" dimColor>
          {"  "}{completion.description}
        </Text>
      )}
    </Box>
  );
}

function Dropdown({ completions, onSelect, onCancel, input }: DropdownProps) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { exit } = useApp();

  // Reset selection when completions change
  useEffect(() => {
    setSelectedIndex(0);
  }, [completions]);

  useInput((inputKey, key) => {
    if (key.downArrow || (key.ctrl && inputKey === "n")) {
      setSelectedIndex((i) => Math.min(i + 1, completions.length - 1));
    } else if (key.upArrow || (key.ctrl && inputKey === "p")) {
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (key.return || key.tab) {
      if (completions[selectedIndex]) {
        onSelect(completions[selectedIndex]);
        exit();
      }
    } else if (key.escape || (key.ctrl && inputKey === "c")) {
      onCancel();
      exit();
    }
  });

  if (completions.length === 0) {
    return (
      <Box flexDirection="column" borderStyle="single" borderColor="gray" paddingX={1}>
        <Text color="gray" italic>
          No completions available
        </Text>
      </Box>
    );
  }

  return (
    <Box flexDirection="column" borderStyle="single" borderColor="cyan" paddingX={1}>
      <Box marginBottom={1}>
        <Text color="cyan" bold>
          Completions for:
        </Text>
        <Text>{input || "(empty)"}</Text>
      </Box>

      {completions.map((completion, index) => (
        <CompletionItem
          key={`${completion.text}-${index}`}
          completion={completion}
          isSelected={index === selectedIndex}
        />
      ))}

      <Box marginTop={1} borderStyle="single" borderColor="gray" paddingX={1}>
        <Text color="gray" dimColor>
          ↑↓ Navigate • Tab/Enter Select • Esc Cancel
        </Text>
      </Box>
    </Box>
  );
}

// Standalone render function for use from shell
export function renderDropdown(
  completions: Completion[],
  input: string
): Promise<Completion | null> {
  return new Promise((resolve) => {
    const { unmount } = render(
      <Dropdown
        completions={completions}
        input={input}
        onSelect={(completion) => {
          unmount();
          resolve(completion);
        }}
        onCancel={() => {
          unmount();
          resolve(null);
        }}
      />
    );
  });
}

// Loading spinner component
export function LoadingSpinner({ message }: { message: string }) {
  const [frame, setFrame] = useState(0);
  const frames = ["⠋", "⠙", "⠹", "⠸", "⠼", "⠴", "⠦", "⠧", "⠇", "⠏"];

  useEffect(() => {
    const timer = setInterval(() => {
      setFrame((f) => (f + 1) % frames.length);
    }, 80);
    return () => clearInterval(timer);
  }, []);

  return (
    <Box>
      <Text color="cyan">{frames[frame]} </Text>
      <Text>{message}</Text>
    </Box>
  );
}

// Explanation display component
export function ExplanationBox({ command, explanation }: { command: string; explanation: string }) {
  return (
    <Box flexDirection="column" borderStyle="round" borderColor="green" padding={1}>
      <Box marginBottom={1}>
        <Text color="green" bold>
          Command:
        </Text>
        <Text color="yellow">{command}</Text>
      </Box>

      <Box flexDirection="column">
        <Text color="green" bold>
          Explanation:
        </Text>
        <Text>{explanation}</Text>
      </Box>
    </Box>
  );
}

export { Dropdown };
