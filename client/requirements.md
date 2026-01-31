## Packages
react-resizable-panels | For the IDE layout (sidebar, editor, terminal resizing)
@monaco-editor/react | Code editor component
lucide-react | Icons for the UI
framer-motion | For smooth UI transitions and animations
react-markdown | To render AI chat responses
clsx | Utility for constructing className strings conditionally
tailwind-merge | Utility for merging Tailwind CSS classes

## Notes
Tailwind Config - extend fontFamily:
fontFamily: {
  sans: ["'Inter'", "sans-serif"],
  mono: ["'JetBrains Mono'", "'Fira Code'", "monospace"],
}
colors: {
  editor: {
    bg: "#1e1e1e",
    fg: "#d4d4d4",
    sidebar: "#252526",
    activity: "#333333",
    selection: "#264f78",
    lineHighlight: "#2f3139",
  }
}
