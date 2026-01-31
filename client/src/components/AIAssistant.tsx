import { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, Sparkles, Bot, User, RefreshCw } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { useChatHistory, useSendMessage, useChatConversations } from "@/hooks/use-chat";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface AIAssistantProps {
  currentFile: string | null;
}

export function AIAssistant({ currentFile }: AIAssistantProps) {
  const [conversationId, setConversationId] = useState<number | undefined>(undefined);
  const [input, setInput] = useState("");
  
  const { data: history, isLoading: isLoadingHistory } = useChatHistory(conversationId || null);
  const { data: conversations } = useChatConversations();
  const sendMessage = useSendMessage();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, sendMessage.isPending]);

  const handleSend = () => {
    if (!input.trim()) return;

    // Optional context injection
    let messageToSend = input;
    if (currentFile) {
      messageToSend += `\n\n[Context: Currently editing ${currentFile}]`;
    }

    sendMessage.mutate({ 
      message: messageToSend, 
      conversationId: conversationId 
    }, {
      onSuccess: (data) => {
        if (!conversationId) {
          setConversationId(data.conversationId);
        }
        setInput("");
      }
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="h-full flex flex-col bg-[#252526] border-l border-border">
      <div className="panel-header justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent" />
          <span>AI Architect</span>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-6 w-6 text-muted-foreground hover:text-foreground"
          onClick={() => setConversationId(undefined)}
          title="New Chat"
        >
          <RefreshCw className="w-3.5 h-3.5" />
        </Button>
      </div>

      <div className="flex-1 overflow-auto p-4 space-y-4" ref={scrollRef}>
        {!conversationId && conversations && conversations.length > 0 && (
           <div className="space-y-2 mb-4">
             <p className="text-xs text-muted-foreground font-medium px-1">Recent Chats</p>
             {conversations.slice(0, 3).map(chat => (
               <button
                 key={chat.id}
                 onClick={() => setConversationId(chat.id)}
                 className="w-full text-left px-3 py-2 text-sm bg-black/20 hover:bg-black/40 rounded text-muted-foreground hover:text-foreground transition-colors truncate"
               >
                 {chat.title}
               </button>
             ))}
           </div>
        )}

        {/* Welcome state */}
        {!conversationId && !history && (
          <div className="text-center py-10 space-y-3 opacity-60">
            <div className="w-12 h-12 bg-accent/20 rounded-full flex items-center justify-center mx-auto text-accent">
              <Bot className="w-6 h-6" />
            </div>
            <p className="text-sm">How can I help you build today?</p>
          </div>
        )}

        {/* Messages */}
        {history?.messages.map((msg) => (
          <div 
            key={msg.id} 
            className={cn(
              "flex gap-3 text-sm p-3 rounded-lg",
              msg.role === 'user' ? "bg-[#37373d]" : "bg-transparent"
            )}
          >
            <div className={cn(
              "w-6 h-6 rounded flex-shrink-0 flex items-center justify-center mt-0.5",
              msg.role === 'user' ? "bg-primary/20 text-primary" : "bg-accent/20 text-accent"
            )}>
              {msg.role === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
            </div>
            <div className="flex-1 overflow-hidden">
              <ReactMarkdown 
                className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-black/30 prose-pre:p-2 prose-pre:rounded"
              >
                {msg.content.replace(/\[Context:.*?\]$/, '')}
              </ReactMarkdown>
            </div>
          </div>
        ))}

        {sendMessage.isPending && (
          <div className="flex gap-3 text-sm p-3">
            <div className="w-6 h-6 rounded flex-shrink-0 flex items-center justify-center bg-accent/20 text-accent animate-pulse">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <div className="flex items-center gap-1 text-muted-foreground">
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce"></span>
            </div>
          </div>
        )}
      </div>

      <div className="p-3 bg-[#1e1e1e] border-t border-border">
        <div className="relative">
          <textarea
            className="w-full bg-[#2a2d2e] text-foreground rounded border border-white/10 p-3 pr-10 text-sm focus:outline-none focus:border-accent/50 resize-none min-h-[80px]"
            placeholder="Ask AI Architect..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={sendMessage.isPending}
          />
          <button 
            className="absolute bottom-3 right-3 p-1.5 text-accent hover:text-white bg-accent/10 hover:bg-accent rounded transition-colors disabled:opacity-50"
            onClick={handleSend}
            disabled={!input.trim() || sendMessage.isPending}
          >
            <Send className="w-4 h-4" />
          </button>
        </div>
        {currentFile && (
          <div className="mt-2 text-xs text-muted-foreground flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
            Context: {currentFile.split('/').pop()}
          </div>
        )}
      </div>
    </div>
  );
}
