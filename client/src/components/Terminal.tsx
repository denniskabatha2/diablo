import { useState, useRef, useEffect } from "react";
import { TerminalSquare, Play, XCircle } from "lucide-react";
import { useExecuteCommand } from "@/hooks/use-terminal";
import { cn } from "@/lib/utils";

export function Terminal() {
  const [history, setHistory] = useState<Array<{ type: 'input' | 'output' | 'error', content: string }>>([
    { type: 'output', content: 'FanakaLabs Terminal v1.0.0' },
    { type: 'output', content: 'Type "help" for available commands.' }
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);
  const executeCommand = useExecuteCommand();

  // Auto-scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      runCommand();
    }
  };

  const runCommand = () => {
    if (!input.trim()) return;

    const cmd = input.trim();
    setHistory(prev => [...prev, { type: 'input', content: cmd }]);
    setInput("");

    if (cmd === 'clear') {
      setHistory([]);
      return;
    }

    if (cmd === 'help') {
      setHistory(prev => [...prev, { 
        type: 'output', 
        content: 'Available commands:\n  ls       List files\n  pwd      Print working directory\n  echo     Print text\n  clear    Clear terminal' 
      }]);
      return;
    }

    executeCommand.mutate({ command: cmd }, {
      onSuccess: (data) => {
        setHistory(prev => [...prev, { type: 'output', content: data.output }]);
        if (data.error) {
          setHistory(prev => [...prev, { type: 'error', content: data.error! }]);
        }
      },
      onError: (err) => {
        setHistory(prev => [...prev, { type: 'error', content: err.message }]);
      }
    });
  };

  return (
    <div className="h-full flex flex-col bg-[#1e1e1e] border-t border-border font-mono text-sm">
      <div className="panel-header flex justify-between">
        <div className="flex items-center gap-2">
          <TerminalSquare className="w-4 h-4" />
          <span>Terminal</span>
        </div>
        <div className="flex items-center gap-1">
          <button 
            onClick={() => setHistory([])}
            className="ide-icon-btn text-xs"
            title="Clear Terminal"
          >
            <XCircle className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-auto p-3 space-y-1"
      >
        {history.map((entry, i) => (
          <div key={i} className={cn(
            "whitespace-pre-wrap break-all",
            entry.type === 'input' && "text-foreground font-bold flex gap-2 items-center",
            entry.type === 'output' && "text-muted-foreground",
            entry.type === 'error' && "text-red-400"
          )}>
            {entry.type === 'input' && <span className="text-primary">➜</span>}
            {entry.content}
          </div>
        ))}
        
        {executeCommand.isPending && (
          <div className="text-yellow-500 animate-pulse">Running...</div>
        )}
      </div>

      <div className="p-2 border-t border-white/5 bg-[#252526]">
        <div className="flex items-center gap-2">
          <span className="text-primary font-bold">➜</span>
          <input
            className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground/50"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Enter command..."
            autoFocus
          />
        </div>
      </div>
    </div>
  );
}
