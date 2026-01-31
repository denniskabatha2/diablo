import { useEffect, useState, useRef } from "react";
import Editor, { OnMount } from "@monaco-editor/react";
import { useFileContent, useSaveFile } from "@/hooks/use-files";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface CodeEditorProps {
  filePath: string | null;
}

export function CodeEditor({ filePath }: CodeEditorProps) {
  const { data: fileData, isLoading } = useFileContent(filePath);
  const saveFile = useSaveFile();
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const editorRef = useRef<any>(null);

  // Update content when file changes or loads
  useEffect(() => {
    if (fileData) {
      setContent(fileData.content);
    }
  }, [fileData]);

  const handleEditorDidMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;

    // Add Save Command (Cmd+S / Ctrl+S)
    editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyS, () => {
      if (filePath) {
        handleSave(editor.getValue());
      }
    });
  };

  const handleSave = (currentContent: string) => {
    if (!filePath) return;
    
    saveFile.mutate(
      { path: filePath, content: currentContent },
      {
        onSuccess: () => {
          toast({
            description: "File saved successfully",
            duration: 2000,
            className: "bg-green-600 text-white border-none"
          });
        },
        onError: () => {
          toast({
            description: "Failed to save file",
            variant: "destructive",
          });
        }
      }
    );
  };

  if (!filePath) {
    return (
      <div className="h-full flex items-center justify-center bg-[#1e1e1e] text-muted-foreground">
        <div className="text-center space-y-2">
          <div className="text-4xl font-bold tracking-tight text-[#333]">FanakaLabs</div>
          <p className="text-sm">Select a file to start editing</p>
          <div className="text-xs opacity-50 flex gap-2 justify-center mt-4">
            <span className="bg-white/10 px-2 py-1 rounded">⌘ P</span>
            <span>to search files</span>
          </div>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-[#1e1e1e]">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  // Determine language based on extension
  const getLanguage = (path: string) => {
    if (path.endsWith('.ts') || path.endsWith('.tsx')) return 'typescript';
    if (path.endsWith('.js') || path.endsWith('.jsx')) return 'javascript';
    if (path.endsWith('.html')) return 'html';
    if (path.endsWith('.css')) return 'css';
    if (path.endsWith('.json')) return 'json';
    if (path.endsWith('.md')) return 'markdown';
    return 'plaintext';
  };

  return (
    <div className="h-full flex flex-col bg-[#1e1e1e]">
      <div className="h-9 flex items-center px-4 bg-[#1e1e1e] border-b border-[#252526] text-sm text-foreground">
        <span className="opacity-60">{filePath}</span>
        {saveFile.isPending && (
          <span className="ml-2 text-xs text-yellow-500 flex items-center gap-1">
            <Loader2 className="w-3 h-3 animate-spin" /> Saving...
          </span>
        )}
      </div>
      <div className="flex-1 overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage={getLanguage(filePath)}
          value={content}
          onChange={(value) => setContent(value || "")}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            minimap: { enabled: true },
            fontSize: 14,
            fontFamily: "'JetBrains Mono', monospace",
            lineHeight: 22,
            scrollBeyondLastLine: false,
            automaticLayout: true,
            padding: { top: 16 },
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
          }}
        />
      </div>
    </div>
  );
}
