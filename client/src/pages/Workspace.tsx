import { useState } from "react";
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from "@/components/ui/resizable";
import { FileExplorer } from "@/components/FileExplorer";
import { CodeEditor } from "@/components/CodeEditor";
import { Terminal } from "@/components/Terminal";
import { AIAssistant } from "@/components/AIAssistant";
import { Code2, Settings, UserCircle, Signal } from "lucide-react";

export default function Workspace() {
  const [selectedFile, setSelectedFile] = useState<string | null>(null);

  return (
    <div className="h-screen w-screen flex flex-col bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="h-10 bg-[#1e1e1e] border-b border-[#252526] flex items-center justify-between px-4 select-none z-50">
        <div className="flex items-center gap-3">
          <Code2 className="w-5 h-5 text-primary" />
          <span className="font-bold text-sm tracking-tight text-white/90">FanakaLabs</span>
          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">Alpha</span>
        </div>
        
        <div className="flex-1 text-center text-xs text-muted-foreground">
          {selectedFile ? `Editing: ${selectedFile}` : 'No file selected'}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 text-xs text-green-500 bg-green-500/10 px-2 py-1 rounded">
            <Signal className="w-3 h-3" />
            <span>Connected</span>
          </div>
          <button className="ide-icon-btn"><Settings className="w-4 h-4" /></button>
          <button className="ide-icon-btn"><UserCircle className="w-4 h-4" /></button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar (Leftmost narrow strip) */}
        <div className="w-12 bg-[#252526] border-r border-[#1e1e1e] flex flex-col items-center py-4 gap-4 z-40">
          <button className="p-2 rounded text-white bg-[#37373d]"><Code2 className="w-6 h-6" /></button>
          {/* Add more icons here if needed */}
        </div>

        {/* Resizable Panels */}
        <ResizablePanelGroup direction="horizontal" className="flex-1">
          
          {/* Left Sidebar: File Explorer */}
          <ResizablePanel defaultSize={20} minSize={15} maxSize={30} className="bg-[#252526]">
            <FileExplorer 
              onFileSelect={setSelectedFile} 
              selectedPath={selectedFile} 
            />
          </ResizablePanel>
          
          <ResizableHandle className="bg-[#1e1e1e] w-[1px] hover:w-[2px] hover:bg-primary transition-all" />
          
          {/* Center Area: Editor + Terminal */}
          <ResizablePanel defaultSize={60} minSize={30}>
            <ResizablePanelGroup direction="vertical">
              {/* Top: Editor */}
              <ResizablePanel defaultSize={70} minSize={30}>
                <CodeEditor filePath={selectedFile} />
              </ResizablePanel>
              
              <ResizableHandle className="bg-[#252526] h-[1px] hover:h-[2px] hover:bg-primary transition-all" />
              
              {/* Bottom: Terminal */}
              <ResizablePanel defaultSize={30} minSize={10}>
                <Terminal />
              </ResizablePanel>
            </ResizablePanelGroup>
          </ResizablePanel>
          
          <ResizableHandle className="bg-[#1e1e1e] w-[1px] hover:w-[2px] hover:bg-primary transition-all" />
          
          {/* Right Sidebar: AI Assistant */}
          <ResizablePanel defaultSize={20} minSize={15} maxSize={40} collapsible={true} collapsedSize={0}>
            <AIAssistant currentFile={selectedFile} />
          </ResizablePanel>

        </ResizablePanelGroup>
      </div>
      
      {/* Status Bar */}
      <div className="h-6 bg-[#007acc] text-white flex items-center justify-between px-3 text-[10px] select-none">
        <div className="flex items-center gap-4">
          <span>main*</span>
          <span>0 errors, 0 warnings</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Ln 12, Col 42</span>
          <span>UTF-8</span>
          <span>TypeScript React</span>
          <span className="hover:bg-white/20 px-1 rounded cursor-pointer">Prettier</span>
        </div>
      </div>
    </div>
  );
}
