import { WorkspaceGuide } from "@/components/workspace-guide";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Setup — Zuhaib Rashid",
  description: "My development environment, editor settings, and themes.",
};

const editorSettings = [
  { name: "Editor", value: "Cursor / VS Code" },
  { name: "Theme", value: "Tokyo Night Dark" },
  { name: "Font Family", value: "JetBrains Mono" },
  { name: "Font Ligatures", value: "Enabled" },
  { name: "Font Size", value: "14px" },
  { name: "Line Height", value: "1.6" },
  { name: "Format On Save", value: "Enabled" },
];

const extensions = [
  { name: "Prettier - Code formatter", description: "Opinionated code formatter." },
  { name: "ESLint", description: "Integrates ESLint into the editor." },
  { name: "Tailwind CSS IntelliSense", description: "Advanced autocomplete for Tailwind." },
  { name: "Prisma", description: "Syntax highlighting and formatting for Prisma." },
  { name: "Error Lens", description: "Highlights errors and warnings inline." },
  { name: "GitLens", description: "Supercharge Git capabilities inside the editor." },
  { name: "Auto Rename Tag", description: "Auto rename paired HTML/XML tag." },
  { name: "Color Highlight", description: "Highlights web colors in your editor." },
];

export default function SetupPage() {
  return (
    <WorkspaceGuide
      title="Editor setup"
      intro="I use Cursor for its codebase search and AI tools. It lets me keep the same shortcuts, theme and extensions I use in VS Code."
      settings={editorSettings}
      tools={extensions}
      toolsLabel="Extensions"
    />
  );
}
