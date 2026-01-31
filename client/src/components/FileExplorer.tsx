import { useState } from "react";
import { Folder, FileCode, ChevronRight, ChevronDown, File } from "lucide-react";
import { useFileTree, type FileNode } from "@/hooks/use-files";
import { cn } from "@/lib/utils";
import { Skeleton } from "@/components/ui/skeleton";

interface FileExplorerProps {
  onFileSelect: (path: string) => void;
  selectedPath: string | null;
}

const FileItem = ({ 
  node, 
  depth = 0, 
  onSelect, 
  selectedPath 
}: { 
  node: FileNode; 
  depth?: number; 
  onSelect: (path: string) => void;
  selectedPath: string | null;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const isSelected = selectedPath === node.path;

  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (node.type === 'directory') {
      setIsOpen(!isOpen);
    } else {
      onSelect(node.path);
    }
  };

  const getIcon = () => {
    if (node.type === 'directory') {
      return isOpen ? <ChevronDown className="w-3 h-3 mr-1" /> : <ChevronRight className="w-3 h-3 mr-1" />;
    }
    return <span className="w-3 mr-1" />; // spacer
  };

  const getFileIcon = () => {
    if (node.type === 'directory') return <Folder className="w-4 h-4 text-blue-400" />;
    if (node.name.endsWith('.ts') || node.name.endsWith('.tsx')) return <FileCode className="w-4 h-4 text-blue-300" />;
    if (node.name.endsWith('.json')) return <FileCode className="w-4 h-4 text-yellow-300" />;
    if (node.name.endsWith('.css')) return <FileCode className="w-4 h-4 text-sky-300" />;
    return <File className="w-4 h-4 text-muted-foreground" />;
  };

  return (
    <div>
      <div
        className={cn(
          "file-tree-item",
          isSelected && "active"
        )}
        style={{ paddingLeft: `${depth * 12 + 12}px` }}
        onClick={handleClick}
      >
        {getIcon()}
        {getFileIcon()}
        <span className="truncate">{node.name}</span>
      </div>
      {isOpen && node.children && (
        <div>
          {node.children.map((child) => (
            <FileItem 
              key={child.path} 
              node={child} 
              depth={depth + 1} 
              onSelect={onSelect}
              selectedPath={selectedPath}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export function FileExplorer({ onFileSelect, selectedPath }: FileExplorerProps) {
  const { data: files, isLoading, error } = useFileTree();

  if (isLoading) {
    return (
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-full bg-white/5" />
        <Skeleton className="h-4 w-3/4 bg-white/5" />
        <Skeleton className="h-4 w-5/6 bg-white/5" />
      </div>
    );
  }

  if (error) {
    return <div className="p-4 text-red-400 text-xs">Failed to load files</div>;
  }

  return (
    <div className="h-full flex flex-col bg-[#252526] border-r border-border">
      <div className="panel-header">Explorer</div>
      <div className="flex-1 overflow-auto py-2">
        {files?.map((node) => (
          <FileItem 
            key={node.path} 
            node={node} 
            onSelect={onFileSelect}
            selectedPath={selectedPath}
          />
        ))}
      </div>
    </div>
  );
}
