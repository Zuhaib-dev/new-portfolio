import { WorkspaceGuide } from "@/components/workspace-guide";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terminal Setup — Zuhaib Rashid",
  description: "My terminal emulator, shell configuration, and CLI tools.",
};

const terminalConfig = [
  { name: "Terminal Emulator", value: "Ghostty" },
  { name: "Shell", value: "Zsh (Z shell)" },
  { name: "Prompt", value: "Starship" },
  { name: "Multiplexer", value: "Tmux" },
  { name: "Font", value: "JetBrains Mono Nerd Font" },
  { name: "Theme", value: "Tokyo Night" },
];

const cliTools = [
  { name: "Fastfetch", description: "System information tool written in C (faster neofetch)." },
  {
    name: "zsh-autosuggestions",
    description: "Fish-like autosuggestions for Zsh based on history.",
  },
  {
    name: "zsh-syntax-highlighting",
    description: "Syntax highlighting for Zsh in the interactive terminal.",
  },
  { name: "fzf", description: "A general-purpose command-line fuzzy finder." },
  { name: "bat", description: "A cat clone with syntax highlighting and Git integration." },
  { name: "eza", description: "A modern, maintained replacement for ls." },
  { name: "zoxide", description: "A smarter cd command that remembers your directories." },
  { name: "NVM", description: "Node Version Manager to quickly switch Node.js versions." },
];

export default function TerminalPage() {
  return (
    <WorkspaceGuide
      title="Terminal"
      intro="I switched to Ghostty on macOS for its font rendering and quick response. I use Zsh with a Starship prompt and keep long-running sessions in Tmux."
      settings={terminalConfig}
      tools={cliTools}
      toolsLabel="Command-line tools"
    />
  );
}
