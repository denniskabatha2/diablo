import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

export interface FileNode {
  name: string;
  path: string;
  type: 'file' | 'directory';
  children?: FileNode[];
}

export function useFileTree() {
  return useQuery({
    queryKey: [api.files.tree.path],
    queryFn: async () => {
      const res = await fetch(api.files.tree.path);
      if (!res.ok) throw new Error("Failed to fetch file tree");
      return await res.json() as FileNode[];
    },
  });
}

export function useFileContent(path: string | null) {
  return useQuery({
    queryKey: [api.files.read.path, path],
    queryFn: async () => {
      if (!path) return null;
      const url = `${api.files.read.path}?path=${encodeURIComponent(path)}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch file content");
      const data = await res.json();
      return api.files.read.responses[200].parse(data);
    },
    enabled: !!path,
  });
}

export function useSaveFile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ path, content }: { path: string; content: string }) => {
      const res = await fetch(api.files.save.path, {
        method: api.files.save.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ path, content }),
      });
      if (!res.ok) throw new Error("Failed to save file");
      return api.files.save.responses[200].parse(await res.json());
    },
    onSuccess: (_, variables) => {
      // Invalidate content query to ensure we have fresh data if needed
      queryClient.invalidateQueries({ queryKey: [api.files.read.path, variables.path] });
    },
  });
}
